// Kilit Ekranı Araç Takımı & Duvar Kağıdı Oluşturucu (1170×2532 Yüksek Çözünürlüklü PNG)

import { getNextPrayerCountdown } from './prayerTimes.js';
import { getHijriDate } from './islamic.js';
import { formatDurationTR } from './reminders.js';
import { formatNumber } from './utils.js';

export const WALLPAPER_THEMES = [
  { id: 'navy', label: 'Lacivert Gece', c1: '#07111e', c2: '#132f4c', c3: '#0d3b38' },
  { id: 'nature', label: 'Mavi Kıyı', c1: '#0284c7', c2: '#0ea5e9', c3: '#065f46' },
  { id: 'sunset', label: 'Akşam Kızılı', c1: '#1e1b4b', c2: '#7c2d12', c3: '#b45309' },
  { id: 'emerald', label: 'Zümrüt Huzur', c1: '#042f2e', c2: '#065f46', c3: '#0f766e' }
];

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

function drawCoverImage(ctx, img, w, h) {
  const scale = Math.max(w / img.width, h / img.height);
  const nw = img.width * scale;
  const nh = img.height * scale;
  const nx = (w - nw) / 2;
  const ny = (h - nh) / 2;
  ctx.drawImage(img, nx, ny, nw, nh);
}

/**
 * Seçilen tema/fotoğraf ve canlı namaz verileriyle 1170×2532 Kilit Ekranı Duvar Kağıdı üretir.
 * @returns {Promise<Blob>}
 */
export async function generateLockScreenWallpaper({
  settings,
  summary,
  themeId = 'navy',
  customImageUrl = null,
  showAllTimes = true
}) {
  const W = 1170;
  const H = 2532;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1) Arka plan (özel fotoğraf veya tema gradyanı)
  if (customImageUrl) {
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = customImageUrl;
      });
      drawCoverImage(ctx, img, W, H);
      // Üst bölgede saat & widget okunabilirliği için hafif koyu perde
      const shade = ctx.createLinearGradient(0, 0, 0, H * 0.65);
      shade.addColorStop(0, 'rgba(7, 17, 30, 0.56)');
      shade.addColorStop(0.7, 'rgba(7, 17, 30, 0.28)');
      shade.addColorStop(1, 'rgba(7, 17, 30, 0.08)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H);
    } catch {
      customImageUrl = null;
    }
  }

  if (!customImageUrl) {
    const t = WALLPAPER_THEMES.find((x) => x.id === themeId) || WALLPAPER_THEMES[0];
    const grad = ctx.createLinearGradient(0, 0, W * 0.4, H);
    grad.addColorStop(0, t.c1);
    grad.addColorStop(0.55, t.c2);
    grad.addColorStop(1, t.c3);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // İnce geometrik hilal/yıldız parıltısı
    ctx.save();
    ctx.strokeStyle = 'rgba(240, 195, 94, 0.14)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W * 0.85, H * 0.14, 240, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W * 0.15, H * 0.86, 290, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Canlı namaz & ibadet verileri
  const now = new Date();
  const info = getNextPrayerCountdown(now, settings.city, settings.district, settings.customCoords);
  const [hh, mm] = info.countdownStr.split(':').map(Number);
  const minsLeft = Math.max(1, hh * 60 + mm);
  const hijri = getHijriDate(now);

  // Telefon kilit ekranı saati alanı (y = 180..680 arası sistem saatine boş bırakılır)
  // Saat altı widget satırı: y = 735
  const padX = 72;
  const widgetY = 740;

  // --- SOL GENİŞ WİDGET: KONUM + SIRADAKİ VAKİT + İLERLEME ---
  const w1W = 540;
  const w1H = 228;
  drawRoundRect(ctx, padX, widgetY, w1W, w1H, 46);
  ctx.fillStyle = 'rgba(14, 28, 44, 0.72)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(240, 195, 94, 0.42)';
  ctx.stroke();

  ctx.fillStyle = '#F5CE73';
  ctx.font = '700 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(info.locationLabel.toUpperCase(), padX + 34, widgetY + 62);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 54px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(`${info.next.label.toUpperCase()}  ${info.next.timeStr}`, padX + 34, widgetY + 132);

  ctx.fillStyle = 'rgba(230, 240, 248, 0.85)';
  ctx.font = '600 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(`${formatDurationTR(minsLeft)} kaldı`, padX + 34, widgetY + 186);

  // --- ORTA DAİRESEL WİDGET: BUGÜNÜN VAKİTLERİ ---
  const cSize = 228;
  const c2X = padX + w1W + 24;
  drawRoundRect(ctx, c2X, widgetY, cSize, cSize, 46);
  ctx.fillStyle = 'rgba(14, 28, 44, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.stroke();

  const cx2 = c2X + cSize / 2;
  const cy2 = widgetY + cSize / 2;
  const r2 = 72;
  ctx.beginPath();
  ctx.arc(cx2, cy2, r2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 14;
  ctx.stroke();

  const dailyPct = Math.max(0.05, summary.todayDoneCount / Math.max(1, summary.activeCount));
  ctx.beginPath();
  ctx.arc(cx2, cy2, r2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * dailyPct);
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 42px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(`${summary.todayDoneCount}/${summary.activeCount}`, cx2, cy2 + 12);
  ctx.fillStyle = '#A7F3D0';
  ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('VAKİT', cx2, cy2 + 42);

  // --- SAĞ DAİRESEL WİDGET: KAZA / ORUÇ ---
  const c3X = c2X + cSize + 24;
  drawRoundRect(ctx, c3X, widgetY, cSize, cSize, 46);
  ctx.fillStyle = 'rgba(14, 28, 44, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const cx3 = c3X + cSize / 2;
  const cy3 = widgetY + cSize / 2;
  ctx.beginPath();
  ctx.arc(cx3, cy3, r2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 14;
  ctx.stroke();

  const kazaPct = Math.max(0.06, (summary.prayerProgressPct || 0) / 100);
  ctx.beginPath();
  ctx.arc(cx3, cy3, r2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * kazaPct);
  ctx.strokeStyle = '#F0C35E';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.fillStyle = '#F5CE73';
  ctx.font = '800 38px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(`%${summary.prayerProgressPct}`, cx3, cy3 + 12);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('KAZA', cx3, cy3 + 42);

  // --- ALT ŞERİT: TÜM 6 NAMAZ VAKTİ + HİCRİ TARİH ---
  if (showAllTimes) {
    const barY = widgetY + w1H + 28;
    const barW = W - padX * 2;
    const barH = 176;
    drawRoundRect(ctx, padX, barY, barW, barH, 38);
    ctx.fillStyle = 'rgba(14, 28, 44, 0.68)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.stroke();

    const colW = barW / 6;
    info.times.forEach((pt, idx) => {
      const cx = padX + colW * idx + colW / 2;
      const isNext = pt.key === info.next.key;
      if (isNext) {
        drawRoundRect(ctx, padX + colW * idx + 10, barY + 18, colW - 20, barH - 36, 24);
        ctx.fillStyle = 'rgba(240, 195, 94, 0.22)';
        ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = isNext ? '#F5CE73' : 'rgba(255, 255, 255, 0.72)';
      ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText(pt.label, cx, barY + 72);
      ctx.fillStyle = isNext ? '#FDE68A' : '#FFFFFF';
      ctx.font = '800 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText(pt.timeStr, cx, barY + 124);
    });
  }

  // Alt ince Hicri tarih & marka imzası
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '600 27px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const footerTxt = hijri.formatted
    ? `${hijri.formatted}  •  Kaza Borcu: ${formatNumber(summary.totalPrayerDebt)} vakit  •  Oruç: ${formatNumber(summary.totalFastDebt)} gün`
    : `İbadet Takip  •  Kaza Borcu: ${formatNumber(summary.totalPrayerDebt)} vakit`;
  ctx.fillText(footerTxt, W / 2, H - 180);

  ctx.textAlign = 'left';

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
