// Dinamik Kilit Ekranı Araç Takımı Stüdyosu & 1170×2532 Yüksek Çözünürlüklü PNG Oluşturucu

import { getNextPrayerCountdown, getTahajjudInfo } from './prayerTimes.js';
import { getHijriDate, getQuoteForIndex } from './islamic.js';
import { formatDurationTR } from './reminders.js';
import { formatNumber, getTodayStr, DAYS_SHORT_TR } from './utils.js';

export const WALLPAPER_THEMES = [
  { id: 'navy', label: 'Lacivert Gece', c1: '#040b18', c2: '#0b203f', c3: '#102e54' },
  { id: 'nature', label: 'Mavi Kıyı', c1: '#071d36', c2: '#0c4a6e', c3: '#065f46' },
  { id: 'sunset', label: 'Akşam Kızılı', c1: '#151336', c2: '#5c2116', c3: '#9a4312' },
  { id: 'emerald', label: 'Zümrüt Huzur', c1: '#041f24', c2: '#064e3b', c3: '#0f766e' },
  { id: 'kaaba', label: 'Siyah & Altın', c1: '#050507', c2: '#14131a', c3: '#3f2e12' },
  { id: 'seher', label: 'Seher Yıldızı', c1: '#060a1c', c2: '#181a4a', c3: '#2b2870' }
];

export const CLOCK_STYLES = [
  { id: 'thin', label: 'İnce Modern', weight: 300, color: 'rgba(255,255,255,0.94)' },
  { id: 'bold', label: 'Klasik Kalın', weight: 700, color: 'rgba(255,255,255,0.96)' },
  { id: 'gold', label: 'Altın Vurgu', weight: 600, color: '#F5CE73' },
  { id: 'glass', label: 'Şeffaf Cam', weight: 400, color: 'rgba(255,255,255,0.68)' }
];

export const INLINE_MODES = [
  { id: 'prayer', label: 'Sıradaki Vakit' },
  { id: 'teheccut', label: 'Teheccüt / Seher' },
  { id: 'hijri', label: 'Hicri Tarih' },
  { id: 'none', label: 'Gizle' }
];

export const DEFAULT_WIDGET_CONFIG = {
  themeId: 'navy',
  clockStyle: 'thin',
  inlineMode: 'prayer',
  glassOpacity: 0.72,
  bgPosY: 50,
  dockOffsetY: 0, // -40 .. +180 (ekran içinde dikey kaydırma)
  embedClock: false,
  slots: ['next_prayer', 'ring_prayer', 'ring_kaza'], // [Geniş/1.slot, Kare/2.slot, Kare/3.slot]
  blocksOrder: ['widget_row', 'vakit_strip', 'footer_bar'],
  showVakitStrip: true,
  showFooter: true
};

export const WIDGET_CATALOG = [
  {
    id: 'next_prayer',
    size: 'wide',
    label: 'Sıradaki Namaz',
    desc: 'Konum, vakit saati ve kalan süre',
    icon: '🕌'
  },
  {
    id: 'tahajjud',
    size: 'wide',
    label: 'Teheccüt & Seher',
    desc: 'Sülüs-i ahir uyanış ve imsak',
    icon: '🌌'
  },
  {
    id: 'daily_quote',
    size: 'wide',
    label: 'Günün Ayet / Hadisi',
    desc: 'Kilit ekranında kısa manevi söz',
    icon: '✨'
  },
  {
    id: 'fast_hatim',
    size: 'wide',
    label: 'Hatim & Oruç Özeti',
    desc: 'Aktif cüz ilerlemesi ve oruç borcu',
    icon: '📖'
  },
  {
    id: 'ring_prayer',
    size: 'square',
    label: 'Günlük Vakit',
    desc: 'Bugün kılınan vakit halkası',
    icon: '🟢'
  },
  {
    id: 'ring_kaza',
    size: 'square',
    label: 'Kaza İlerleme',
    desc: 'Kaza borcu tamamlanma yüzdesi',
    icon: '🟡'
  },
  {
    id: 'ring_teheccut',
    size: 'square',
    label: 'Teheccüt Hedef',
    desc: 'Haftalık teheccüt gecesi halkası',
    icon: '🌙'
  },
  {
    id: 'ring_zikir',
    size: 'square',
    label: 'Bugün Zikir',
    desc: 'Günlük zikir sayısı sayacı',
    icon: '📿'
  }
];

export function mergeWidgetConfig(raw) {
  const slots = Array.isArray(raw?.slots) && raw.slots.length === 3
    ? raw.slots.map((id, i) => (WIDGET_CATALOG.some((w) => w.id === id) ? id : DEFAULT_WIDGET_CONFIG.slots[i]))
    : [...DEFAULT_WIDGET_CONFIG.slots];

  const validBlocks = ['widget_row', 'vakit_strip', 'footer_bar'];
  const rawOrder = Array.isArray(raw?.blocksOrder) ? raw.blocksOrder.filter((b) => validBlocks.includes(b)) : [];
  const blocksOrder = rawOrder.length === 3 ? rawOrder : [...DEFAULT_WIDGET_CONFIG.blocksOrder];

  return {
    themeId: WALLPAPER_THEMES.some((t) => t.id === raw?.themeId) ? raw.themeId : DEFAULT_WIDGET_CONFIG.themeId,
    clockStyle: CLOCK_STYLES.some((c) => c.id === raw?.clockStyle) ? raw.clockStyle : DEFAULT_WIDGET_CONFIG.clockStyle,
    inlineMode: INLINE_MODES.some((m) => m.id === raw?.inlineMode) ? raw.inlineMode : DEFAULT_WIDGET_CONFIG.inlineMode,
    glassOpacity: Math.max(0.35, Math.min(0.92, Number(raw?.glassOpacity) || DEFAULT_WIDGET_CONFIG.glassOpacity)),
    bgPosY: Math.max(0, Math.min(100, Number(raw?.bgPosY ?? 50))),
    dockOffsetY: Math.max(-30, Math.min(180, Number(raw?.dockOffsetY ?? 0))),
    embedClock: Boolean(raw?.embedClock),
    slots,
    blocksOrder,
    showVakitStrip: raw?.showVakitStrip !== undefined ? Boolean(raw.showVakitStrip) : true,
    showFooter: raw?.showFooter !== undefined ? Boolean(raw.showFooter) : true
  };
}

/**
 * Önizleme ve 1170x2532 PNG çıktısı için tüm canlı kilit ekranı verilerini tek yerde hesaplar.
 */
export function buildWidgetSnapshot({ state, settings, summary, config, now = new Date() }) {
  const s = settings || state?.settings || {};
  const cfg = mergeWidgetConfig(config || s.widgetConfig);
  const info = getNextPrayerCountdown(now, s.city, s.district, s.customCoords);
  const tInfo = getTahajjudInfo(now, s.city, s.district, s.customCoords, s.teheccutWakeMode || 'last_third');
  const [hh, mm] = info.countdownStr.split(':').map(Number);
  const minsLeft = Math.max(1, hh * 60 + mm);
  const hijri = getHijriDate(now);
  const quote = getQuoteForIndex(now.getDate());
  const today = getTodayStr();
  const todayZikir = state?.zikir?.dailyTotals?.[today] || 0;

  const hGrp = state?.hatim?.groups?.find((g) => g.id === state?.hatim?.activeGroupId) || state?.hatim?.groups?.[0];
  const hatimDone = hGrp?.checkedJuz?.length || 0;
  const hatimTotal = hGrp?.targetJuz?.length || 30;
  const hatimPct = Math.round((hatimDone / Math.max(1, hatimTotal)) * 100);

  const inlineDate = `${now.getDate()} ${DAYS_SHORT_TR[now.getDay()]}`;
  const clockStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  let inlineText = '';
  if (cfg.inlineMode === 'prayer') {
    inlineText = `${inlineDate} • ${info.next.label} ${info.next.timeStr} (${formatDurationTR(minsLeft)})`;
  } else if (cfg.inlineMode === 'teheccut') {
    inlineText = `${inlineDate} • Seher ${tInfo.lastThirdStartStr} (İmsak ${tInfo.nightEndStr})`;
  } else if (cfg.inlineMode === 'hijri') {
    inlineText = `${inlineDate} • ${hijri.formatted || 'Hayırlı Vakitler'}`;
  }

  const getWidgetRenderData = (widgetId) => {
    switch (widgetId) {
      case 'next_prayer':
        return {
          kind: 'text',
          kicker: info.locationLabel,
          main: `${info.next.label.toUpperCase('tr-TR')}  ${info.next.timeStr}`,
          sub: `${formatDurationTR(minsLeft)} kaldı`,
          accent: '#F5CE73'
        };
      case 'tahajjud':
        return {
          kind: 'text',
          kicker: 'TEHECCÜT & SEHER',
          main: `SEHER  ${tInfo.targetWakeStr}`,
          sub: `İmsak ${tInfo.nightEndStr} • Uyku ${tInfo.suggestedSleepStr}`,
          accent: '#A5B4FC'
        };
      case 'daily_quote': {
        const cleanTxt = (quote.text || '').replace(/\s+/g, ' ').trim();
        const shortTxt = cleanTxt.length > 52 ? `${cleanTxt.slice(0, 49)}…` : cleanTxt;
        return {
          kind: 'text',
          kicker: quote.source || 'Günün Sözü',
          main: shortTxt,
          sub: 'Kalbine huzur dolsun ✨',
          accent: '#F5CE73',
          smallMain: true
        };
      }
      case 'fast_hatim':
        return {
          kind: 'text',
          kicker: hGrp?.name || 'Hatim & Oruç',
          main: `HATİM %${hatimPct} (${hatimDone}/${hatimTotal})`,
          sub: `Kalan Oruç: ${formatNumber(summary?.totalFastDebt || 0)} gün`,
          accent: '#6EE7B7'
        };
      case 'ring_prayer':
        return {
          kind: 'ring',
          ratio: (summary?.todayDoneCount || 0) / Math.max(1, summary?.activeCount || 6),
          center: `${summary?.todayDoneCount || 0}/${summary?.activeCount || 6}`,
          sub: 'VAKİT',
          color: '#10B981'
        };
      case 'ring_kaza':
        return {
          kind: 'ring',
          ratio: (summary?.prayerProgressPct || 0) / 100,
          center: `%${summary?.prayerProgressPct || 0}`,
          sub: 'KAZA',
          color: '#F0C35E'
        };
      case 'ring_teheccut': {
        const wkDone = summary?.teheccutThisWeek || 0;
        const wkGoal = summary?.teheccutWeeklyGoal || 2;
        return {
          kind: 'ring',
          ratio: wkDone / Math.max(1, wkGoal),
          center: `${wkDone}/${wkGoal}`,
          sub: 'SEHER',
          color: '#818CF8'
        };
      }
      case 'ring_zikir':
        return {
          kind: 'ring',
          ratio: Math.min(1, todayZikir / 99),
          center: todayZikir > 999 ? `${(todayZikir / 1000).toFixed(1)}k` : String(todayZikir),
          sub: 'ZİKİR',
          color: '#38BDF8'
        };
      default:
        return getWidgetRenderData('next_prayer');
    }
  };

  return {
    cfg,
    info,
    tInfo,
    hijri,
    clockStr,
    inlineText,
    minsLeft,
    footerText: hijri.formatted
      ? `${hijri.formatted}  •  Kaza: ${formatNumber(summary?.totalPrayerDebt || 0)} vakit  •  Oruç: ${formatNumber(summary?.totalFastDebt || 0)} gün`
      : `İbadet Takip  •  Kaza: ${formatNumber(summary?.totalPrayerDebt || 0)} vakit`,
    getWidgetRenderData
  };
}

// Yıldız koordinatları (yüzde olarak: x%, y%, yarıçap, parlaklık, 4-köşe ışıltı mı)
const LOCK_STARS = (() => {
  const arr = [];
  for (let i = 0; i < 88; i++) {
    // Deterministik altın oran dağılımı — tüm lacivert gökyüzüne dengeli küçük yıldızlar
    const x = ((i * 37.618 + 11) % 94) + 3;
    const y = ((i * 29.417 + 7) % 92) + 3;
    const r = i % 9 === 0 ? 1.85 : i % 3 === 0 ? 1.3 : 0.85;
    const op = i % 5 === 0 ? 0.92 : i % 2 === 0 ? 0.65 : 0.42;
    const sparkle = i % 13 === 0;
    arr.push({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), r, op, sparkle });
  }
  return arr;
})();

/**
 * Stüdyo önizlemesi, Canlı Bekleme Ekranı ve 1170×2532 PNG için
 * lacivert gece gökyüzü, küçük yıldızlar ve zarif hilal arka planı üretir.
 */
export function renderLockBackdropSVG(theme, { widthAttr = '', heightAttr = '' } = {}) {
  const t = theme || WALLPAPER_THEMES[0];
  const starsSvg = LOCK_STARS.map((st) => {
    const cx = (st.x * 3.9).toFixed(1);
    const cy = (st.y * 8.44).toFixed(1);
    if (st.sparkle) {
      const s = st.r * 3.1;
      return `<path d="M ${cx} ${Number(cy) - s} L ${Number(cx) + 1.0} ${Number(cy) - 1.0} L ${Number(cx) + s} ${cy} L ${Number(cx) + 1.0} ${Number(cy) + 1.0} L ${cx} ${Number(cy) + s} L ${Number(cx) - 1.0} ${Number(cy) + 1.0} L ${Number(cx) - s} ${cy} L ${Number(cx) - 1.0} ${Number(cy) - 1.0} Z" fill="#fef3c7" opacity="${st.op}" />`;
    }
    return `<circle cx="${cx}" cy="${cy}" r="${st.r}" fill="#f8fafc" opacity="${st.op}" />`;
  }).join('');

  const sizeAttrs = widthAttr && heightAttr ? `width="${widthAttr}" height="${heightAttr}"` : '';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" ${sizeAttrs} class="lock-bg-svg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="lockSkyGrad" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0%" stop-color="${t.c1}" />
          <stop offset="56%" stop-color="${t.c2}" />
          <stop offset="100%" stop-color="${t.c3}" />
        </linearGradient>
        <radialGradient id="skyAura" cx="78%" cy="14%" r="48%">
          <stop offset="0%" stop-color="#fde68a" stop-opacity="0.16" />
          <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.06" />
          <stop offset="100%" stop-color="#040b18" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Lacivert Gece Gökyüzü -->
      <rect width="390" height="844" fill="url(#lockSkyGrad)" />
      <rect width="390" height="844" fill="url(#skyAura)" />

      <!-- Küçük Yıldızlar -->
      <g>${starsSvg}</g>

      <!-- Zarif Hilal -->
      <path d="M 328 96 A 18 18 0 1 0 346 118 A 14.5 14.5 0 1 1 328 96 Z" fill="#fde68a" opacity="0.9" />
    </svg>
  `;
}

async function drawSvgBackdropToCanvas(ctx, W, H, t) {
  const svgMarkup = renderLockBackdropSVG(t, { widthAttr: W, heightAttr: H }).trim();
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = url;
    });
    ctx.drawImage(img, 0, 0, W, H);
    return true;
  } catch {
    return false;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function drawMosqueStarryCanvas(ctx, W, H, t) {
  const grad = ctx.createLinearGradient(0, 0, W * 0.25, H);
  grad.addColorStop(0, t.c1);
  grad.addColorStop(0.55, t.c2);
  grad.addColorStop(1, t.c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const sx = W / 390;
  const sy = H / 844;
  ctx.save();
  for (const st of LOCK_STARS) {
    const cx = st.x * 3.9 * sx;
    const cy = st.y * 8.44 * sy;
    ctx.globalAlpha = st.op;
    if (st.sparkle) {
      const sp = st.r * 3.2 * sx;
      const w = 1.1 * sx;
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.moveTo(cx, cy - sp);
      ctx.lineTo(cx + w, cy - w);
      ctx.lineTo(cx + sp, cy);
      ctx.lineTo(cx + w, cy + w);
      ctx.lineTo(cx, cy + sp);
      ctx.lineTo(cx - w, cy + w);
      ctx.lineTo(cx - sp, cy);
      ctx.lineTo(cx - w, cy - w);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(cx, cy, st.r * sx, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Hilal (sağ üst)
  ctx.save();
  ctx.fillStyle = 'rgba(253, 230, 138, 0.90)';
  ctx.beginPath();
  ctx.arc(326 * sx, 110 * sy, 20 * sx, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = t.c1;
  ctx.beginPath();
  ctx.arc(333 * sx, 105 * sy, 16 * sx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCoverImage(ctx, img, w, h, posYPct = 50) {
  const scale = Math.max(w / img.width, h / img.height);
  const nw = img.width * scale;
  const nh = img.height * scale;
  const nx = (w - nw) / 2;
  const ny = (h - nh) * (Math.max(0, Math.min(100, posYPct)) / 100);
  ctx.drawImage(img, nx, ny, nw, nh);
}

/**
 * Seçilen düzen, sürükle-bırak slot sıralaması ve görsel ayarlarıyla 1170×2532 Kilit Ekranı Duvar Kağıdı üretir.
 * @returns {Promise<Blob>}
 */
export async function generateLockScreenWallpaper({
  state,
  settings,
  summary,
  config,
  themeId,
  customImageUrl = null
}) {
  const W = 1170;
  const H = 2532;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const mergedCfg = mergeWidgetConfig({
    ...(config || settings?.widgetConfig || state?.settings?.widgetConfig),
    ...(themeId ? { themeId } : {})
  });
  const snap = buildWidgetSnapshot({ state, settings, summary, config: mergedCfg });

  // 1) Arka plan
  if (customImageUrl) {
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = customImageUrl;
      });
      drawCoverImage(ctx, img, W, H, mergedCfg.bgPosY);
      const shade = ctx.createLinearGradient(0, 0, 0, H * 0.72);
      shade.addColorStop(0, 'rgba(7, 17, 30, 0.54)');
      shade.addColorStop(0.65, 'rgba(7, 17, 30, 0.28)');
      shade.addColorStop(1, 'rgba(7, 17, 30, 0.08)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H);
    } catch {
      customImageUrl = null;
    }
  }

  if (!customImageUrl) {
    const t = WALLPAPER_THEMES.find((x) => x.id === mergedCfg.themeId) || WALLPAPER_THEMES[0];
    const ok = await drawSvgBackdropToCanvas(ctx, W, H, t);
    if (!ok) {
      drawMosqueStarryCanvas(ctx, W, H, t);
    }
  }

  // İsteğe bağlı gömülü saat & üst satır (normalde sistem saatine yer bırakılır, embedClock açıksa basılır)
  if (mergedCfg.embedClock) {
    const clkStyle = CLOCK_STYLES.find((c) => c.id === mergedCfg.clockStyle) || CLOCK_STYLES[0];
    if (snap.inlineText) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.font = '600 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText(snap.inlineText, W / 2, 270);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = clkStyle.color;
    ctx.font = `${clkStyle.weight} 230px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.fillText(snap.clockStr, W / 2, 520);
    ctx.textAlign = 'left';
  }

  // Dinamik sürüklenen dikey yerleşim (dockOffsetY 0..180 -> 0..880 px)
  const padX = 72;
  let curY = 740 + Math.round((mergedCfg.dockOffsetY || 0) * 4.6);
  const glassAlpha = mergedCfg.glassOpacity.toFixed(2);
  const glassFill = `rgba(14, 28, 44, ${glassAlpha})`;

  for (const blockId of mergedCfg.blocksOrder) {
    if (blockId === 'widget_row') {
      const boxH = 228;
      const gap = 24;
      // 3 slot genişlikleri (1. slot geniş ise 540, kare ise uyarlanır; toplam W - 2*padX = 1026)
      const sizes = mergedCfg.slots.map((id) => (WIDGET_CATALOG.find((w) => w.id === id)?.size === 'wide' ? 2.2 : 1));
      const totalUnits = sizes.reduce((a, b) => a + b, 0);
      const availW = W - padX * 2 - gap * 2;
      let curX = padX;

      mergedCfg.slots.forEach((slotId, idx) => {
        const w = Math.round((availW * sizes[idx]) / totalUnits);
        const data = snap.getWidgetRenderData(slotId);

        drawRoundRect(ctx, curX, curY, w, boxH, 46);
        ctx.fillStyle = glassFill;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = idx === 0 ? 'rgba(240, 195, 94, 0.45)' : 'rgba(255, 255, 255, 0.22)';
        ctx.stroke();

        if (data.kind === 'ring') {
          const cx = curX + w / 2;
          const cy = curY + boxH / 2;
          const rad = Math.min(72, Math.floor(w * 0.31));
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
          ctx.lineWidth = 14;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.05, Math.min(1, data.ratio || 0)));
          ctx.strokeStyle = data.color;
          ctx.lineWidth = 14;
          ctx.lineCap = 'round';
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '800 38px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
          ctx.fillText(data.center, cx, cy + 10);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
          ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
          ctx.fillText(data.sub, cx, cy + 40);
          ctx.textAlign = 'left';
        } else {
          ctx.fillStyle = data.accent || '#F5CE73';
          ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
          ctx.fillText((data.kicker || '').toUpperCase('tr-TR').slice(0, 24), curX + 30, curY + 60);

          ctx.fillStyle = '#FFFFFF';
          ctx.font = data.smallMain
            ? '700 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
            : '800 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
          ctx.fillText(data.main.slice(0, data.smallMain ? 28 : 18), curX + 30, curY + 128);

          ctx.fillStyle = 'rgba(230, 240, 248, 0.85)';
          ctx.font = '600 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
          ctx.fillText(data.sub.slice(0, 32), curX + 30, curY + 184);
        }

        curX += w + gap;
      });
      curY += boxH + 26;
    } else if (blockId === 'vakit_strip' && mergedCfg.showVakitStrip) {
      const barW = W - padX * 2;
      const barH = 176;
      drawRoundRect(ctx, padX, curY, barW, barH, 38);
      ctx.fillStyle = glassFill;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.stroke();

      const colW = barW / 6;
      snap.info.times.forEach((pt, idx) => {
        const cx = padX + colW * idx + colW / 2;
        const isNext = pt.key === snap.info.next.key;
        if (isNext) {
          drawRoundRect(ctx, padX + colW * idx + 10, curY + 18, colW - 20, barH - 36, 24);
          ctx.fillStyle = 'rgba(240, 195, 94, 0.22)';
          ctx.fill();
        }
        ctx.textAlign = 'center';
        ctx.fillStyle = isNext ? '#F5CE73' : 'rgba(255, 255, 255, 0.72)';
        ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillText(pt.label, cx, curY + 72);
        ctx.fillStyle = isNext ? '#FDE68A' : '#FFFFFF';
        ctx.font = '800 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillText(pt.timeStr, cx, curY + 124);
      });
      ctx.textAlign = 'left';
      curY += barH + 26;
    } else if (blockId === 'footer_bar' && mergedCfg.showFooter) {
      drawRoundRect(ctx, padX, curY, W - padX * 2, 74, 24);
      ctx.fillStyle = `rgba(14, 28, 44, ${(mergedCfg.glassOpacity * 0.75).toFixed(2)})`;
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
      ctx.font = '600 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText(snap.footerText, W / 2, curY + 46);
      ctx.textAlign = 'left';
      curY += 96;
    }
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Capacitor yerel köprüsü varsa doğrudan Android Kilit Ekranına duvar kağıdını uygular.
 * @returns {Promise<{ applied: boolean, native: boolean, reason?: string }>}
 */
export async function applyLockWallpaperNative(blob) {
  const plugin = window.Capacitor?.Plugins?.IbadetWallpaper;
  if (!plugin || typeof plugin.setLockScreenWallpaper !== 'function') {
    return { applied: false, native: false, reason: 'browser_mode' };
  }
  try {
    const base64 = await blobToBase64(blob);
    const res = await plugin.setLockScreenWallpaper({ base64 });
    return { applied: Boolean(res?.applied), native: true };
  } catch (err) {
    return { applied: false, native: true, reason: err?.message || 'native_error' };
  }
}

export function canShareWallpaperFile(blob, filename = 'ibadet-takip-kilit-ekrani.png') {
  try {
    if (!navigator.share || !navigator.canShare || typeof File === 'undefined') return false;
    const f = new File([blob], filename, { type: 'image/png' });
    return navigator.canShare({ files: [f] });
  } catch {
    return false;
  }
}

export async function shareLockWallpaperFile(blob, filename = 'ibadet-takip-kilit-ekrani.png') {
  const file = new File([blob], filename, { type: 'image/png' });
  await navigator.share({
    title: 'İbadet Takip Kilit Ekranı',
    text: 'Kilit ekranı duvar kağıdı olarak ayarla',
    files: [file]
  });
}
