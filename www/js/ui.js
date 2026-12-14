// Tüm ekranların ve alt-pencere (modal) görünümlerinin HTML üreticisi

import {
  FAST_TYPES,
  FAST_STAMP_ORDER,
  PRAYER_STATUSES,
  PRAYER_STATUS_ORDER,
  MONTHS_TR,
  DAYS_SHORT_TR,
  getTodayStr,
  shiftDateISO,
  formatDateISO,
  formatDateTR,
  formatShortDateTR,
  formatTableDateTR,
  formatDateTimeTR,
  formatNumber,
  getActivePrayers,
  estimateFinishDate,
  computeStreak,
  escapeHTML,
  isStandaloneMode,
  isCapacitorNative
} from './utils.js';
import { TURKEY_CITIES, getNextPrayerCountdown, getTahajjudInfo, getKuslukInfo, calculateQiblaBearing } from './prayerTimes.js';
import { DASHBOARD_CARDS, mergeDashboardLayout } from './store.js';
import { GUIDE_PRAYERS, RECITERS, renderPostureSVG, hocaVoice } from './prayerGuide.js';
import { getActiveSweetReminder, formatDurationTR } from './reminders.js';
import {
  TEHECCUT_WAKE_MODES,
  TEHECCUT_TONES,
  TEHECCUT_SERIES_TARGETS,
  TEHECCUT_WAKE_HEART_MESSAGE,
  normalizeTeheccutTone,
  getTeheccutHeartMessage,
  getTeheccutSpokenScript,
  getCustomTeheccutAudioMeta,
  getCustomSpokenWakeMeta,
  teheccutAlarm,
  getTahajjudInspiration,
  buildTeheccutNotification,
  buildWeeklySeriesMotivation
} from './teheccut.js';
import {
  KUSLUK_WAKE_MODES,
  KUSLUK_TONES,
  KUSLUK_SERIES_TARGETS,
  getKuslukInspiration,
  getKuslukSpokenScript,
  buildKuslukNotification
} from './kusluk.js';
import {
  WALLPAPER_THEMES,
  CLOCK_STYLES,
  INLINE_MODES,
  WIDGET_CATALOG,
  mergeWidgetConfig,
  buildWidgetSnapshot,
  renderLockBackdropSVG
} from './widgetStudio.js';
import {
  getHijriDate,
  getSunnahFastBadge,
  getUpcomingHolyDays,
  getQuoteForIndex,
  ESMAUL_HUSNA,
  getEsmaOfDay
} from './islamic.js';
import {
  HUZUR_MOODS,
  HUZUR_SURAHS,
  HUZUR_STORIES,
  COMMUNITY_DUAS,
  NATURE_SOUNDS,
  JUZ_CATALOG,
  getJuzMeta,
  getMoodById,
  getDailyHuzurFlow
} from './huzur.js';
import {
  ILAHI_COLLECTIONS,
  formatTrackDuration,
  formatTrackSizeMB
} from './ilahi.js';

function formatAudioClock(sec = 0) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function renderNatureBackdropSVG(theme = 'forest') {
  const starOpacity = theme === 'stars' ? '0.85' : '0.42';
  const hillColor = theme === 'dawn' ? '#F4CC6E' : theme === 'lake' ? '#6AD4E8' : '#63D2B4';
  return `
    <svg class="huzur-nature-svg" viewBox="0 0 360 150" preserveAspectRatio="none" aria-hidden="true">
      <g fill="#FFFFFF" opacity="${starOpacity}">
        <circle cx="38" cy="24" r="1.4"/><circle cx="94" cy="18" r="1.1"/><circle cx="145" cy="30" r="1.6"/>
        <circle cx="210" cy="16" r="1.2"/><circle cx="268" cy="28" r="1.5"/><circle cx="322" cy="20" r="1.3"/>
      </g>
      <circle cx="305" cy="36" r="14" fill="${hillColor}" opacity="0.18"/>
      <path d="M0 120 Q90 88 180 112 T360 102 L360 150 L0 150 Z" fill="${hillColor}" opacity="0.11"/>
      <path d="M0 134 Q115 110 230 128 T360 122 L360 150 L0 150 Z" fill="${hillColor}" opacity="0.16"/>
    </svg>
  `;
}

function renderProgressRing(percent) {
  const clamped = Math.max(0, Math.min(100, percent || 0));
  const r = 32;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  return `
    <div class="hero-ring" aria-label="İlerleme yüzde ${clamped}">
      <svg viewBox="0 0 78 78">
        <circle cx="39" cy="39" r="${r}" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="6.5" />
        <circle cx="39" cy="39" r="${r}" fill="none" stroke="#F5C85C" stroke-width="6.5"
          stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
      </svg>
      <div class="hero-ring-label">
        <span>%${clamped}</span>
        <small>Kaza</small>
      </div>
    </div>
  `;
}

function renderVakitBanner(settings) {
  const info = getNextPrayerCountdown(new Date(), settings.city, settings.district, settings.customCoords);
  const remindersEnabled = Boolean(settings.remindersEnabled);
  const hasNotifApi = 'Notification' in window;
  const notifGranted = isCapacitorNative() || !hasNotifApi || Notification.permission === 'granted';
  const isBellOn = remindersEnabled && notifGranted;
  const strip = info.times
    .map((t) => {
      const isActive = t.key === info.current.key;
      return `
        <div class="vakit-pill ${isActive ? 'active' : ''}">
          <div class="vakit-pill-name">${t.label}</div>
          <div class="vakit-pill-time">${t.timeStr}</div>
        </div>
      `;
    })
    .join('');

  return `
    <section class="vakit-banner">
      <div class="vakit-banner-top">
        <div>
          <div id="live-next-label" class="vakit-next-label">${info.next.label} vaktine kalan</div>
          <div id="live-countdown" class="vakit-countdown">${info.countdownStr}</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
          <button class="vakit-bell-btn ${isBellOn ? 'active' : ''}" data-action="enable-reminders" title="Namaz Vakti Bildirimleri" type="button">
            ${isBellOn ? '🔔 Açık' : '🔕 Kapalı'}
          </button>
          <button class="vakit-city-btn" data-action="open-city-picker" type="button">${escapeHTML(info.locationLabel)} ▾</button>
        </div>
      </div>
      <div class="vakit-strip">
        ${strip}
      </div>
    </section>
  `;
}

function renderYasinCard(state) {
  const y = state.yasin;
  const target = y.target || 41;
  const checkedSet = new Set(y.checkedItems || []);
  const doneCount = checkedSet.size;
  const remainCount = Math.max(0, target - doneCount);
  const eta = estimateFinishDate(remainCount, y.dailyGoal || 1);

  const presets = [7, 11, 21, 41, 100]
    .map(
      (num) =>
        `<button class="preset-btn ${target === num ? 'active' : ''}" data-action="set-yasin-preset" data-target="${num}" type="button">${num} Yasin</button>`
    )
    .join('');

  const boxes = [];
  for (let i = 1; i <= target; i++) {
    const isDone = checkedSet.has(i);
    boxes.push(`
      <button class="yasin-box ${isDone ? 'checked' : ''}" data-action="toggle-yasin" data-num="${i}" type="button" aria-label="${i}. Yasin">
        <span>${i}</span>
        ${isDone ? '<span class="yasin-box-tick">✓</span>' : ''}
      </button>
    `);
  }

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Tahmini / Hedef Yasin Sayısı</h2>
          <p class="card-subtitle">${doneCount}/${target} okundu • ${eta.finished ? '✨ Hedef tamamlandı!' : `📅 Günde ${y.dailyGoal} Yasin ile: ${escapeHTML(eta.text)}`}</p>
        </div>
        <button class="btn btn-subtle btn-sm" data-action="open-yasin-settings" type="button">⚙ Özel Hedef</button>
      </div>

      <div class="preset-row" style="margin-bottom:12px;">
        ${presets}
      </div>

      <div class="btn-row" style="margin-bottom:14px;">
        ${
          remainCount === 0
            ? `<button class="btn btn-gold" data-action="complete-yasin" type="button">🎉 Hedefi Tamamla &amp; Yeni Başlat</button>`
            : `<button class="btn btn-primary" data-action="check-next-yasin" type="button">✓ +1 Yasin Okudum</button>`
        }
        <button class="btn btn-subtle" data-action="reset-yasin" type="button" ${doneCount === 0 ? 'disabled' : ''}>↺ Sıfırla</button>
      </div>

      <div class="yasin-grid">
        ${boxes.join('')}
      </div>
      <p class="form-hint" style="margin:10px 0 0;text-align:center;">
        Okuduğunuz her Yasin-i Şerif için kutulara dokunarak tikleyebilirsiniz.
      </p>
    </section>
  `;
}

// 1. ÖZET (DASHBOARD)
/** Computes display title, Arabic text, phase progress, and ratio for the active zikir. */
function getZikirDisplayState(state, allZikirs = []) {
  if (!allZikirs || !allZikirs.length) return null;
  const activeId = state.zikir?.activeId || 'tesbihat';
  const active = allZikirs.find((z) => z.id === activeId) || allZikirs[0];
  const count = state.zikir?.counts?.[active.id] || 0;
  const target = active.target || 33;
  const today = getTodayStr();
  const todayTotal = state.zikir?.dailyTotals?.[today] || 0;

  let displayTitle = active.title;
  let displayArabic = active.arabic;
  let phaseProgress = count % target;
  if (count > 0 && phaseProgress === 0) phaseProgress = target;
  let subInfo = `Hedef: ${target} • Tamamlanan tur: ${Math.floor(count / target)}`;

  if (active.isTesbihat) {
    const stepIn99 = count % 99;
    if (count > 0 && stepIn99 === 0) {
      displayTitle = 'Tesbihat Tamamlandı ✓';
      displayArabic = 'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ';
      subInfo = `33×3 tamamlandı (Tur: ${Math.floor(count / 99)})`;
    } else if (stepIn99 < 33) {
      displayTitle = '1/3 • Sübhanallah';
      displayArabic = 'سُبْحَانَ اللّٰهِ';
      subInfo = `Sübhanallah: ${stepIn99} / 33`;
    } else if (stepIn99 < 66) {
      displayTitle = '2/3 • Elhamdülillah';
      displayArabic = 'اَلْحَمْدُ لِلّٰهِ';
      subInfo = `Elhamdülillah: ${stepIn99 - 33} / 33`;
    } else {
      displayTitle = '3/3 • Allahu Ekber';
      displayArabic = 'اَللّٰهُ اَكْبَرُ';
      subInfo = `Allahu Ekber: ${stepIn99 - 66} / 33`;
    }
  }

  return {
    active,
    count,
    target,
    todayTotal,
    displayTitle,
    displayArabic,
    phaseProgress,
    subInfo,
    ratio: Math.min(1, phaseProgress / target)
  };
}

export function renderDashboard(state, summary, { showInstallBanner, quoteOffset, dashboardDate, activeStamp, dashboardEdit = false, allZikirs = [] }) {
  const activePrayers = getActivePrayers(state.settings.includeVitir);
  const today = getTodayStr();
  const viewDate = dashboardDate || today;
  const dayDaily = state.prayers.daily[viewDate] || {};
  const dayDoneCount = activePrayers.filter((p) => PRAYER_STATUSES[dayDaily[p.key]]?.countsAsDone).length;
  const streak = computeStreak(state.logs, state.prayers.daily);
  const eta = estimateFinishDate(summary.totalPrayerDebt, state.settings.dailyKazaGoal);
  const goalPct = Math.min(100, Math.round((summary.todayKazaCount / Math.max(1, state.settings.dailyKazaGoal)) * 100));
  const quote = getQuoteForIndex(quoteOffset);

  const modePills = PRAYER_STATUS_ORDER.map((stKey) => {
    const st = PRAYER_STATUSES[stKey];
    const isAct = activeStamp === stKey;
    return `
      <button class="mode-pill ${isAct ? 'active' : ''}" data-action="set-stamp" data-stamp="${stKey}"
        style="--mode-color:${st.color};--mode-bg:${st.bg};" type="button">
        <span class="mode-dot" style="background:${st.cellBg};"></span>
        <span>${st.label}</span>
      </button>
    `;
  }).join('') + `
    <button class="mode-pill ${activeStamp === 'clear' ? 'active' : ''}" data-action="set-stamp" data-stamp="clear"
      style="--mode-color:var(--text-muted);--mode-bg:var(--bg-subtle);" type="button">
      <span>↺ Temizle</span>
    </button>
  `;

  const dailyChips = activePrayers
    .map((p) => {
      const stKey = dayDaily[p.key] || null;
      const st = stKey ? PRAYER_STATUSES[stKey] : null;
      const inlineStyle = st
        ? `background:${st.bg};border-color:${st.color};color:${st.color};`
        : '';
      const stateLabel = st ? st.short : 'Bekliyor';
      return `
        <button class="daily-chip" style="${inlineStyle}" data-action="stamp-prayer" data-date="${viewDate}" data-key="${p.key}" type="button">
          <span class="daily-chip-icon">${p.icon}</span>
          <span class="daily-chip-name">${p.label}</span>
          <span class="daily-chip-state">${stateLabel}</span>
        </button>
      `;
    })
    .join('');

  const cardRenderers = {
    vakit_banner: () => renderVakitBanner(state.settings),
    teheccut: () => {
      const s = state.settings;
      const tInfo = getTahajjudInfo(new Date(), s.city, s.district, s.customCoords, s.teheccutWakeMode || 'last_third');
      const weekRows = (summary.teheccutWeekDays || [])
        .map((d) => {
          const cls = ['teheccut-day-pill', d.done ? 'done' : '', d.isToday ? 'today' : ''].filter(Boolean).join(' ');
          return `
            <button class="${cls}" data-action="toggle-teheccut-day" data-date="${d.iso}" title="${d.iso} — İşaretlemek için dokun" type="button">
              <span class="teheccut-day-lbl">${d.shortLabel}</span>
              <span class="teheccut-day-icon">${d.done ? '🌙' : (d.isToday ? '•' : '·')}</span>
            </button>
          `;
        })
        .join('');

      const seriesTarget = summary.teheccutSeriesTarget || 7;
      const seriesProg = summary.teheccutSeriesProgress || 0;
      const seriesPct = summary.teheccutSeriesPct || 0;
      const statusHeadline = summary.teheccutDoneTonight
        ? `✓ Bu gece kılındı • 🔥 ${summary.teheccutStreak} gece seri`
        : (tInfo.isInLastThird
            ? `✨ Şu An Seher Vakti! İmsak ${tInfo.nightEndStr}`
            : `⏰ Uyanış ${tInfo.targetWakeStr} • Uyku ${tInfo.suggestedSleepStr}`);

      return `
      <section class="teheccut-dash-card">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
          <div style="min-width:0;">
            <div style="font-size:0.7rem;font-weight:750;color:#F5CE73;text-transform:uppercase;letter-spacing:0.04em;">
              🌌 TEHECCÜT SERİSİ &amp; HAFTALIK TAKİP
            </div>
            <div style="font-size:0.95rem;font-weight:800;margin-top:2px;">${statusHeadline}</div>
          </div>
          <span class="badge badge-gold" style="flex-shrink:0;">🔥 ${seriesProg}/${seriesTarget} Seri</span>
        </div>

        <div class="teheccut-week-strip">${weekRows}</div>
        <div style="font-size:0.68rem;color:rgba(255,255,255,0.68);text-align:center;margin-bottom:8px;">
          💡 Güne dokunarak tek tıkla kılındı / geri al yapabilirsiniz
        </div>

        <div class="progress-bar-track" style="height:6px;background:rgba(255,255,255,0.12);margin-bottom:6px;">
          <div class="progress-bar-fill gold" style="width:${seriesPct}%"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:rgba(255,255,255,0.74);margin-bottom:${summary.teheccutCompletedThisWeek > 0 ? '6px' : '10px'};">
          <span>Bu hafta: ${summary.teheccutThisWeek}/7 gece • ${summary.teheccutThisWeekRakats || 0} rekât (${summary.teheccutTier})</span>
          <span>En iyi: ${summary.teheccutBestStreak} gece</span>
        </div>

        ${
          summary.teheccutCompletedThisWeek > 0
            ? `<div style="background:rgba(245,206,115,0.16);border:1px solid rgba(245,206,115,0.38);color:#FDE68A;border-radius:10px;padding:6px 9px;font-size:0.72rem;font-weight:700;margin-bottom:10px;">
                🎉 Haftalık Tebrik: Bu hafta ${summary.teheccutCompletedThisWeek} seri tamamladın! Maşallah, devam et ✨
              </div>`
            : ''
        }

        <div class="btn-row">
          <button class="btn ${summary.teheccutDoneTonight ? 'btn-soft' : 'btn-gold'} btn-sm" style="${summary.teheccutDoneTonight ? 'background:rgba(16,185,129,0.22);color:#a7f3d0;border-color:rgba(16,185,129,0.45);' : ''}" data-action="toggle-teheccut-day" data-date="${getTodayStr()}" type="button">
            ${summary.teheccutDoneTonight ? '✓ Bu Gece Kılındı' : '✓ Bu Gece Kıldım (+2)'}
          </button>
          <button class="btn btn-soft btn-sm" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.22);" data-action="start-teheccut-nightstand" type="button">🌙 Başucu Alarmı</button>
          <button class="btn btn-subtle btn-sm" style="background:rgba(255,255,255,0.08);color:rgba(255,255,255,0.86);border-color:rgba(255,255,255,0.16);" data-action="open-teheccut" type="button">Detay →</button>
        </div>
      </section>`;
    },
    kusluk: () => {
      const s = state.settings;
      const kInfo = getKuslukInfo(new Date(), s.city, s.district, s.customCoords, s.kuslukWakeMode || 'optimal');
      const weekRows = (summary.kuslukWeekDays || [])
        .map((d) => {
          const cls = ['teheccut-day-pill', d.done ? 'done' : '', d.isToday ? 'today' : ''].filter(Boolean).join(' ');
          return `
            <button class="${cls}" data-action="toggle-kusluk-day" data-date="${d.iso}" title="${d.iso} — İşaretlemek için dokun" type="button">
              <span class="teheccut-day-lbl">${d.shortLabel}</span>
              <span class="teheccut-day-icon">${d.done ? '☀️' : (d.isToday ? '•' : '·')}</span>
            </button>
          `;
        })
        .join('');

      const seriesTarget = summary.kuslukSeriesTarget || 7;
      const seriesProg = summary.kuslukSeriesProgress || 0;
      const seriesPct = summary.kuslukSeriesPct || 0;
      const statusHeadline = summary.kuslukDoneToday
        ? `✓ Bugün kılındı • 🔥 ${summary.kuslukStreak} gün seri`
        : (kInfo.isInKusluk
            ? `☀️ Şu An Kuşluk Vakti! Bitiş ${kInfo.kuslukEndStr}`
            : `⏰ İşrak ${kInfo.israkStartStr} • Kuşluk ${kInfo.targetWakeStr}`);

      return `
      <section class="teheccut-dash-card kusluk-dash-card">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
          <div style="min-width:0;">
            <div style="font-size:0.7rem;font-weight:750;color:#F5CE73;text-transform:uppercase;letter-spacing:0.04em;">
              ☀️ KUŞLUK (DUHÂ) SERİSİ &amp; HAFTALIK TAKİP
            </div>
            <div style="font-size:0.95rem;font-weight:800;margin-top:2px;">${statusHeadline}</div>
          </div>
          <span class="badge badge-gold" style="flex-shrink:0;">🔥 ${seriesProg}/${seriesTarget} Seri</span>
        </div>

        <div class="teheccut-week-strip">${weekRows}</div>

        <div class="progress-bar-track" style="height:6px;background:rgba(255,255,255,0.12);margin-bottom:6px;">
          <div class="progress-bar-fill gold" style="width:${seriesPct}%"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:rgba(255,255,255,0.78);margin-bottom:10px;">
          <span>Bu hafta: ${summary.kuslukThisWeek}/7 gün • ${summary.kuslukThisWeekRakats || 0} rekât (${summary.kuslukTier})</span>
          <span>En iyi: ${summary.kuslukBestStreak} gün</span>
        </div>

        <div class="btn-row">
          <button class="btn ${summary.kuslukDoneToday ? 'btn-soft' : 'btn-gold'} btn-sm" style="${summary.kuslukDoneToday ? 'background:rgba(16,185,129,0.22);color:#a7f3d0;border-color:rgba(16,185,129,0.45);' : ''}" data-action="toggle-kusluk-day" data-date="${getTodayStr()}" type="button">
            ${summary.kuslukDoneToday ? '✓ Bugün Kılındı' : '✓ Bugün Kıldım (+2)'}
          </button>
          <button class="btn btn-subtle btn-sm" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.2);" data-action="open-kusluk" type="button">☀️ Kuşluk Detayı →</button>
        </div>
      </section>`;
    },
    holy_day: () => {
      const nextHoly = getUpcomingHolyDays(new Date())[0];
      if (!nextHoly) {
        return dashboardEdit
          ? `<section class="card" style="padding:12px 15px;"><div class="card-subtitle">Yaklaşan mübarek gün bulunmuyor.</div></section>`
          : '';
      }
      const iso = formatDateISO(nextHoly.gregorianDate);
      const badgeTxt = nextHoly.daysLeft === 0 ? 'Bugün!' : `${nextHoly.daysLeft} gün kaldı`;
      return `
      <section class="card" style="padding:13px 15px;">
        <div class="card-header" style="margin-bottom:0;">
          <div style="min-width:0;">
            <div style="font-size:0.72rem;font-weight:700;color:var(--gold);text-transform:uppercase;letter-spacing:0.03em;">Yaklaşan Mübarek Gün</div>
            <div style="font-size:0.96rem;font-weight:800;margin-top:2px;">🕌 ${escapeHTML(nextHoly.name)}</div>
            <div class="card-subtitle">${formatDateTR(iso)} • ${escapeHTML(nextHoly.hijriStr)}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0;">
            <span class="badge badge-gold">${badgeTxt}</span>
            <button class="btn btn-subtle btn-sm" data-action="open-holy-days" type="button">Tümü →</button>
          </div>
        </div>
      </section>`;
    },
    quote: () => `
    <section class="quote-card">
      <p class="quote-text">“${escapeHTML(quote.text)}”</p>
      <div class="quote-footer">
        <span class="quote-source">— ${escapeHTML(quote.source)}</span>
        <button class="btn btn-subtle btn-sm" data-action="next-quote" type="button">Değiştir ↻</button>
      </div>
    </section>`,
    ruh_hali: () => {
      const huzurState = state.huzur || {};
      const mood = getMoodById(huzurState.selectedMood || 'sukunet');
      const verse = mood.verses[0];
      const recSurah = HUZUR_SURAHS.find((s) => s.id === mood.recommendedSurahId) || HUZUR_SURAHS[0];
      const recZikir = allZikirs.find((z) => z.id === mood.recommendedZikirId) || allZikirs[0];
      const isBookmarked = (huzurState.bookmarks || []).some((b) => b.id === `verse:${verse.id}`);
      const moodChips = HUZUR_MOODS.map(
        (m) => `
          <button class="ruh-mood-pill ${m.id === mood.id ? 'active' : ''}" data-action="set-huzur-mood" data-id="${m.id}" type="button">
            <span>${m.icon}</span>
            <span>${escapeHTML(m.shortLabel)}</span>
          </button>`
      ).join('');

      return `
      <section class="card ruh-dash-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🌿 Ruh Haline Göre Huzur</h2>
            <p class="card-subtitle">Şu anki hissine göre ayet, dua &amp; kısa adım</p>
          </div>
          <button class="btn btn-subtle btn-sm" data-action="open-hatim-subtab" data-subtab="ruh" data-huzur-sub="kesfet" type="button">Tümü →</button>
        </div>

        <div class="ruh-mood-strip" role="tablist" aria-label="Ruh hali seçimi">
          ${moodChips}
        </div>

        <div class="ruh-dash-stage" style="background:${mood.gradient};">
          <div class="ruh-stage-top">
            <span class="ruh-stage-badge">${mood.icon} ${escapeHTML(mood.title)}</span>
            <button
              class="ruh-bookmark-btn ${isBookmarked ? 'saved' : ''}"
              data-action="toggle-huzur-bookmark"
              data-bm-id="verse:${escapeHTML(verse.id)}"
              data-bm-kind="ayet"
              data-bm-title="${escapeHTML(verse.ref)}"
              data-bm-sub="${escapeHTML(verse.tr)}"
              data-bm-mood="${mood.id}"
              type="button"
              title="Yer imine ekle"
            >${isBookmarked ? '★ Kayıtlı' : '☆ Kaydet'}</button>
          </div>

          <div class="ruh-arabic">${escapeHTML(verse.ar)}</div>
          <p class="ruh-tr">“${escapeHTML(verse.tr)}”</p>
          <div class="ruh-ref">— ${escapeHTML(verse.ref)}</div>

          <div class="ruh-mini-dua">
            <span class="ruh-mini-dua-lbl">🤲 ${escapeHTML(mood.dua.title)}:</span>
            <span>${escapeHTML(mood.dua.tr)}</span>
          </div>

          <div class="ruh-step-tip">
            <span>💡 <strong>1 Dakikalık Adım:</strong> ${escapeHTML(mood.dailyStep)}</span>
          </div>

          <div class="ruh-stage-actions">
            <button
              class="ruh-action-btn primary"
              data-action="open-hatim-subtab"
              data-subtab="ruh"
              data-huzur-sub="kuran"
              data-surah="${recSurah.id}"
              type="button"
            >🔊 ${escapeHTML(recSurah.name)}</button>
            <button
              class="ruh-action-btn"
              data-action="open-mood-zikir"
              data-id="${recZikir ? recZikir.id : 'tesbihat'}"
              type="button"
            >📿 ${escapeHTML(recZikir ? recZikir.title : 'Zikirmatik')}</button>
            <button
              class="ruh-action-btn"
              data-action="open-hatim-subtab"
              data-subtab="ruh"
              data-huzur-sub="ilahi"
              type="button"
            >🎵 İlahiler</button>
            <button
              class="ruh-action-btn"
              data-action="open-hatim-subtab"
              data-subtab="ruh"
              data-huzur-sub="dua"
              type="button"
            >🤲 Duahane</button>
          </div>
        </div>
      </section>`;
    },
    daily_prayers: () => `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${viewDate === today ? 'Bugünün Vakitleri' : formatDateTR(viewDate)}</h2>
          <p class="card-subtitle">${dayDoneCount} / ${summary.activeCount} vakit kılındı</p>
        </div>
        <div class="date-nav-pill" aria-label="Gün değiştir">
          <button class="date-nav-btn" data-action="dash-date-prev" title="Önceki gün" type="button">‹</button>
          <button class="date-nav-label" data-action="dash-date-today" title="Bugüne dön" type="button">${formatShortDateTR(viewDate)}</button>
          <button class="date-nav-btn" data-action="dash-date-next" title="Sonraki gün" type="button">›</button>
        </div>
      </div>

      <div class="quick-mode-bar" aria-label="İşaretleme modu">
        ${modePills}
      </div>

      <div class="daily-grid">
        ${dailyChips}
      </div>

      <div class="btn-row" style="margin-top:11px;">
        <button class="btn btn-soft btn-sm" data-action="stamp-full-day" data-date="${viewDate}" type="button">
          ✓ Tüm Günü İşaretle
        </button>
        <button class="btn btn-subtle btn-sm" data-action="open-matrix-view" type="button">
          📋 Çizelge
        </button>
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:8px;" data-action="open-hoca-guide" type="button">
        🕌 Hoca Eşliğinde Namaz Kıl
      </button>
    </section>`,
    yasin: () => renderYasinCard(state),
    hero_stats: () => `
    <section class="hero-card">
      <div class="hero-top">
        <div>
          <div class="hero-badge">🔥 ${streak} Günlük Seri</div>
          <div class="hero-metric">${formatNumber(summary.totalPrayerDebt)} <span style="font-size:0.95rem;font-weight:600;opacity:0.85;">vakit</span></div>
          <div class="hero-sub">
            ${
              summary.totalPrayerDebt > 0
                ? `Yaklaşık ${formatNumber(summary.totalPrayerDebtDays)} gün namaz borcu`
                : 'Hiç namaz borcunuz görünmüyor'
            }
          </div>
        </div>
        ${renderProgressRing(summary.prayerProgressPct)}
      </div>

      <div class="hero-stats-row">
        <div class="hero-stat">
          <div class="hero-stat-val">${formatNumber(summary.totalPrayerKazaDone)}</div>
          <div class="hero-stat-lbl">Kılınan Kaza</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-val">${formatNumber(summary.totalFastDebt)} gün</div>
          <div class="hero-stat-lbl">Oruç Borcu</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-val">${formatNumber(state.zikir.dailyTotals[today] || 0)}</div>
          <div class="hero-stat-lbl">Bugün Zikir</div>
        </div>
      </div>
    </section>`,
    kaza_goal: () => `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Günlük Kaza Hedefi</h2>
          <p class="card-subtitle">Bugün ${summary.todayKazaCount} / ${state.settings.dailyKazaGoal} vakit kaza kılındı</p>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="badge badge-green">%${goalPct}</span>
          <button class="btn btn-subtle btn-sm" data-action="open-kaza-tab" type="button">Aç →</button>
        </div>
      </div>
      <div class="progress-bar-track" style="margin-bottom:10px;">
        <div class="progress-bar-fill" style="width:${goalPct}%"></div>
      </div>
      <div class="kaza-dash-stats">
        <div class="kaza-dash-stat">
          <div class="kaza-dash-stat-val" style="color:var(--gold);">${formatNumber(summary.totalPrayerKazaDone)}</div>
          <div class="kaza-dash-stat-lbl">Toplam Kılınan</div>
        </div>
        <div class="kaza-dash-stat">
          <div class="kaza-dash-stat-val">${formatNumber(Math.floor(summary.totalPrayerKazaDone / Math.max(1, summary.activeCount)))} gün</div>
          <div class="kaza-dash-stat-lbl">Tam Gün Karşılığı</div>
        </div>
        <div class="kaza-dash-stat">
          <div class="kaza-dash-stat-val" style="color:var(--primary);">${formatNumber(summary.totalPrayerDebt)}</div>
          <div class="kaza-dash-stat-lbl">Kalan Borç</div>
        </div>
      </div>
      <div class="kaza-dash-breakdown">
        ${activePrayers
          .map(
            (p) =>
              `<span class="kaza-dash-pill">${p.icon} ${p.label} <strong>${formatNumber(state.prayers.completedKaza[p.key] || 0)}</strong></span>`
          )
          .join('')}
      </div>
      <p class="card-subtitle" style="margin:8px 0 12px;">
        ${eta.finished ? '✨ ' + eta.text : '📅 Tahmini bitiş: <strong>' + escapeHTML(eta.text) + '</strong>'}
      </p>
      <div class="btn-row">
        <button class="btn btn-primary" data-action="full-day-kaza" type="button">
          ✓ 1 Gün Kaza Kıldım
        </button>
        <button class="btn btn-soft" data-action="open-kaza-calc" type="button">
          🧮 Hesapla
        </button>
      </div>
    </section>`,
    hatim_yasin: () => {
      const hGrp = state.hatim.groups.find((g) => g.id === state.hatim.activeGroupId) || state.hatim.groups[0];
      const hDone = hGrp.checkedJuz.length;
      const hTotal = hGrp.targetJuz.length;
      const hRem = Math.max(0, hTotal - hDone);
      return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Hatim &amp; Yasin Takibi</h2>
          <p class="card-subtitle">${escapeHTML(hGrp.name)}: <strong>${hDone}/${hTotal} cüz</strong> • Yasin: <strong>${state.yasin.checkedItems.length}/${state.yasin.target}</strong></p>
        </div>
        <button class="btn btn-subtle btn-sm" data-action="goto-tab" data-tab="zikir" type="button">Aç →</button>
      </div>
      <div class="btn-row">
        <button class="btn btn-primary" data-action="open-hatim-subtab" data-subtab="hatim" type="button">
          📖 Hatim (${hRem} Cüz Kaldı)
        </button>
        <button class="btn btn-soft" data-action="open-hatim-subtab" data-subtab="yasin" type="button">
          ✨ Yasin (${Math.max(0, state.yasin.target - state.yasin.checkedItems.length)} Kaldı)
        </button>
      </div>
    </section>`;
    },
    zikir_quick: () => {
      const zk = getZikirDisplayState(state, allZikirs);
      if (!zk) {
        return `
        <section class="card zikir-dash-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">📿 Zikirmatik</h2>
              <p class="card-subtitle">Tesbihat ve günlük zikir sayacı</p>
            </div>
            <button class="btn btn-subtle btn-sm" data-action="open-hatim-subtab" data-subtab="zikir" type="button">Aç →</button>
          </div>
        </section>`;
      }
      const chips = allZikirs
        .map(
          (z) =>
            `<button class="zikir-chip ${z.id === zk.active.id ? 'active' : ''}" data-action="select-zikir" data-id="${z.id}" type="button">${escapeHTML(z.title)}</button>`
        )
        .join('');
      return `
      <section class="card zikir-dash-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">📿 Zikirmatik</h2>
            <p class="card-subtitle">Bugün toplam <strong>${formatNumber(zk.todayTotal)}</strong> zikir çekildi</p>
          </div>
          <button class="btn btn-subtle btn-sm" data-action="open-hatim-subtab" data-subtab="zikir" type="button">Tam Ekran →</button>
        </div>
        <div class="zikir-chips zikir-dash-chips">${chips}</div>
        <div class="zikir-dash-stage">
          <div class="zikir-dash-head">
            <div class="zikir-dash-meta">
              ${zk.displayArabic ? `<div class="zikir-dash-arabic">${escapeHTML(zk.displayArabic)}</div>` : ''}
              <div class="zikir-dash-title">${escapeHTML(zk.displayTitle)}</div>
              <div class="zikir-dash-sub">${escapeHTML(zk.subInfo)}</div>
            </div>
            <div class="zikir-dash-counter">
              <span class="zikir-dash-count">${formatNumber(zk.count)}</span>
              <span class="zikir-dash-phase">${zk.phaseProgress}/${zk.target}</span>
            </div>
          </div>
          <div class="zikir-dash-progress">
            <div class="zikir-dash-progress-fill" style="width:${Math.round(zk.ratio * 100)}%"></div>
          </div>
          <div class="zikir-dash-actions">
            <button class="zikir-dash-tap" data-action="tap-zikir" data-id="${zk.active.id}" type="button">
              +1 Zikir Çek
            </button>
            <button class="zikir-dash-reset" data-action="reset-zikir" data-id="${zk.active.id}" type="button" title="Sayacı sıfırla">
              ↺ Sıfırla
            </button>
          </div>
        </div>
      </section>`;
    },

    fast_quick: () => `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Oruç Hızlı İşlemler</h2>
          <p class="card-subtitle">Kalan kaza orucu: <strong>${formatNumber(summary.totalFastDebt)} gün</strong></p>
        </div>
        <button class="btn btn-subtle btn-sm" data-action="goto-tab" data-tab="oruc" type="button">Tümü</button>
      </div>
      <div class="btn-row">
        <button class="btn btn-primary" data-action="quick-fast-kaza" type="button" ${summary.totalFastDebt <= 0 ? 'disabled' : ''}>
          🌙 1 Kaza Tuttum
        </button>
        <button class="btn btn-soft" data-action="open-record-fast" type="button">
          + Oruç Kaydet
        </button>
      </div>
    </section>`
  };

  const layout = mergeDashboardLayout(state.settings?.dashboardLayout);
  const hiddenSet = new Set(layout.hidden);
  const visibleCount = layout.order.filter((id) => !hiddenSet.has(id)).length;

  const toolbarHtml = dashboardEdit
    ? `
      <div class="dash-edit-banner">
        <div style="min-width:0;">
          <div style="font-size:0.82rem;font-weight:800;">⋮⋮ Kartları Sürükle &amp; Sırala</div>
          <div style="font-size:0.7rem;color:var(--text-secondary);margin-top:1px;">Tutamaktan sürükleyip bırakın veya gizleyin (${visibleCount}/${layout.order.length})</div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          <button class="btn btn-subtle btn-sm" style="min-height:30px;padding:4px 10px;font-size:0.74rem;" data-action="reset-dashboard-layout" type="button">↺ Sıfırla</button>
          <button class="btn btn-primary btn-sm" style="min-height:30px;padding:4px 12px;font-size:0.74rem;" data-action="toggle-dashboard-edit" type="button">✓ Bitti</button>
        </div>
      </div>`
    : `
      <div class="dash-toolbar">
        <span class="dash-toolbar-info">Özet • ${visibleCount}/${layout.order.length} kart</span>
        <button class="dash-edit-pill" data-action="toggle-dashboard-edit" type="button">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
            <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
            <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/>
            <line x1="17" y1="16" x2="23" y2="16"/>
          </svg>
          <span>Düzenle</span>
        </button>
      </div>`;

  const cardsHtml = layout.order
    .map((cardId, idx) => {
      const isHidden = hiddenSet.has(cardId);
      if (!dashboardEdit && isHidden) return '';
      if (!dashboardEdit) {
        return cardRenderers[cardId]?.() || '';
      }

      const meta = DASHBOARD_CARDS.find((c) => c.id === cardId) || { icon: '📌', label: cardId, desc: '' };
      return `
        <div class="dash-edit-row ${isHidden ? 'is-hidden' : ''}" data-dash-card="${cardId}" data-dash-drag="${cardId}">
          <span class="dash-drag-handle" data-dash-handle="${cardId}" title="Sürükleyip yer değiştir">⋮⋮</span>
          <span class="dash-edit-icon" aria-hidden="true">${meta.icon}</span>
          <div class="dash-edit-info">
            <div class="dash-edit-title">
              <span>${escapeHTML(meta.label)}</span>
              ${isHidden ? '<span class="badge badge-gold" style="font-size:0.58rem;padding:1px 6px;">Gizli</span>' : ''}
            </div>
            ${meta.desc ? `<div class="dash-edit-desc">${escapeHTML(meta.desc)}</div>` : ''}
          </div>
          <div class="dash-edit-btns">
            <button class="dash-nudge-btn" data-action="move-dash-card" data-card-id="${cardId}" data-dir="-1" title="Yukarı taşı" ${idx === 0 ? 'disabled' : ''} type="button">↑</button>
            <button class="dash-nudge-btn" data-action="move-dash-card" data-card-id="${cardId}" data-dir="1" title="Aşağı taşı" ${idx === layout.order.length - 1 ? 'disabled' : ''} type="button">↓</button>
            <button class="dash-vis-btn ${isHidden ? 'hidden-state' : ''}" data-action="toggle-dash-card-vis" data-card-id="${cardId}" title="${isHidden ? 'Kartı göster' : 'Kartı gizle'}" type="button">
              ${isHidden ? '👁 Aç' : '🙈 Gizle'}
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    ${
      showInstallBanner && !isStandaloneMode()
        ? `
      <div class="install-banner">
        <div class="install-banner-text">
          <strong>Telefona Uygulama Olarak Kur</strong>
          <span>Android &amp; iOS ana ekranına ekle, internetsiz kullan.</span>
        </div>
        <button class="btn btn-gold btn-sm" data-action="trigger-install" type="button">Kur</button>
      </div>`
        : ''
    }

    ${(() => {
      if (!state.settings.remindersEnabled) return '';
      const rem = getActiveSweetReminder(state.settings.city, Number(state.settings.reminderMinutes) || 15);
      if (!rem) return '';
      return `
      <section class="sweet-reminder-card">
        <div class="sweet-reminder-top">
          <div class="sweet-reminder-title">${rem.icon} ${escapeHTML(rem.title)}</div>
          <span class="badge badge-gold">${rem.vakitTime}</span>
        </div>
        <p class="sweet-reminder-msg">${escapeHTML(rem.message)}</p>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" data-action="open-hoca-for-prayer" data-key="${rem.prayerKey}" type="button">🕌 Hoca ile Kıl</button>
          <button class="btn btn-soft btn-sm" data-action="quick-mark-prayer-done" data-key="${rem.prayerKey}" type="button">✓ Kıldım</button>
        </div>
      </section>`;
    })()}

    ${toolbarHtml}
    ${cardsHtml}
  `;
}

// 2. NAMAZ EKRANI (Çizelge | Kaza | Vakitler | Teheccüt | Kuşluk | Hoca)
export function renderNamaz(state, summary, { namazSubTab, matrixEndDate, activeStamp, guideState, teheccutState, kuslukState, qiblaState }) {
  const activePrayers = getActivePrayers(state.settings.includeVitir);

  const subTabs = `
    <div class="segmented">
      <button class="seg-btn ${namazSubTab === 'matrix' ? 'active' : ''}" data-action="set-namaz-subtab" data-subtab="matrix" type="button">Çizelge</button>
      <button class="seg-btn ${namazSubTab === 'kaza' ? 'active' : ''}" data-action="set-namaz-subtab" data-subtab="kaza" type="button">Kaza</button>
      <button class="seg-btn ${namazSubTab === 'vakitler' ? 'active' : ''}" data-action="set-namaz-subtab" data-subtab="vakitler" type="button">Vakitler</button>
      <button class="seg-btn ${namazSubTab === 'teheccut' ? 'active' : ''}" data-action="set-namaz-subtab" data-subtab="teheccut" type="button">Teheccüt</button>
      <button class="seg-btn ${namazSubTab === 'kusluk' ? 'active' : ''}" data-action="set-namaz-subtab" data-subtab="kusluk" type="button">Kuşluk</button>
      <button class="seg-btn ${namazSubTab === 'guide' ? 'active' : ''}" data-action="set-namaz-subtab" data-subtab="guide" type="button">Hoca</button>
    </div>
  `;

  if (namazSubTab === 'teheccut') {
    return `${subTabs}${renderTeheccutScreen(state, summary, teheccutState)}`;
  }

  if (namazSubTab === 'kusluk') {
    return `${subTabs}${renderKuslukScreen(state, summary, kuslukState)}`;
  }

  if (namazSubTab === 'guide') {
    const g = guideState;
    if (g.activeOption && g.steps.length > 0) {
      const step = g.steps[g.stepIndex] || g.steps[0];
      const pct = Math.round(((g.stepIndex + 1) / g.steps.length) * 100);
      const isLast = g.stepIndex === g.steps.length - 1;
      const prayerObj = GUIDE_PRAYERS.find((p) => p.key === g.prayerKey);

      return `
        ${subTabs}
        <section class="guide-stage">
          <div class="guide-stage-top">
            <span class="hero-badge" style="margin:0;">${escapeHTML(step.badge)} • ${g.stepIndex + 1}/${g.steps.length}</span>
            <div style="display:flex;gap:6px;">
              <button class="guide-nav-btn" style="padding:6px 10px;" data-action="guide-toggle-mute" title="Sesi aç/kapat" type="button">${g.muted ? '🔇' : '🔊'}</button>
              <button class="guide-nav-btn" style="padding:6px 10px;" data-action="guide-exit" title="Çıkış" type="button">✕</button>
            </div>
          </div>

          <div class="progress-bar-track" style="width:100%;background:rgba(255,255,255,0.14);">
            <div class="progress-bar-fill gold" style="width:${pct}%"></div>
          </div>

          <div class="guide-posture-box" aria-hidden="true">
            ${renderPostureSVG(step.posture, g.gender)}
          </div>

          ${step.reciter ? `<span class="badge badge-gold">🎙 İmam Kıraati: ${escapeHTML(step.reciter)}</span>` : ''}
          <h2 class="guide-step-title">${escapeHTML(step.title)}</h2>
          <div class="guide-arabic">${escapeHTML(step.arabic)}</div>
          <p class="guide-tr">${escapeHTML(step.tr)}</p>
          <p class="guide-desc">${escapeHTML(step.desc)}</p>

          <div class="guide-controls">
            <button class="guide-nav-btn" data-action="guide-prev" ${g.stepIndex <= 0 ? 'disabled' : ''} type="button">‹ Önceki</button>
            <button class="guide-play-btn" data-action="guide-toggle-play" type="button">
              ${g.playing ? '⏸ Duraklat' : (isLast ? '↺ Tekrar Oku' : '▶ Hoca Okusun')}
            </button>
            <button class="guide-nav-btn" data-action="guide-next" ${isLast ? 'disabled' : ''} type="button">Sonraki ›</button>
          </div>

          ${
            isLast
              ? `
            <div class="btn-row" style="width:100%;margin-top:8px;">
              <button class="btn btn-primary" data-action="guide-mark-done" data-key="${g.prayerKey}" type="button">
                ✓ ${escapeHTML(prayerObj?.label || 'Namaz')} Kılındı İşaretle
              </button>
            </div>
            <button class="btn btn-soft btn-block" data-action="guide-goto-tesbihat" type="button">
              📿 Namaz Tesbihatına (33×3) Geç →
            </button>`
              : ''
          }
        </section>
      `;
    }

    // Vakit & Sünnet/Farz Seçim Ekranı
    const selectedPrayer = GUIDE_PRAYERS.find((p) => p.key === g.prayerKey) || GUIDE_PRAYERS[0];
    const vakitBtns = GUIDE_PRAYERS.map(
      (p) => `
        <button class="guide-vakit-btn ${p.key === selectedPrayer.key ? 'active' : ''}" data-action="guide-select-prayer" data-key="${p.key}" type="button">
          <span style="font-size:1.25rem;">${p.icon}</span>
          <span style="font-size:0.78rem;font-weight:700;">${p.label.replace(' Namazı', '')}</span>
        </button>
      `
    ).join('');

    const optBtns = selectedPrayer.options
      .map(
        (opt) => `
        <button class="guide-opt-btn" data-action="guide-start" data-opt-id="${opt.id}" type="button">
          <div>
            <div>${escapeHTML(opt.label)}</div>
            <div style="font-size:0.74rem;color:var(--text-muted);font-weight:500;margin-top:2px;">Adım adım sesli ve görsel hoca rehberliği</div>
          </div>
          <span class="badge badge-gold">Başla ▶</span>
        </button>
      `
      )
      .join('');

    return `
      ${subTabs}
      <section class="hero-card" style="padding:18px;">
        <div class="hero-badge">🕌 Sesli &amp; Görsel Rehber</div>
        <div class="hero-metric" style="font-size:1.35rem;">Hoca Eşliğinde Namaz Kıl</div>
        <div class="hero-sub">5 vakit + Vitir için Hanefi fıkhına uygun adım adım sesli okuma, Arapça metin, Türkçe okunuş ve duruş rehberi.</div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">1. Vakit Seçin</h2>
        </div>
        <div class="guide-prayer-grid">
          ${vakitBtns}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">2. Kılınacak Namazı Başlatın (${escapeHTML(selectedPrayer.label)})</h2>
        </div>
        <div class="guide-opt-list">
          ${optBtns}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Rehber Ayarları</h2>
        </div>
        <div class="form-row-2" style="margin-bottom:12px;">
          <div>
            <div class="form-label" style="margin-bottom:6px;">Cinsiyet (Görsel &amp; Tarif)</div>
            <div class="segmented">
              <button class="seg-btn ${g.gender === 'erkek' ? 'active' : ''}" data-action="guide-set-gender" data-val="erkek" type="button">Erkek</button>
              <button class="seg-btn ${g.gender === 'kadin' ? 'active' : ''}" data-action="guide-set-gender" data-val="kadin" type="button">Kadın</button>
            </div>
          </div>
          <div>
            <div class="form-label" style="margin-bottom:6px;">Okuma Hızı</div>
            <div class="segmented">
              <button class="seg-btn ${Number(g.rate) === 0.9 ? 'active' : ''}" data-action="guide-set-rate" data-val="0.9" type="button">Yavaş</button>
              <button class="seg-btn ${Number(g.rate) === 1.05 ? 'active' : ''}" data-action="guide-set-rate" data-val="1.05" type="button">Normal</button>
              <button class="seg-btn ${Number(g.rate) === 1.22 ? 'active' : ''}" data-action="guide-set-rate" data-val="1.22" type="button">Hızlı</button>
            </div>
          </div>
        </div>
        <div class="form-group" style="margin-bottom:12px;">
          <label class="form-label" for="guide-reciter-select">İmam / Kâri Seçimi (Gerçek İmam Sesi)</label>
          <div style="display:flex;gap:8px;">
            <select id="guide-reciter-select" class="form-select" style="flex:1;">
              ${RECITERS.map(
                (r) =>
                  `<option value="${r.id}" ${g.reciterId === r.id ? 'selected' : ''}>${escapeHTML(r.name)}</option>`
              ).join('')}
            </select>
            <button class="btn btn-soft btn-sm" data-action="guide-test-voice" type="button">🔊 Dinle</button>
          </div>
        </div>
        <div class="setting-row" style="padding-top:6px;">
          <div class="setting-info">
            <strong>Sesli Hoca Okuması</strong>
            <span>Tüm sureler, tekbirler ve dualar gerçek İmam sesiyle okunur</span>
          </div>
          <button class="btn ${g.muted ? 'btn-subtle' : 'btn-soft'} btn-sm" data-action="guide-toggle-mute" type="button">
            ${g.muted ? '🔇 Sessiz' : '🔊 Sesli Açık'}
          </button>
        </div>
      </section>
    `;
  }

  if (namazSubTab === 'vakitler') {
    const info = getNextPrayerCountdown(new Date(), state.settings.city, state.settings.district, state.settings.customCoords);
    const qibla = calculateQiblaBearing(state.settings.city, state.settings.customCoords);
    const q = qiblaState || { active: false, heading: null, status: '' };
    const needleDeg = q.active && Number.isFinite(q.heading) ? (qibla.bearing - q.heading) : qibla.bearing;
    const normDiff = q.active && Number.isFinite(q.heading) ? Math.abs(((qibla.bearing - q.heading + 540) % 360) - 180) : 999;
    const isAligned = q.active && normDiff <= 6;

    const rows = info.times
      .map((t) => {
        const isCurrent = t.key === info.current.key;
        const isNext = t.key === info.next.key;
        return `
          <div class="list-item" style="${isCurrent ? 'border-color:var(--gold);background:var(--gold-soft);' : ''}">
            <div class="list-item-main">
              <div class="list-item-title">
                <span>${t.icon} ${t.label}</span>
                ${isCurrent ? '<span class="badge badge-gold">Şu An</span>' : ''}
                ${isNext ? '<span class="badge badge-green">Sıradaki</span>' : ''}
              </div>
            </div>
            <strong style="font-size:1.1rem;font-variant-numeric:tabular-nums;">${t.timeStr}</strong>
          </div>
        `;
      })
      .join('');

    return `
      ${subTabs}
      ${renderVakitBanner(state.settings)}
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${escapeHTML(info.locationLabel)} Namaz Vakitleri</h2>
            <p class="card-subtitle">Çevrimdışı Diyanet standart açıları (UTC+3)</p>
          </div>
          <button class="btn btn-subtle btn-sm" data-action="open-city-picker" type="button">Konum Değiştir</button>
        </div>
        <div class="list-stack">
          ${rows}
        </div>
        <div class="vakit-precision-note">
          ℹ️ Vakitler Diyanet İşleri hesaplama açılarına göre (İmsak 18°, Yatsı 17°, 1× İkindi) çevrimdışı hesaplanır; ilçe rakımına bağlı <strong>±1–2 dk</strong> fark oluşabileceğinden özellikle İmsak ve İftar anlarında ihtiyat payı bırakmanız önerilir.
        </div>
      </section>

      <section class="card qibla-card" style="text-align:center;">
        <div class="card-header" style="text-align:left;">
          <div>
            <h2 class="card-title">🧭 Kıble Pusulası</h2>
            <p class="card-subtitle">${escapeHTML(qibla.cityLabel)} için Kâbe açısı: <strong>${qibla.bearing}° ${qibla.cardinalTR}</strong></p>
          </div>
          <span class="badge badge-gold">${qibla.bearing}°</span>
        </div>

        <div class="qibla-compass-wrap">
          <svg id="qibla-ring" class="qibla-ring" viewBox="0 0 220 220" style="transform:rotate(${needleDeg}deg);">
            <circle cx="110" cy="110" r="98" fill="rgba(255,255,255,0.04)" stroke="rgba(240,195,94,0.38)" stroke-width="2" />
            <circle cx="110" cy="110" r="82" fill="none" stroke="rgba(255,255,255,0.14)" stroke-dasharray="4 6" stroke-width="1.5" />
            <text x="110" y="25" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800">KÂBE</text>
            <polygon points="110,30 120,66 110,58 100,66" fill="#f5ce73" />
            <line x1="110" y1="58" x2="110" y2="176" stroke="rgba(245,206,115,0.45)" stroke-width="3" stroke-linecap="round" />
          </svg>
          <div class="qibla-center-badge">
            <span style="font-size:1.1rem;line-height:1;">🕋</span>
            <span id="qibla-deg-text" style="font-size:0.65rem;font-weight:800;color:#fde68a;">${qibla.bearing}°</span>
          </div>
        </div>

        <div>
          <span id="qibla-status" class="qibla-status-pill ${isAligned ? 'aligned' : ''}">
            ${
              !q.active
                ? `Kuzey'den saat yönünde ${qibla.bearing}° (${qibla.cardinalTR})`
                : isAligned
                ? '✨ Kıble Yönündesiniz!'
                : Number.isFinite(q.heading)
                ? `Telefonu altın ok yukarı bakana kadar çevirin`
                : escapeHTML(q.status || 'Sensör verisi bekleniyor...')
            }
          </span>
        </div>

        <div class="btn-row">
          <button class="btn ${q.active ? 'btn-subtle' : 'btn-gold'} btn-sm" style="${q.active ? 'background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.22);' : ''}" data-action="${q.active ? 'stop-qibla-compass' : 'start-qibla-compass'}" type="button">
            ${q.active ? '⏹ Pusulayı Durdur' : '🧭 Canlı Pusulayı Başlat'}
          </button>
        </div>
      </section>
    `;
  }

  if (namazSubTab === 'matrix') {
    const todayStr = getTodayStr();
    const endIso = matrixEndDate || todayStr;
    const sc = summary.statusCounts || {};

    const legendCards = PRAYER_STATUS_ORDER.map((stKey) => {
      const st = PRAYER_STATUSES[stKey];
      const isAct = activeStamp === stKey;
      return `
        <button class="legend-item ${isAct ? 'active' : ''}" data-action="set-stamp" data-stamp="${stKey}"
          style="--mode-color:${st.color};--mode-bg:${st.bg};" type="button">
          <span class="legend-left">
            <span class="legend-swatch" style="background:${st.cellBg};color:${st.cellText};">${st.symbol}</span>
            <span class="legend-name">${st.label}</span>
          </span>
          <span class="legend-count" style="color:${st.color};">${formatNumber(sc[stKey] || 0)}</span>
        </button>
      `;
    }).join('');

    // 12 günlük satırlar (endIso dahil geriye doğru)
    const dates = [];
    for (let i = 11; i >= 0; i--) {
      dates.push(shiftDateISO(endIso, -i));
    }

    const headCols = activePrayers.map((p) => `<th>${p.short.toUpperCase()}</th>`).join('');
    const bodyRows = dates
      .map((iso) => {
        const dayObj = state.prayers.daily[iso] || {};
        const isToday = iso === todayStr;
        const cells = activePrayers
          .map((p) => {
            const stKey = dayObj[p.key] || null;
            const st = stKey ? PRAYER_STATUSES[stKey] : null;
            const style = st
              ? `background:${st.cellBg};color:${st.cellText};`
              : '';
            return `
              <td>
                <button class="matrix-cell" style="${style}" data-action="stamp-prayer" data-date="${iso}" data-key="${p.key}" type="button" aria-label="${formatTableDateTR(iso)} ${p.label}">
                  ${st ? st.symbol : '·'}
                </button>
              </td>
            `;
          })
          .join('');
        return `
          <tr class="${isToday ? 'is-today' : ''}">
            <td>
              <button class="matrix-date-btn" data-action="stamp-full-day" data-date="${iso}" title="Tüm günü işaretle" type="button">
                ${formatTableDateTR(iso)}
              </button>
            </td>
            ${cells}
          </tr>
        `;
      })
      .join('');

    return `
      ${subTabs}
      <section class="card" style="padding:14px;">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <h2 class="card-title">Namaz Çizelgesi</h2>
            <p class="card-subtitle">Aşağıdan bir durum seçin ve hücrelere dokunun</p>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button class="btn btn-soft btn-sm" data-action="open-bulk-prayer" type="button">☑ Toplu</button>
            <button class="btn ${activeStamp === 'clear' ? 'btn-primary' : 'btn-subtle'} btn-sm" data-action="set-stamp" data-stamp="clear" type="button">
              ↺ Silgi
            </button>
          </div>
        </div>

        <div class="legend-grid">
          ${legendCards}
        </div>

        <div class="matrix-wrap">
          <table class="matrix-table">
            <thead>
              <tr>
                <th>TARİH</th>
                ${headCols}
              </tr>
            </thead>
            <tbody>
              ${bodyRows}
            </tbody>
          </table>
        </div>

        <div class="matrix-toolbar">
          <button class="btn btn-subtle btn-sm" data-action="matrix-prev" type="button">← Önceki</button>
          <button class="btn btn-soft btn-sm" data-action="matrix-today" type="button">Bugün</button>
          <input id="matrix-jump-date" class="form-input" type="date" value="${endIso}" style="width:128px;padding:6px 8px;font-size:0.76rem;" aria-label="Tarihe git" />
          <button class="btn btn-subtle btn-sm" data-action="matrix-next" type="button">Sonraki →</button>
        </div>

        <p class="form-hint" style="margin:8px 0 0;text-align:center;">
          İpucu: Soldaki <strong>tarihe dokunarak</strong> tüm günü tek seferde işaretleyebilirsiniz. Değişiklikler otomatik kaydedilir.
        </p>
      </section>
    `;
  }

  // Varsayılan alt sekme: Kaza Borçları
  const cards = activePrayers
    .map((p) => {
      const debt = state.prayers.debt[p.key] || 0;
      const done = state.prayers.completedKaza[p.key] || 0;
      return `
        <div class="prayer-card">
          <div class="prayer-left">
            <div class="prayer-icon-box" aria-hidden="true">${p.icon}</div>
            <div>
              <div class="prayer-name">${p.label}</div>
              <div class="prayer-meta">${p.rekat} • Kılınan: <strong>${formatNumber(done)}</strong></div>
              <button class="btn btn-soft btn-sm" style="min-height:26px;padding:2px 8px;font-size:0.68rem;margin-top:4px;" data-action="prayer-kaza-minus" data-key="${p.key}" type="button">✓ +1 Kaza Kıldım</button>
            </div>
          </div>
          <div class="prayer-controls">
            <button class="step-btn step-btn-minus" data-action="prayer-kaza-minus" data-key="${p.key}" title="1 kaza kıldım (borçtan düş)" ${debt <= 0 ? 'disabled' : ''} type="button">−</button>
            <div class="counter-pill" data-action="open-prayer-adjust" data-key="${p.key}" title="Toplu düzenle">
              <div class="counter-val">${formatNumber(debt)}</div>
              <div class="counter-lbl">Borç</div>
            </div>
            <button class="step-btn step-btn-plus" data-action="prayer-debt-plus" data-key="${p.key}" title="1 borç ekle" type="button">+</button>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    ${subTabs}
    <div class="mini-grid">
      <div class="mini-card">
        <div class="mini-card-label">Kalan Namaz Borcu</div>
        <div class="mini-card-value" style="color:var(--primary);">${formatNumber(summary.totalPrayerDebt)}</div>
        <div class="mini-card-sub">≈ ${formatNumber(summary.totalPrayerDebtDays)} gün (${summary.activeCount} vakit)</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Kılınan Kaza</div>
        <div class="mini-card-value" style="color:var(--gold);">${formatNumber(summary.totalPrayerKazaDone)}</div>
        <div class="mini-card-sub">İlerleme: %${summary.prayerProgressPct}</div>
      </div>
    </div>

    <div class="btn-row">
      <button class="btn btn-primary" data-action="full-day-kaza" type="button">
        ✓ 1 Tam Gün Kaza Kıldım
      </button>
      <button class="btn btn-soft" data-action="open-kaza-calc" type="button">
        🧮 Kaza Hesapla
      </button>
    </div>

    <section class="prayer-list">
      ${cards}
    </section>

    <p class="form-hint" style="text-align:center;margin:2px 0;">
      İpucu: Herhangi bir vaktin <strong>borç sayısına</strong> dokunarak toplu kaza düşebilir veya borç ekleyebilirsiniz.
    </p>
  `;
}

// 3. ORUÇ EKRANI
export function renderOruc(state, summary, { calYear, calMonth, activeFastStamp = 'kaza' }) {
  const firstDay = new Date(calYear, calMonth, 1);
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;
  const todayStr = getTodayStr();
  const sunnahReasons = getSunnahFastBadge(new Date());

  const monthPrefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-`;
  const byDate = {};
  for (const rec of state.fasts.records) {
    if (rec.date && rec.date.startsWith(monthPrefix) && !byDate[rec.date]) {
      byDate[rec.date] = rec;
    }
  }

  const fastLegend = FAST_STAMP_ORDER.map((typeKey) => {
    const info = FAST_TYPES[typeKey];
    const isAct = activeFastStamp === typeKey;
    const cnt = summary.fastCountsByType[typeKey] || 0;
    return `
      <button class="legend-item ${isAct ? 'active' : ''}" data-action="set-fast-stamp" data-stamp="${typeKey}"
        style="--mode-color:${info.color};--mode-bg:${info.badgeBg};" type="button">
        <span class="legend-left">
          <span class="legend-swatch" style="background:${info.cellBg};color:${info.cellText};">${info.symbol}</span>
          <span class="legend-name">${info.label}</span>
        </span>
        <span class="legend-count" style="color:${info.color};">${formatNumber(cnt)}</span>
      </button>
    `;
  }).join('');

  let calCells = DAYS_SHORT_TR.map((d) => `<div class="cal-dow">${d}</div>`).join('');
  for (let i = 0; i < startOffset; i++) {
    calCells += `<div class="cal-cell empty"></div>`;
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = formatDateISO(new Date(calYear, calMonth, day));
    const rec = byDate[iso] || null;
    const isToday = iso === todayStr;
    const info = rec ? (FAST_TYPES[rec.type] || FAST_TYPES.kaza) : null;
    const tileStyle = info ? `background:${info.cellBg};color:${info.cellText};` : '';
    calCells += `
      <button class="cal-cell ${isToday ? 'today' : ''} ${info ? 'stamped' : ''}" style="${tileStyle}" data-action="stamp-fast-day" data-date="${iso}" type="button" title="${formatDateTR(iso)}">
        <span>${day}</span>
        ${info ? `<span class="cal-cell-sym">${info.symbol}</span>` : ''}
      </button>
    `;
  }

  const recentFasts = state.fasts.records.slice(0, 20);
  const recordsHtml =
    recentFasts.length === 0
      ? `<div class="empty-state">Henüz oruç kaydı eklenmedi.<br/>Yukarıdaki <strong>Oruç Kaydet</strong> butonuyla başlayabilirsiniz.</div>`
      : recentFasts
          .map((r) => {
            const info = FAST_TYPES[r.type] || FAST_TYPES.kaza;
            return `
              <div class="list-item">
                <div class="list-item-main">
                  <div class="list-item-title">
                    <span class="badge" style="background:${info.badgeBg};color:${info.color};">${info.label}</span>
                    <span>${formatDateTR(r.date)}</span>
                  </div>
                  ${r.note ? `<div class="list-item-sub">${escapeHTML(r.note)}</div>` : ''}
                </div>
                <button class="icon-btn-sm" data-action="delete-fast-record" data-id="${r.id}" title="Kaydı Sil" aria-label="Kaydı Sil" type="button">🗑</button>
              </div>
            `;
          })
          .join('');

  return `
    ${
      sunnahReasons.length > 0
        ? `
      <div class="sunnah-banner">
        <span style="font-size:1.25rem;">✨</span>
        <div><strong>Bugün Nafile Oruç Günü:</strong> ${escapeHTML(sunnahReasons.join(' • '))}</div>
      </div>`
        : ''
    }

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Kaza Orucu Borçları</h2>
          <p class="card-subtitle">Tutulan kaza: ${formatNumber(summary.totalFastKazaDone)} gün • İlerleme %${summary.fastProgressPct}</p>
        </div>
        <button class="btn btn-subtle btn-sm" data-action="open-fast-debt" type="button">+ Borç Ekle</button>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin:8px 0 14px;">
        <div>
          <div style="font-size:2.1rem;font-weight:800;line-height:1;color:var(--primary);font-variant-numeric:tabular-nums;">
            ${formatNumber(summary.totalFastDebt)} <span style="font-size:0.95rem;font-weight:600;color:var(--text-secondary);">gün</span>
          </div>
          ${
            state.fasts.kefaretDebt > 0
              ? `<div class="card-subtitle" style="margin-top:4px;">Kefaret / Adak Borcu: <strong>${formatNumber(state.fasts.kefaretDebt)} gün</strong></div>`
              : ''
          }
        </div>
        <div class="prayer-controls">
          <button class="step-btn step-btn-minus" data-action="quick-fast-kaza" title="1 kaza orucu tuttum" ${summary.totalFastDebt <= 0 ? 'disabled' : ''} type="button">−</button>
          <button class="step-btn step-btn-plus" data-action="fast-debt-plus-one" title="1 kaza borcu ekle" type="button">+</button>
        </div>
      </div>

      <div class="progress-bar-track" style="margin-bottom:14px;">
        <div class="progress-bar-fill gold" style="width:${summary.fastProgressPct}%"></div>
      </div>

      <div class="btn-row">
        <button class="btn btn-primary" data-action="open-record-fast" type="button">
          🌙 Oruç Tuttum (Kaydet)
        </button>
      </div>
    </section>

    <div class="mini-grid">
      <div class="mini-card">
        <div class="mini-card-label">Ramazan + Kaza</div>
        <div class="mini-card-value">${formatNumber(summary.fastCountsByType.ramazan + summary.totalFastKazaDone)}</div>
        <div class="mini-card-sub">Ramazan: ${summary.fastCountsByType.ramazan} • Kaza: ${summary.totalFastKazaDone}</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Nafile &amp; Adak</div>
        <div class="mini-card-value">${formatNumber(summary.fastCountsByType.nafile + summary.fastCountsByType.adak)}</div>
        <div class="mini-card-sub">Nafile: ${summary.fastCountsByType.nafile} • Adak: ${summary.fastCountsByType.adak}</div>
      </div>
    </div>

    <section class="card" style="padding:14px;">
      <div class="card-header" style="margin-bottom:10px;">
        <div>
          <h2 class="card-title">Oruç Çizelgesi &amp; Takvim</h2>
          <p class="card-subtitle">Durum seçip günlere dokunarak tek tıkla tikleyin</p>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          <button class="btn btn-soft btn-sm" data-action="open-bulk-fast" type="button">☑ Toplu</button>
          <button class="btn ${activeFastStamp === 'clear' ? 'btn-primary' : 'btn-subtle'} btn-sm" data-action="set-fast-stamp" data-stamp="clear" type="button">
            ↺ Silgi
          </button>
        </div>
      </div>

      <div class="legend-grid">
        ${fastLegend}
      </div>

      <div class="calendar-header">
        <button class="icon-btn-sm" data-action="cal-prev" aria-label="Önceki Ay" type="button">‹</button>
        <strong style="font-size:0.95rem;">${MONTHS_TR[calMonth]} ${calYear}</strong>
        <button class="icon-btn-sm" data-action="cal-next" aria-label="Sonraki Ay" type="button">›</button>
      </div>
      <div class="calendar-grid">
        ${calCells}
      </div>
      <p class="form-hint" style="margin:10px 0 0;text-align:center;">
        İpucu: <strong>Oruç Borcu (✕)</strong> seçip günlere dokunursanız borcunuza otomatik +1 eklenir; <strong>Kaza Orucu (✓)</strong> borçtan düşer.
      </p>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Tutulan Oruç Geçmişi</h2>
          <p class="card-subtitle">Toplam ${formatNumber(summary.totalFastsLogged)} kayıt</p>
        </div>
      </div>
      <div class="list-stack">
        ${recordsHtml}
      </div>
    </section>
  `;
}

// 4. HATİM, YASİN VE ZİKİRMATİK EKRANI
function normalizeEsmaSearch(str) {
  return String(str || '')
    .toLocaleLowerCase('tr-TR')
    .replaceAll('â', 'a')
    .replaceAll('î', 'i')
    .replaceAll('û', 'u')
    .replaceAll('ş', 's')
    .replaceAll('ı', 'i')
    .replaceAll('ğ', 'g')
    .replaceAll('ü', 'u')
    .replaceAll('ö', 'o')
    .replaceAll('ç', 'c')
    .replaceAll('’', '')
    .replaceAll("'", '');
}

export function renderEsmaGridHTML(esmaQuery = '') {
  const q = normalizeEsmaSearch((esmaQuery || '').trim());
  const filtered = q
    ? ESMAUL_HUSNA.filter(
        (e) =>
          normalizeEsmaSearch(e.name).includes(q) ||
          normalizeEsmaSearch(e.meaning).includes(q) ||
          String(e.no) === q
      )
    : ESMAUL_HUSNA;

  if (filtered.length === 0) {
    return '<div class="empty-state">Aramanızla eşleşen Esma bulunamadı.</div>';
  }

  return filtered
    .map(
      (e) => `
      <div class="esma-card">
        <div style="display:flex;align-items:flex-start;gap:10px;min-width:0;flex:1;">
          <span class="esma-num">${e.no}</span>
          <div style="min-width:0;">
            <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:0.92rem;">${escapeHTML(e.name)}</strong>
              <span class="esma-arabic">${escapeHTML(e.arabic)}</span>
            </div>
            <div style="font-size:0.76rem;color:var(--text-secondary);line-height:1.4;margin-top:2px;">${escapeHTML(e.meaning)}</div>
          </div>
        </div>
        <button class="btn btn-soft btn-sm" style="flex-shrink:0;" data-action="zikir-from-esma" data-esma-id="${e.id}" type="button">📿 ${e.target}</button>
      </div>
    `
    )
    .join('');
}

export function renderZikir(state, allZikirs, { kuranSubTab = 'hatim', hatimFilter = 'all', esmaQuery = '', huzurSubTab = 'kesfet', huzurAudioState = null, juzReader = null, ilahiState = null } = {}) {
  const subTabs = `
    <div class="segmented">
      <button class="seg-btn ${kuranSubTab === 'hatim' ? 'active' : ''}" data-action="set-kuran-subtab" data-subtab="hatim" type="button">Hatim</button>
      <button class="seg-btn ${kuranSubTab === 'yasin' ? 'active' : ''}" data-action="set-kuran-subtab" data-subtab="yasin" type="button">Yasin</button>
      <button class="seg-btn ${kuranSubTab === 'zikir' ? 'active' : ''}" data-action="set-kuran-subtab" data-subtab="zikir" type="button">Zikir</button>
      <button class="seg-btn ${kuranSubTab === 'esma' ? 'active' : ''}" data-action="set-kuran-subtab" data-subtab="esma" type="button">Esma (99)</button>
      <button class="seg-btn ${kuranSubTab === 'ruh' ? 'active' : ''}" data-action="set-kuran-subtab" data-subtab="ruh" type="button">🌿 Ruh Hali</button>
    </div>
  `;

  if (kuranSubTab === 'ruh') {
    return `${subTabs}${renderHuzurScreen(state, allZikirs, { huzurSubTab, huzurAudioState, juzReader, ilahiState })}`;
  }

  // --- A) HATİM (ÇOKLU GRUP & CÜZ) SEKME ---
  if (kuranSubTab === 'hatim') {
    const h = state.hatim;
    const grp = h.groups.find((g) => g.id === h.activeGroupId) || h.groups[0];
    const targetList = grp.targetJuz || [];
    const checkedSet = new Set(grp.checkedJuz || []);
    const totalCount = targetList.length;
    const doneCount = targetList.filter((n) => checkedSet.has(n)).length;
    const remainCount = Math.max(0, totalCount - doneCount);
    const pct = Math.round((doneCount / Math.max(1, totalCount)) * 100);
    const remainPages = remainCount * 20;
    const eta = estimateFinishDate(remainCount, grp.dailyJuzGoal || 1);

    const groupChips = h.groups
      .map((g) => {
        const gDone = g.checkedJuz.length;
        const gTot = g.targetJuz.length;
        const icon = g.mode === 'custom' ? '👥' : '📖';
        return `<button class="zikir-chip ${g.id === grp.id ? 'active' : ''}" data-action="select-hatim-group" data-id="${g.id}" type="button">${icon} ${escapeHTML(g.name)} (${gDone}/${gTot})</button>`;
      })
      .join('');

    const juzItems = [];
    for (const i of targetList) {
      const isDone = checkedSet.has(i);
      if (hatimFilter === 'remaining' && isDone) continue;
      if (hatimFilter === 'done' && !isDone) continue;
      const startPage = (i - 1) * 20 + 1;
      const endPage = i === 30 ? 604 : i * 20;
      juzItems.push(`
        <button class="juz-card ${isDone ? 'checked' : ''}" data-action="toggle-juz" data-juz="${i}" type="button">
          <div class="juz-top">
            <span class="juz-num">${i}. Cüz</span>
            <span class="juz-check" aria-hidden="true">✓</span>
          </div>
          <span class="juz-pages">Sayfa ${startPage}–${endPage}</span>
        </button>
      `);
    }

    const historyHtml =
      (h.history || []).length === 0
        ? ''
        : `
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Tamamlanan Hatimler &amp; Gruplar</h2>
            <p class="card-subtitle">Toplam ${formatNumber(h.completedCount)} tamamlandı</p>
          </div>
        </div>
        <div class="list-stack">
          ${h.history
            .slice(0, 10)
            .map(
              (item) => `
            <div class="list-item">
              <div class="list-item-main">
                <div class="list-item-title">📖 ${escapeHTML(item.title)} (${item.totalJuz || 30} Cüz)</div>
                <div class="list-item-sub">${formatDateTimeTR(item.completedAt)}</div>
              </div>
              <span class="badge badge-green">Tamamlandı ✓</span>
            </div>`
            )
            .join('')}
        </div>
      </section>
    `;

    return `
      ${subTabs}
      <div style="display:flex;align-items:center;gap:8px;">
        <div class="zikir-chips" style="flex:1;">
          ${groupChips}
        </div>
        <button class="btn btn-soft btn-sm" data-action="open-new-hatim-group" type="button" style="flex-shrink:0;">+ Grup</button>
      </div>

      <section class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-badge">${grp.mode === 'custom' ? '👥 Grup Hatmi' : '📖 Tam Hatim'} • ${escapeHTML(grp.name)}</div>
            <div class="hero-metric">${remainCount} <span style="font-size:0.95rem;font-weight:600;opacity:0.85;">cüz kaldı</span></div>
            <div class="hero-sub">
              ${
                remainCount === 0
                  ? '🎉 Tebrikler! Bu gruptaki tüm cüzler tamamlandı!'
                  : `${doneCount} / ${totalCount} cüz okundu • Kalan ≈ ${formatNumber(remainPages)} sayfa`
              }
            </div>
          </div>
          ${renderProgressRing(pct)}
        </div>
        <div class="hero-stats-row">
          <div class="hero-stat">
            <div class="hero-stat-val">${doneCount} / ${totalCount}</div>
            <div class="hero-stat-lbl">Okunan Cüz</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-val">${remainCount} Cüz</div>
            <div class="hero-stat-lbl">Kalan Cüz</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-val">${h.groups.length} Grup</div>
            <div class="hero-stat-lbl">Aktif Grup</div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${escapeHTML(grp.name)}</h2>
            <p class="card-subtitle">${eta.finished ? '✨ Tüm cüzler okundu!' : `📅 Günde ${grp.dailyJuzGoal} cüz ile: ${escapeHTML(eta.text)}`}</p>
          </div>
          <button class="btn btn-subtle btn-sm" data-action="open-edit-hatim-group" type="button">⚙ Düzenle</button>
        </div>

        <div class="btn-row" style="margin-bottom:10px;flex-wrap:wrap;">
          ${
            remainCount === 0
              ? `<button class="btn btn-gold" data-action="complete-hatim" type="button">🎉 Tamamla &amp; Yeni Tur Başlat</button>`
              : `<button class="btn btn-primary" data-action="check-next-juz" type="button">✓ Sıradaki Cüzü Tikle</button>`
          }
          <button class="btn btn-soft" data-action="open-juz-reader" data-juz="${targetList.find((n) => !checkedSet.has(n)) || targetList[0] || 1}" type="button">📖 ${targetList.find((n) => !checkedSet.has(n)) || targetList[0] || 1}. Cüzü Oku &amp; Dinle</button>
          <button class="btn btn-subtle" data-action="reset-hatim" type="button" ${doneCount === 0 ? 'disabled' : ''}>↺ Sıfırla</button>
        </div>

        <div class="segmented" style="margin-bottom:12px;">
          <button class="seg-btn ${hatimFilter === 'all' ? 'active' : ''}" data-action="set-hatim-filter" data-filter="all" type="button">Tümü (${totalCount})</button>
          <button class="seg-btn ${hatimFilter === 'remaining' ? 'active' : ''}" data-action="set-hatim-filter" data-filter="remaining" type="button">Kalanlar (${remainCount})</button>
          <button class="seg-btn ${hatimFilter === 'done' ? 'active' : ''}" data-action="set-hatim-filter" data-filter="done" type="button">Okunan (${doneCount})</button>
        </div>

        ${
          juzItems.length === 0
            ? `<div class="empty-state">Bu filtrede gösterilecek cüz yok.</div>`
            : `<div class="juz-grid">${juzItems.join('')}</div>`
        }
      </section>
      ${historyHtml}
    `;
  }

  // --- B) YASİN-İ ŞERİF TAKİBİ SEKME ---
  if (kuranSubTab === 'yasin') {
    const y = state.yasin;
    const target = y.target || 41;
    const checkedSet = new Set(y.checkedItems || []);
    const doneCount = checkedSet.size;
    const remainCount = Math.max(0, target - doneCount);
    const pct = Math.min(100, Math.round((doneCount / Math.max(1, target)) * 100));

    const historyHtml =
      (y.history || []).length === 0
        ? ''
        : `
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Tamamlanan Yasin Hedefleri</h2>
            <p class="card-subtitle">Toplam ${formatNumber(y.completedRounds)} hedef tamamlandı</p>
          </div>
        </div>
        <div class="list-stack">
          ${y.history
            .slice(0, 10)
            .map(
              (item) => `
            <div class="list-item">
              <div class="list-item-main">
                <div class="list-item-title">✨ ${escapeHTML(item.title)} (${item.target} Yasin)</div>
                <div class="list-item-sub">${formatDateTimeTR(item.completedAt)}</div>
              </div>
              <span class="badge badge-green">Tamamlandı ✓</span>
            </div>`
            )
            .join('')}
        </div>
      </section>
    `;

    return `
      ${subTabs}
      <section class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-badge">✨ ${escapeHTML(y.title)}</div>
            <div class="hero-metric">${doneCount} / ${target} <span style="font-size:0.95rem;font-weight:600;opacity:0.85;">Yasin</span></div>
            <div class="hero-sub">
              ${remainCount === 0 ? '🎉 Hedeflenen tüm Yasinler okundu!' : `Olması gereken: ${target} • Kalan: ${remainCount} Yasin`}
            </div>
          </div>
          ${renderProgressRing(pct)}
        </div>
        <div class="hero-stats-row">
          <div class="hero-stat">
            <div class="hero-stat-val">${doneCount}</div>
            <div class="hero-stat-lbl">Okunan Yasin</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-val">${remainCount}</div>
            <div class="hero-stat-lbl">Kalan Yasin</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-val">${formatNumber(y.totalAllTime)}</div>
            <div class="hero-stat-lbl">Toplam Okunan</div>
          </div>
        </div>
      </section>

      ${renderYasinCard(state)}
      ${historyHtml}
    `;
  }

  // --- C-2) ESMAÜL HÜSNA (99 İSİM) SEKME ---
  if (kuranSubTab === 'esma') {
    const todayEsma = getEsmaOfDay();

    return `
      ${subTabs}
      <section class="esma-spotlight">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
          <span class="hero-badge" style="margin:0;">✨ Günün Esması (${todayEsma.no}/99)</span>
          <span class="badge badge-gold">Tavsiye: ${todayEsma.target}×</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <div style="font-size:1.35rem;font-weight:800;">${escapeHTML(todayEsma.name)}</div>
            <div style="font-size:0.82rem;opacity:0.88;margin-top:3px;line-height:1.45;">${escapeHTML(todayEsma.meaning)}</div>
          </div>
          <div style="font-size:2rem;font-weight:700;color:#fde68a;flex-shrink:0;">${escapeHTML(todayEsma.arabic)}</div>
        </div>
        <button class="btn btn-gold btn-sm" style="margin-top:12px;" data-action="zikir-from-esma" data-esma-id="${todayEsma.id}" type="button">
          📿 Zikirmatikte Çek (${todayEsma.target}×)
        </button>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Esmaül Hüsna (99 İsim)</h2>
            <p class="card-subtitle">Anlamını okuyun veya dokunup Zikirmatik'e aktarın</p>
          </div>
        </div>
        <div class="form-group" style="margin-bottom:10px;">
          <input id="esma-search-input" class="form-input" type="search" value="${escapeHTML(esmaQuery)}" placeholder="🔍 İsim veya anlam ara (ör: Şifa, Rezzak, Sabır)..." />
        </div>
        <div id="esma-grid-list" class="esma-grid">
          ${renderEsmaGridHTML(esmaQuery)}
        </div>
      </section>
    `;
  }

  // --- C) ZİKİRMATİK SEKME ---
  const zk = getZikirDisplayState(state, allZikirs);
  const { active, count, target, todayTotal, displayTitle, displayArabic, phaseProgress, subInfo, ratio } = zk;

  const r = 98;
  const c = 2 * Math.PI * r;
  const offset = c - ratio * c;

  const chips = allZikirs
    .map(
      (z) =>
        `<button class="zikir-chip ${z.id === active.id ? 'active' : ''}" data-action="select-zikir" data-id="${z.id}" type="button">${escapeHTML(z.title)}</button>`
    )
    .join('');

  return `
    ${subTabs}
    <div style="display:flex;align-items:center;gap:8px;">
      <div class="zikir-chips" style="flex:1;">
        ${chips}
      </div>
      <button class="btn btn-soft btn-sm" data-action="open-add-zikir" type="button" style="flex-shrink:0;">+ Yeni</button>
    </div>

    <section class="card zikir-stage">
      ${
        active.isTesbihat
          ? (() => {
              const s99 = count % 99;
              const p1 = count > 0 && s99 === 0 ? 'done' : s99 < 33 ? 'active' : 'done';
              const p2 = count > 0 && s99 === 0 ? 'done' : s99 >= 66 ? 'done' : s99 >= 33 ? 'active' : '';
              const p3 = count > 0 && s99 === 0 ? 'done' : s99 >= 66 ? 'active' : '';
              return `
                <div class="tesbihat-phases">
                  <div class="tesbihat-phase-pill ${p1}">1. Sübhanallah (33)</div>
                  <div class="tesbihat-phase-pill ${p2}">2. Elhamdülillah (33)</div>
                  <div class="tesbihat-phase-pill ${p3}">3. Allahuekber (33)</div>
                </div>
              `;
            })()
          : ''
      }
      ${displayArabic ? `<div class="zikir-arabic">${escapeHTML(displayArabic)}</div>` : ''}
      <h2 class="zikir-title">${escapeHTML(displayTitle)}</h2>
      <p class="zikir-sub">${escapeHTML(subInfo)}</p>

      <button class="zikir-pad" data-action="tap-zikir" data-id="${active.id}" type="button" aria-label="Zikir sayacını artır">
        <svg viewBox="0 0 210 210">
          <circle cx="105" cy="105" r="${r}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="7" />
          <circle cx="105" cy="105" r="${r}" fill="none" stroke="#F0C35E" stroke-width="7"
            stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
        </svg>
        <span class="zikir-count">${formatNumber(count)}</span>
        <span class="zikir-target">${phaseProgress} / ${target}</span>
        <span class="zikir-tap-hint">Saymak için dokun</span>
      </button>

      <div class="btn-row" style="width:100%;margin-top:18px;">
        <button class="btn btn-subtle" data-action="reset-zikir" data-id="${active.id}" type="button">↺ Sıfırla</button>
        ${
          active.custom
            ? `<button class="btn btn-danger-soft" data-action="delete-zikir" data-id="${active.id}" type="button">🗑 Sil</button>`
            : ''
        }
      </div>
    </section>

    <div class="mini-grid">
      <div class="mini-card">
        <div class="mini-card-label">Bugün Çekilen</div>
        <div class="mini-card-value" style="color:var(--primary);">${formatNumber(todayTotal)}</div>
        <div class="mini-card-sub">Günlük toplam zikir</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Tüm Zamanlar</div>
        <div class="mini-card-value" style="color:var(--gold);">${formatNumber(state.zikir.totalAllTime)}</div>
        <div class="mini-card-sub">Kayıtlı toplam zikir</div>
      </div>
    </div>
  `;
}

// --- E) RUH HALİNE GÖRE HUZUR, KUR'AN, İLAHİ & DUAHANE ---
export function renderHuzurScreen(state, allZikirs = [], { huzurSubTab = 'kesfet', huzurAudioState = null, juzReader = null, ilahiState = null } = {}) {
  const huzur = state.huzur || {};
  const mood = getMoodById(huzur.selectedMood || 'sukunet');
  const today = getTodayStr();
  const stepsToday = huzur.dailySteps?.[today] || {};
  const stepDoneCount = ['ayet', 'dua', 'kissa'].filter((k) => Boolean(stepsToday[k])).length;
  const fontSize = huzur.fontSize || 'md';
  const showTranslit = Boolean(huzur.showTranslit);
  const bookmarks = huzur.bookmarks || [];
  const bookmarkSet = new Set(bookmarks.map((b) => b.id));
  const aminedSet = new Set(huzur.aminedIds || []);
  const dailyFlow = getDailyHuzurFlow(new Date());

  const innerTabs = `
    <div class="huzur-inner-tabs" role="tablist">
      <button class="huzur-tab-pill ${huzurSubTab === 'kesfet' ? 'active' : ''}" data-action="set-huzur-subtab" data-subtab="kesfet" type="button">✨ His &amp; Akış</button>
      <button class="huzur-tab-pill ${huzurSubTab === 'kuran' ? 'active' : ''}" data-action="set-huzur-subtab" data-subtab="kuran" type="button">🎧 Kur’an &amp; Meal</button>
      <button class="huzur-tab-pill ${huzurSubTab === 'ilahi' ? 'active' : ''}" data-action="set-huzur-subtab" data-subtab="ilahi" type="button">🎵 İlahiler</button>
      <button class="huzur-tab-pill ${huzurSubTab === 'dua' ? 'active' : ''}" data-action="set-huzur-subtab" data-subtab="dua" type="button">🤲 Duahane</button>
      <button class="huzur-tab-pill ${huzurSubTab === 'kissalar' ? 'active' : ''}" data-action="set-huzur-subtab" data-subtab="kissalar" type="button">📜 Kıssalar (${bookmarks.length})</button>
    </div>
  `;

  if (huzurSubTab === 'ilahi') {
    const ilahi = ilahiState || {
      collectionId: 'muziksiz',
      query: '',
      loading: false,
      error: '',
      tracks: [],
      downloadingIds: {}
    };
    const downloadedList = huzur.downloadedIlahis || [];
    const downloadedMap = new Map(downloadedList.map((d) => [d.id, d]));
    const displayTracks = ilahi.collectionId === 'downloaded' ? downloadedList : ilahi.tracks || [];
    const audio = huzurAudioState || {};
    const playingMode = audio.playMode === 'ilahi';
    const currentTrack =
      displayTracks.find((t) => t.id === audio.ilahiTrackId) ||
      (playingMode && audio.ilahiTrackId
        ? { id: audio.ilahiTrackId, title: audio.ilahiTitle, artist: audio.ilahiArtist }
        : null) ||
      displayTracks[0] ||
      null;
    const isCurrentPlaying = playingMode && audio.isPlaying && currentTrack && audio.ilahiTrackId === currentTrack.id;
    const progressPct =
      playingMode && audio.duration > 0 ? Math.min(100, Math.round((audio.currentTime / audio.duration) * 100)) : 0;

    const collectionChips = [
      ...ILAHI_COLLECTIONS.map(
        (c) => `
        <button class="zikir-chip ${ilahi.collectionId === c.id ? 'active' : ''}" data-action="ilahi-select-collection" data-id="${c.id}" type="button">
          ${escapeHTML(c.label)}
        </button>`
      ),
      `<button class="zikir-chip ${ilahi.collectionId === 'downloaded' ? 'active' : ''}" data-action="ilahi-select-collection" data-id="downloaded" type="button">
        ⬇️ İndirilenler (${downloadedList.length})
      </button>`
    ].join('');

    let listHtml = '';
    if (ilahi.loading) {
      listHtml = `<div style="text-align:center;padding:24px 12px;" class="card-subtitle">🎵 İlahi arşivi yükleniyor...</div>`;
    } else if (ilahi.error) {
      listHtml = `
        <div style="text-align:center;padding:18px 12px;">
          <div style="font-weight:750;color:var(--danger);margin-bottom:6px;">⚠️ İlahi listesi alınamadı</div>
          <p class="card-subtitle" style="margin-bottom:10px;">${escapeHTML(ilahi.error)}</p>
          <button class="btn btn-primary btn-sm" data-action="ilahi-search" type="button">↻ Tekrar Dene</button>
        </div>`;
    } else if (!displayTracks.length) {
      listHtml = `<div class="empty-state">${
        ilahi.collectionId === 'downloaded'
          ? 'Henüz indirilmiş ilahi yok. Beğendiğiniz ilahilerin yanındaki ⬇ İndir butonuna basın.'
          : 'Aramanızla eşleşen ilahi bulunamadı. Farklı bir isim veya kelime deneyin (ör. Allah, Medine, Salavat, Yunus).'
      }</div>`;
    } else {
      listHtml = displayTracks
        .map((t) => {
          const isThisPlaying = playingMode && audio.ilahiTrackId === t.id && audio.isPlaying;
          const isThisSelected = playingMode && audio.ilahiTrackId === t.id;
          const isDownloaded = downloadedMap.has(t.id);
          const isDownloading = Boolean(ilahi.downloadingIds?.[t.id]);
          const durStr = formatTrackDuration(t.durationSec);
          const sizeStr = formatTrackSizeMB(t.sizeBytes);
          const metaParts = [t.artist, durStr !== '--:--' ? durStr : '', sizeStr].filter(Boolean).join(' • ');

          return `
            <div class="ilahi-track-row ${isThisSelected ? 'is-playing' : ''}">
              <button
                class="ilahi-play-icon"
                data-action="ilahi-play-track"
                data-id="${escapeHTML(t.id)}"
                type="button"
                aria-label="${escapeHTML(t.title)} dinle"
              >${isThisPlaying ? '❚❚' : '▶'}</button>
              <div class="ilahi-track-info" data-action="ilahi-play-track" data-id="${escapeHTML(t.id)}">
                <div class="ilahi-track-title">${escapeHTML(t.title)}</div>
                <div class="ilahi-track-meta">${escapeHTML(metaParts)}</div>
              </div>
              <div class="ilahi-track-actions">
                ${
                  isDownloaded
                    ? `<span class="badge badge-green">✓ İndirildi</span>
                       <button class="btn btn-danger-soft btn-sm" data-action="ilahi-remove-download" data-id="${escapeHTML(t.id)}" type="button" title="İndirilenlerden kaldır">🗑</button>`
                    : `<button class="btn btn-soft btn-sm" data-action="ilahi-download-track" data-id="${escapeHTML(t.id)}" type="button" ${isDownloading ? 'disabled' : ''}>
                        ${isDownloading ? '⏳ İndiriliyor' : '⬇ İndir'}
                      </button>`
                }
              </div>
            </div>
          `;
        })
        .join('');
    }

    return `
      ${innerTabs}

      <section class="huzur-player-card">
        ${renderNatureBackdropSVG('stars')}
        <div class="huzur-player-content">
          <div class="huzur-player-top">
            <div>
              <span class="badge badge-gold">🎵 İlahi &amp; Tasavvuf Çalar</span>
              <h2 class="huzur-player-title">${escapeHTML(currentTrack ? currentTrack.title : 'İlahi Seçin veya Arayın')}</h2>
              <p class="huzur-player-sub">${escapeHTML(
                currentTrack
                  ? `${currentTrack.artist || 'İlahi'} ${downloadedMap.has(currentTrack.id) ? '• ⬇️ Çevrimdışı Hazır' : '• 🌐 Açık MP3 Arşivi'}`
                  : 'Aşağıdan dilediğiniz ilahiyi arayıp dinleyebilir veya cihazınıza indirebilirsiniz'
              )}</p>
            </div>
            ${
              currentTrack && !downloadedMap.has(currentTrack.id)
                ? `<button class="ruh-bookmark-btn" data-action="ilahi-download-track" data-id="${escapeHTML(currentTrack.id)}" type="button" ${ilahi.downloadingIds?.[currentTrack.id] ? 'disabled' : ''}>${ilahi.downloadingIds?.[currentTrack.id] ? '⏳' : '⬇ İndir'}</button>`
                : ''
            }
          </div>

          <div class="huzur-audio-bar">
            <div class="huzur-audio-progress" data-action="huzur-seek-bar" title="İlerlet">
              <div class="huzur-audio-fill" style="width:${progressPct}%"></div>
            </div>
            <div class="huzur-audio-times">
              <span>${playingMode ? formatAudioClock(audio.currentTime) : '0:00'}</span>
              <span>${playingMode && audio.duration > 0 ? formatAudioClock(audio.duration) : formatTrackDuration(currentTrack?.durationSec || 0)}</span>
            </div>
          </div>

          <div class="huzur-audio-controls">
            <button class="huzur-ctrl-btn" data-action="ilahi-prev" type="button" title="Önceki ilahi" ${!displayTracks.length ? 'disabled' : ''}>⏮</button>
            <button class="huzur-play-btn" data-action="ilahi-toggle-play" type="button" ${!currentTrack ? 'disabled' : ''}>
              ${playingMode && audio.isLoading ? '⏳ Yükleniyor...' : isCurrentPlaying ? '⏸ Duraklat' : '▶ İlahiyi Dinle'}
            </button>
            <button class="huzur-ctrl-btn" data-action="ilahi-next" type="button" title="Sonraki ilahi" ${!displayTracks.length ? 'disabled' : ''}>⏭</button>
          </div>

          ${playingMode && audio.error ? `<div class="huzur-audio-err">${escapeHTML(audio.error)}</div>` : ''}
          <div class="huzur-bg-note">💾 İndirdiğiniz ilahiler hem telefonunuza MP3 olarak kaydedilir hem de çevrimdışı dinlenir.</div>
        </div>
      </section>

      <section class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h3 class="card-title">🔍 İlahi Ara &amp; Dinle</h3>
            <p class="card-subtitle">İlahi adı veya sanatçı yazıp arayın (ör. Mekke, Abdurrahman Önül, Salavat)</p>
          </div>
        </div>
        <div class="ilahi-search-row">
          <input
            id="ilahi-search-input"
            class="form-input"
            type="search"
            value="${escapeHTML(ilahi.query || '')}"
            placeholder="İlahi veya sanatçı ara..."
            aria-label="İlahi ara"
          />
          <button class="btn btn-primary" data-action="ilahi-search" type="button">Ara</button>
        </div>
        <div class="zikir-chips" style="margin-top:10px;">
          ${collectionChips}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${
              ilahi.collectionId === 'downloaded'
                ? '⬇️ İndirilen İlahiler (Çevrimdışı)'
                : ilahi.query
                  ? `🎵 “${escapeHTML(ilahi.query)}” Sonuçları`
                  : `🎵 ${escapeHTML((ILAHI_COLLECTIONS.find((c) => c.id === ilahi.collectionId) || ILAHI_COLLECTIONS[0]).label)}`
            }</h3>
            <p class="card-subtitle">${displayTracks.length} ilahi listeleniyor</p>
          </div>
        </div>
        <div class="ilahi-list-stack">${listHtml}</div>
      </section>
    `;
  }

  if (huzurSubTab === 'kuran') {
    const kuranMode = huzur.kuranMode === 'cuz' ? 'cuz' : 'sure';
    const activeSurah = HUZUR_SURAHS.find((s) => s.id === (huzur.activeSurahId || 'insirah')) || HUZUR_SURAHS[0];
    const audio = huzurAudioState || {
      playMode: 'surah',
      currentSurahId: activeSurah.id,
      juzNum: huzur.activeJuz || 1,
      juzAyahIndex: 0,
      juzAyahNumber: 0,
      juzSurahNameTr: '',
      juzAyahInSurah: 0,
      isPlaying: false,
      isLoading: false,
      error: '',
      currentTime: 0,
      duration: 0,
      natureId: 'none'
    };

    const modeTabsHtml = `
      <div class="segmented" style="margin-bottom:10px;">
        <button class="seg-btn ${kuranMode === 'sure' ? 'active' : ''}" data-action="huzur-set-kuran-mode" data-mode="sure" type="button">📖 Kısa Sureler (Çevrimdışı)</button>
        <button class="seg-btn ${kuranMode === 'cuz' ? 'active' : ''}" data-action="huzur-set-kuran-mode" data-mode="cuz" type="button">📚 30 Cüz (Tam Kur’an)</button>
      </div>
    `;

    const natureBtns = NATURE_SOUNDS.map(
      (n) => `
        <button class="ruh-mood-pill ${audio.natureId === n.id ? 'active' : ''}" data-action="huzur-set-nature" data-id="${n.id}" type="button">
          <span>${n.icon}</span>
          <span>${escapeHTML(n.label)}</span>
        </button>`
    ).join('');

    const natureAndReadCard = `
      <section class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h3 class="card-title" style="font-size:0.92rem;">🎧 Arka Plan Doğa Atmosferi &amp; Okuma Ayarı</h3>
            <p class="card-subtitle">Dinlerken hafif doğa sesi ekleyin veya yazı boyutunu ayarlayın</p>
          </div>
        </div>
        <div class="ruh-mood-strip" style="margin-bottom:10px;">${natureBtns}</div>
        <div class="huzur-read-bar">
          <div class="huzur-font-group" role="group" aria-label="Yazı boyutu">
            ${['sm', 'md', 'lg', 'xl']
              .map(
                (sz, idx) =>
                  `<button class="btn btn-sm ${fontSize === sz ? 'btn-primary' : 'btn-subtle'}" data-action="huzur-font-size" data-size="${sz}" type="button">${['A-', 'A', 'A+', 'A++'][idx]}</button>`
              )
              .join('')}
          </div>
          <button class="btn btn-sm ${showTranslit ? 'btn-primary' : 'btn-subtle'}" data-action="huzur-toggle-translit" type="button">
            ${showTranslit ? '✓ Okunuş Açık' : 'Okunuş Göster'}
          </button>
        </div>
      </section>
    `;

    if (kuranMode === 'cuz') {
      const jr = juzReader || { juzNum: huzur.activeJuz || 1, loading: false, error: '', data: null, surahFilter: 'all', page: 0 };
      const juzNum = jr.juzNum || huzur.activeJuz || 1;
      const juzMeta = getJuzMeta(juzNum);
      const hatimGroup = state.hatim?.groups?.find((g) => g.id === state.hatim.activeGroupId) || state.hatim?.groups?.[0];
      const isHatimDone = (hatimGroup?.checkedJuz || []).includes(juzNum);
      const isJuzSaved = bookmarkSet.has(`juz:${juzNum}`);
      const playingJuz = audio.playMode === 'juz' && audio.isPlaying && audio.juzNum === juzNum;
      const loadedData = jr.data && jr.data.juz === juzNum ? jr.data : null;
      const progressPct = audio.duration > 0 ? Math.min(100, Math.round((audio.currentTime / audio.duration) * 100)) : 0;

      const juzOptions = JUZ_CATALOG.map(
        (j) => `<option value="${j.num}" ${j.num === juzNum ? 'selected' : ''}>${j.num}. Cüz — ${escapeHTML(j.name)} (${escapeHTML(j.range)})</option>`
      ).join('');

      const hatimDoneSet = new Set(hatimGroup?.checkedJuz || []);
      const juzQuickChips = JUZ_CATALOG.map(
        (j) => `<button class="zikir-chip ${j.num === juzNum ? 'active' : ''}" data-action="huzur-select-juz" data-juz="${j.num}" type="button">${hatimDoneSet.has(j.num) ? '✓ ' : ''}${j.num}. Cüz</button>`
      ).join('');

      let juzBodyHtml = '';
      if (jr.loading) {
        juzBodyHtml = `
          <section class="card" style="text-align:center;padding:24px 16px;">
            <div style="font-size:1.5rem;margin-bottom:6px;">📚</div>
            <div style="font-weight:800;margin-bottom:4px;">${juzNum}. Cüz Yükleniyor...</div>
            <p class="card-subtitle">Arapça metin, Diyanet Türkçe Meal ve ayet bazlı Mişârî tilaveti hazırlanıyor. İlk yüklemeden sonra çevrimdışı da önbellekte saklanır.</p>
          </section>`;
      } else if (jr.error) {
        juzBodyHtml = `
          <section class="card" style="text-align:center;padding:20px 16px;">
            <div style="font-weight:800;color:var(--danger);margin-bottom:6px;">⚠️ Cüz Yüklenemedi</div>
            <p class="card-subtitle" style="margin-bottom:12px;">${escapeHTML(jr.error)}</p>
            <button class="btn btn-primary btn-sm" data-action="huzur-select-juz" data-juz="${juzNum}" type="button">↻ Tekrar Dene</button>
          </section>`;
      } else if (loadedData) {
        const allAyahs = loadedData.ayahs || [];
        const indexedAyahs = allAyahs.map((a, idx) => ({ ...a, _queueIndex: idx }));
        const filteredAyahs =
          jr.surahFilter && jr.surahFilter !== 'all'
            ? indexedAyahs.filter((a) => String(a.surahNum) === String(jr.surahFilter))
            : indexedAyahs;

        const pageSize = 30;
        const totalPages = Math.max(1, Math.ceil(filteredAyahs.length / pageSize));
        const curPage = Math.max(0, Math.min(totalPages - 1, jr.page || 0));
        const pageSlice = filteredAyahs.slice(curPage * pageSize, (curPage + 1) * pageSize);

        const surahFilterChips = `
          <button class="ruh-mood-pill ${jr.surahFilter === 'all' ? 'active' : ''}" data-action="huzur-juz-surah-filter" data-surah="all" type="button">Tümü (${allAyahs.length})</button>
          ${(loadedData.surahs || [])
            .map(
              (s) => `
              <button class="ruh-mood-pill ${String(jr.surahFilter) === String(s.number) ? 'active' : ''}" data-action="huzur-juz-surah-filter" data-surah="${s.number}" type="button">
                ${s.number}. ${escapeHTML(s.nameTr)} (${s.count})
              </button>`
            )
            .join('')}
        `;

        const pagerHtml =
          totalPages > 1
            ? `
          <div class="huzur-juz-pager">
            <button class="btn btn-subtle btn-sm" data-action="huzur-juz-page" data-page="${curPage - 1}" type="button" ${curPage === 0 ? 'disabled' : ''}>‹ Önceki Sayfa</button>
            <span class="huzur-pager-info">Sayfa ${curPage + 1} / ${totalPages}</span>
            <button class="btn btn-subtle btn-sm" data-action="huzur-juz-page" data-page="${curPage + 1}" type="button" ${curPage >= totalPages - 1 ? 'disabled' : ''}>Sonraki Sayfa ›</button>
          </div>`
            : '';

        let prevSurah = null;
        const ayahsHtml = pageSlice
          .map((a) => {
            const showSurahBanner = a.surahNum !== prevSurah;
            prevSurah = a.surahNum;
            const isPlayingThis = audio.playMode === 'juz' && audio.juzAyahNumber === a.number;
            const showBesmeleRow = showSurahBanner && a.surahNum !== 1 && a.surahNum !== 9 && a.numberInSurah === 1;
            return `
              ${
                showSurahBanner
                  ? `<div class="huzur-surah-banner">
                      <span>${a.surahNum}. ${escapeHTML(a.surahNameTr)} Suresi</span>
                      <span class="huzur-surah-banner-ar">${escapeHTML(a.surahNameAr)}</span>
                    </div>`
                  : ''
              }
              ${
                showBesmeleRow
                  ? `<div class="huzur-besmele-row huzur-font-${fontSize}">
                      <div class="huzur-verse-ar" style="text-align:center;">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ</div>
                      <div class="huzur-verse-tr" style="text-align:center;">Rahmân (ve) rahîm (olan) Allah’ın adıyla.</div>
                    </div>`
                  : ''
              }
              <div class="huzur-verse-row ${isPlayingThis ? 'is-playing' : ''}">
                <div class="huzur-verse-col">
                  <div class="huzur-verse-num">${a.numberInSurah}</div>
                  <button class="huzur-ayah-play-btn" data-action="huzur-play-juz-ayah" data-index="${a._queueIndex}" type="button" title="Bu ayetten dinle">
                    ${isPlayingThis && audio.isPlaying ? '❚❚' : '▶'}
                  </button>
                </div>
                <div class="huzur-verse-body huzur-font-${fontSize}">
                  <div class="huzur-verse-ar">${escapeHTML(a.ar)}</div>
                  ${showTranslit && a.trRead ? `<div class="huzur-verse-read">${escapeHTML(a.trRead)}</div>` : ''}
                  <div class="huzur-verse-tr">${escapeHTML(a.tr)}</div>
                </div>
              </div>
            `;
          })
          .join('');

        juzBodyHtml = `
          <section class="card">
            <div class="card-header" style="margin-bottom:8px;">
              <div>
                <h3 class="card-title" style="font-size:0.92rem;">📖 ${juzNum}. Cüz — Sure &amp; Ayetler</h3>
                <p class="card-subtitle">Türkiye Diyanet Vakfı Meali • İstediğin ayetin ▶ simgesine basarak dinle</p>
              </div>
              <button class="btn btn-sm ${isHatimDone ? 'btn-primary' : 'btn-soft'}" data-action="toggle-juz" data-juz="${juzNum}" type="button">
                ${isHatimDone ? '✓ Hatimde Okundu' : '○ Hatimde İşaretle'}
              </button>
            </div>
            <div class="ruh-mood-strip" style="margin-bottom:10px;">${surahFilterChips}</div>
            ${pagerHtml}
            <div class="huzur-verses-list">${ayahsHtml}</div>
            ${pagerHtml ? `<div style="margin-top:12px;">${pagerHtml}</div>` : ''}
          </section>
        `;
      }

      return `
        ${innerTabs}
        ${modeTabsHtml}

        <div class="huzur-juz-picker-row">
          <button class="icon-btn-sm" data-action="huzur-step-juz" data-delta="-1" type="button" title="Önceki cüz">‹</button>
          <select id="huzur-juz-select" class="form-input" aria-label="Cüz seç">${juzOptions}</select>
          <button class="icon-btn-sm" data-action="huzur-step-juz" data-delta="1" type="button" title="Sonraki cüz">›</button>
        </div>

        <div class="zikir-chips" style="margin-bottom:10px;">${juzQuickChips}</div>

        <section class="huzur-player-card">
          ${renderNatureBackdropSVG(juzNum % 2 === 0 ? 'stars' : 'dawn')}
          <div class="huzur-player-content">
            <div class="huzur-player-top">
              <div>
                <span class="badge badge-gold">📚 ${juzNum}. Cüz • Sayfa ${juzMeta.startPage}–${juzMeta.endPage}</span>
                <h2 class="huzur-player-title">${juzNum}. Cüz — ${escapeHTML(juzMeta.name)}</h2>
                <p class="huzur-player-sub">
                  ${
                    audio.playMode === 'juz' && audio.juzNum === juzNum && audio.juzSurahNameTr
                      ? `🔊 Çalıyor: ${escapeHTML(audio.juzSurahNameTr)} (${audio.juzAyahInSurah}. Ayet)`
                      : `${escapeHTML(juzMeta.range)} • Mişârî el-Afâsî`
                  }
                </p>
              </div>
              <button
                class="ruh-bookmark-btn ${isJuzSaved ? 'saved' : ''}"
                data-action="toggle-huzur-bookmark"
                data-bm-id="juz:${juzNum}"
                data-bm-kind="cuz"
                data-bm-title="${juzNum}. Cüz (${escapeHTML(juzMeta.name)})"
                data-bm-sub="${escapeHTML(juzMeta.range)}"
                data-bm-mood="${mood.id}"
                type="button"
              >${isJuzSaved ? '★ Kayıtlı' : '☆ Yer İmi'}</button>
            </div>

            <div class="huzur-audio-bar">
              <div class="huzur-audio-progress" data-action="huzur-seek-bar" title="İlerlet">
                <div class="huzur-audio-fill" style="width:${progressPct}%"></div>
              </div>
              <div class="huzur-audio-times">
                <span>${formatAudioClock(audio.currentTime)}</span>
                <span>${audio.duration > 0 ? formatAudioClock(audio.duration) : '--:--'}</span>
              </div>
            </div>

            <div class="huzur-audio-controls">
              <button class="huzur-ctrl-btn" data-action="huzur-prev-juz-ayah" type="button" title="Önceki ayet">⏮</button>
              <button class="huzur-play-btn" data-action="huzur-toggle-juz-play" type="button" ${!loadedData ? 'disabled' : ''}>
                ${audio.isLoading && audio.playMode === 'juz' ? '⏳ Yükleniyor...' : playingJuz ? '⏸ Duraklat' : '▶ Cüzü Dinle'}
              </button>
              <button class="huzur-ctrl-btn" data-action="huzur-next-juz-ayah" type="button" title="Sonraki ayet">⏭</button>
            </div>

            ${audio.error ? `<div class="huzur-audio-err">${escapeHTML(audio.error)}</div>` : ''}
            <div class="huzur-bg-note">🔒 Ayetler art arda otomatik ilerler; ekran kapalıyken kilit ekranından kontrol edilebilir.</div>
          </div>
        </section>

        ${natureAndReadCard}
        ${juzBodyHtml}
      `;
    }

    const playingThis = audio.playMode !== 'juz' && audio.isPlaying && audio.currentSurahId === activeSurah.id;
    const progressPct = audio.duration > 0 ? Math.min(100, Math.round((audio.currentTime / audio.duration) * 100)) : 0;
    const isSurahSaved = bookmarkSet.has(`surah:${activeSurah.id}`);

    const surahChips = HUZUR_SURAHS.map(
      (s) => `
        <button class="zikir-chip ${s.id === activeSurah.id ? 'active' : ''}" data-action="huzur-select-surah" data-id="${s.id}" type="button">
          ${escapeHTML(s.name)}
        </button>`
    ).join('');

    const versesHtml = activeSurah.verses
      .map(
        (v) => `
        <div class="huzur-verse-row">
          <div class="huzur-verse-num">${v.num}</div>
          <div class="huzur-verse-body huzur-font-${fontSize}">
            <div class="huzur-verse-ar">${escapeHTML(v.ar)}</div>
            ${showTranslit ? `<div class="huzur-verse-read">${escapeHTML(v.trRead)}</div>` : ''}
            <div class="huzur-verse-tr">${escapeHTML(v.tr)}</div>
          </div>
        </div>`
      )
      .join('');

    return `
      ${innerTabs}
      ${modeTabsHtml}
      <div class="zikir-chips" style="margin-bottom:10px;">${surahChips}</div>

      <section class="huzur-player-card">
        ${renderNatureBackdropSVG(activeSurah.natureTheme)}
        <div class="huzur-player-content">
          <div class="huzur-player-top">
            <div>
              <span class="badge badge-gold">🌿 ${escapeHTML(activeSurah.natureLabel)}</span>
              <h2 class="huzur-player-title">${escapeHTML(activeSurah.name)}</h2>
              <p class="huzur-player-sub">${escapeHTML(activeSurah.subtitle)} • Mişârî el-Afâsî</p>
            </div>
            <button
              class="ruh-bookmark-btn ${isSurahSaved ? 'saved' : ''}"
              data-action="toggle-huzur-bookmark"
              data-bm-id="surah:${activeSurah.id}"
              data-bm-kind="sure"
              data-bm-title="${escapeHTML(activeSurah.name)}"
              data-bm-sub="${escapeHTML(activeSurah.subtitle)}"
              data-bm-mood="${mood.id}"
              type="button"
            >${isSurahSaved ? '★ Kayıtlı' : '☆ Yer İmi'}</button>
          </div>

          <div class="huzur-audio-bar">
            <div class="huzur-audio-progress" data-action="huzur-seek-bar" title="İlerlet">
              <div class="huzur-audio-fill" style="width:${progressPct}%"></div>
            </div>
            <div class="huzur-audio-times">
              <span>${formatAudioClock(audio.currentTime)}</span>
              <span>${audio.duration > 0 ? formatAudioClock(audio.duration) : '--:--'}</span>
            </div>
          </div>

          <div class="huzur-audio-controls">
            <button class="huzur-ctrl-btn" data-action="huzur-prev-surah" type="button" title="Önceki sure">⏮</button>
            <button class="huzur-play-btn" data-action="huzur-toggle-play" data-id="${activeSurah.id}" type="button">
              ${audio.isLoading ? '⏳ Yükleniyor...' : playingThis ? '⏸ Duraklat' : '▶ Tilaveti Dinle'}
            </button>
            <button class="huzur-ctrl-btn" data-action="huzur-next-surah" type="button" title="Sonraki sure">⏭</button>
          </div>

          ${audio.error ? `<div class="huzur-audio-err">${escapeHTML(audio.error)}</div>` : ''}
          <div class="huzur-bg-note">🔒 Ekran kapalıyken veya kilit ekranından ses kontrolü (MediaSession) desteklenir.</div>
        </div>
      </section>

      ${natureAndReadCard}

      <section class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">📖 ${escapeHTML(activeSurah.name)} — Arapça &amp; Türkçe Meal</h3>
            <p class="card-subtitle">Türkiye Diyanet Vakfı Meali • 100% ücretsiz çevrimdışı okuma</p>
          </div>
        </div>
        <div class="huzur-verses-list">${versesHtml}</div>
      </section>
    `;
  }

  if (huzurSubTab === 'dua') {
    const personalDuas = huzur.duaNotes || [];
    const sortedCommunity = [...COMMUNITY_DUAS].sort((a, b) => (a.mood === mood.id ? -1 : b.mood === mood.id ? 1 : 0));

    const personalHtml = personalDuas.length
      ? personalDuas
          .map((d) => {
            const dm = getMoodById(d.mood);
            const answered = d.status === 'answered';
            return `
              <div class="huzur-dua-card ${answered ? 'answered' : ''}">
                <div class="huzur-dua-meta">
                  <span class="badge badge-green">${dm.icon} ${escapeHTML(dm.shortLabel)}</span>
                  <span class="badge ${answered ? 'badge-gold' : 'badge-muted'}">${answered ? '✨ Elhamdülillah Kabul' : '🤲 Duada'}</span>
                </div>
                <p class="huzur-dua-body">${escapeHTML(d.text)}</p>
                <div class="huzur-dua-actions">
                  <button class="btn btn-soft btn-sm" data-action="amin-personal-dua" data-id="${d.id}" type="button">🤲 Âmin (${formatNumber(d.aminCount || 1)})</button>
                  <button class="btn btn-subtle btn-sm" data-action="toggle-dua-answered" data-id="${d.id}" type="button">${answered ? 'Tekrar Niyet Et' : '✓ Şükür / Kabul'}</button>
                  <button class="btn btn-danger-soft btn-sm" data-action="delete-personal-dua" data-id="${d.id}" type="button">🗑</button>
                </div>
              </div>
            `;
          })
          .join('')
      : `<p class="card-subtitle">Henüz kişisel dua notun yok. Yukarıdan niyetini yazarak ilk duanı ekleyebilirsin.</p>`;

    const communityHtml = sortedCommunity
      .map((d) => {
        const dm = getMoodById(d.mood);
        const isAmined = aminedSet.has(d.id);
        const count = d.baseAmin + (isAmined ? 1 : 0);
        return `
          <div class="huzur-dua-card">
            <div class="huzur-dua-meta">
              <span class="badge ${d.mood === mood.id ? 'badge-gold' : 'badge-green'}">${dm.icon} ${escapeHTML(dm.shortLabel)}</span>
              <span class="huzur-dua-author">${escapeHTML(d.author)}</span>
            </div>
            <p class="huzur-dua-body">${escapeHTML(d.text)}</p>
            <div class="huzur-dua-actions">
              <button class="btn btn-sm ${isAmined ? 'btn-primary' : 'btn-soft'}" data-action="toggle-community-amin" data-id="${d.id}" type="button">
                ${isAmined ? '✓ Âmin Dedin' : '🤲 Âmin De'} (${formatNumber(count)})
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    return `
      ${innerTabs}
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">✍️ Kişisel Dua Defterim</h2>
            <p class="card-subtitle">Kalbinden geçen duaları kaydet, takip et ve şükret</p>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="huzur-dua-input">Duan veya Niyetin</label>
          <textarea id="huzur-dua-input" class="form-input" rows="3" maxlength="400" placeholder="Allah’ım bana ve sevdiklerime..."></textarea>
        </div>
        <div class="huzur-dua-form-row">
          <select id="huzur-dua-mood" class="form-input" aria-label="Dua ruh hali">
            ${HUZUR_MOODS.map((m) => `<option value="${m.id}" ${m.id === mood.id ? 'selected' : ''}>${m.icon} ${escapeHTML(m.label)}</option>`).join('')}
          </select>
          <button class="btn btn-primary" data-action="add-personal-dua" type="button">+ Dua Kaydet</button>
        </div>
        <div class="list-stack" style="margin-top:12px;">
          ${personalHtml}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🕌 Huzur Duahanesi (Ortak Dualar)</h2>
            <p class="card-subtitle">Ruh haline göre sıralanan dualara tek dokunuşla Âmin diyerek katıl</p>
          </div>
        </div>
        <div class="list-stack">
          ${communityHtml}
        </div>
      </section>
    `;
  }

  if (huzurSubTab === 'kissalar') {
    const sortedStories = [...HUZUR_STORIES].sort((a, b) => (a.mood === mood.id ? -1 : b.mood === mood.id ? 1 : 0));
    const storiesHtml = sortedStories
      .map((st) => {
        const sm = getMoodById(st.mood);
        const saved = bookmarkSet.has(`story:${st.id}`);
        return `
          <div class="huzur-story-card ${st.mood === mood.id ? 'highlighted' : ''}">
            <div class="huzur-story-head">
              <div style="min-width:0;">
                <div class="huzur-story-badges">
                  <span class="badge ${st.mood === mood.id ? 'badge-gold' : 'badge-green'}">${sm.icon} ${escapeHTML(sm.shortLabel)}</span>
                  <span class="badge badge-muted">${escapeHTML(st.source)}</span>
                </div>
                <h3 class="huzur-story-title">${st.icon} ${escapeHTML(st.title)}</h3>
              </div>
              <button
                class="btn btn-sm ${saved ? 'btn-primary' : 'btn-subtle'}"
                data-action="toggle-huzur-bookmark"
                data-bm-id="story:${st.id}"
                data-bm-kind="kissa"
                data-bm-title="${escapeHTML(st.title)}"
                data-bm-sub="${escapeHTML(st.lesson)}"
                data-bm-mood="${st.mood}"
                type="button"
              >${saved ? '★' : '☆'}</button>
            </div>
            <p class="huzur-story-summary">${escapeHTML(st.summary)}</p>
            <div class="huzur-story-lesson">💡 <strong>Ders:</strong> ${escapeHTML(st.lesson)}</div>
          </div>
        `;
      })
      .join('');

    const bookmarksHtml = bookmarks.length
      ? bookmarks
          .map((bm) => {
            const bmMood = getMoodById(bm.mood);
            return `
              <div class="list-item">
                <div class="list-item-main">
                  <div class="list-item-title">
                    <span>★ ${escapeHTML(bm.title)}</span>
                    <span class="badge badge-green">${bmMood.icon} ${escapeHTML(bmMood.shortLabel)}</span>
                  </div>
                  <div class="list-item-sub">${escapeHTML(bm.sub)}</div>
                </div>
                <button class="btn btn-danger-soft btn-sm" data-action="toggle-huzur-bookmark" data-bm-id="${escapeHTML(bm.id)}" type="button">Kaldır</button>
              </div>
            `;
          })
          .join('')
      : `<p class="card-subtitle">Beğendiğin ayet, sure veya kıssalardaki ☆ Yer İmi butonuna basarak burada toplayabilirsin.</p>`;

    return `
      ${innerTabs}
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">📜 Kıssalar, Peygamber Hikâyeleri &amp; Hadisler</h2>
            <p class="card-subtitle">${mood.icon} ${escapeHTML(mood.shortLabel)} hissine uygun içerikler üstte gösterilir</p>
          </div>
        </div>
        <div class="list-stack">${storiesHtml}</div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">⭐ Kaydettiğim Yer İmleri (${bookmarks.length})</h2>
            <p class="card-subtitle">İstediğin zaman geri dönüp okuyacağın manevi notlar</p>
          </div>
        </div>
        <div class="list-stack">${bookmarksHtml}</div>
      </section>
    `;
  }

  // Varsayılan Alt Sekme: ✨ His & Bugünün Akışı ('kesfet')
  const moodPills = HUZUR_MOODS.map(
    (m) => `
      <button class="ruh-mood-pill ${m.id === mood.id ? 'active' : ''}" data-action="set-huzur-mood" data-id="${m.id}" type="button">
        <span>${m.icon}</span>
        <span>${escapeHTML(m.label)}</span>
      </button>`
  ).join('');

  const recSurah = HUZUR_SURAHS.find((s) => s.id === mood.recommendedSurahId) || HUZUR_SURAHS[0];
  const recZikir = allZikirs.find((z) => z.id === mood.recommendedZikirId) || allZikirs[0];
  const moodVersesHtml = mood.verses
    .map((v) => {
      const saved = bookmarkSet.has(`verse:${v.id}`);
      return `
        <div class="huzur-mood-verse huzur-font-${fontSize}">
          <div class="huzur-verse-head">
            <span class="badge badge-gold">${escapeHTML(v.ref)}</span>
            <button
              class="ruh-bookmark-btn ${saved ? 'saved' : ''}"
              data-action="toggle-huzur-bookmark"
              data-bm-id="verse:${escapeHTML(v.id)}"
              data-bm-kind="ayet"
              data-bm-title="${escapeHTML(v.ref)}"
              data-bm-sub="${escapeHTML(v.tr)}"
              data-bm-mood="${mood.id}"
              type="button"
            >${saved ? '★ Kayıtlı' : '☆ Yer İmi'}</button>
          </div>
          <div class="ruh-arabic">${escapeHTML(v.ar)}</div>
          ${showTranslit ? `<div class="huzur-verse-read light">${escapeHTML(v.trRead)}</div>` : ''}
          <p class="ruh-tr">“${escapeHTML(v.tr)}”</p>
          <div class="huzur-verse-note">🕊️ ${escapeHTML(v.note)}</div>
        </div>
      `;
    })
    .join('');

  return `
    ${innerTabs}

    <section class="card">
      <div class="card-header" style="margin-bottom:8px;">
        <div>
          <h2 class="card-title">🌿 Hisse Göre Keşif</h2>
          <p class="card-subtitle">Şu an nasıl hissediyorsun? Sana uygun ayet ve adımı seç</p>
        </div>
      </div>
      <div class="ruh-mood-strip">${moodPills}</div>
    </section>

    <section class="huzur-mood-hero" style="background:${mood.gradient};">
      <div class="huzur-hero-head">
        <div>
          <span class="badge badge-gold">${mood.icon} ${escapeHTML(mood.label)}</span>
          <h2 class="huzur-hero-title">${escapeHTML(mood.title)}</h2>
          <p class="huzur-hero-sub">${escapeHTML(mood.subtitle)}</p>
        </div>
      </div>

      <div class="huzur-mood-verses">${moodVersesHtml}</div>

      <div class="ruh-mini-dua" style="margin-top:10px;">
        <div style="font-weight:800;color:#F4CC6E;margin-bottom:4px;">🤲 ${escapeHTML(mood.dua.title)}</div>
        <div style="font-size:1.05rem;line-height:1.5;margin-bottom:4px;color:#FFF;">${escapeHTML(mood.dua.ar)}</div>
        <div>${escapeHTML(mood.dua.tr)}</div>
      </div>

      <div class="ruh-step-tip" style="margin-top:10px;">
        <span>💡 <strong>Manevi Adım:</strong> ${escapeHTML(mood.dailyStep)}</span>
      </div>

      <div class="ruh-stage-actions" style="margin-top:12px;">
        <button class="ruh-action-btn primary" data-action="set-huzur-subtab" data-subtab="kuran" data-surah="${recSurah.id}" type="button">
          🎧 ${escapeHTML(recSurah.name)} Dinle
        </button>
        <button class="ruh-action-btn" data-action="open-mood-zikir" data-id="${recZikir ? recZikir.id : 'tesbihat'}" type="button">
          📿 ${escapeHTML(recZikir ? recZikir.title : 'Zikirmatik')}
        </button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">🌱 Bugünün 3 Manevi Adımı</h2>
          <p class="card-subtitle">Günde birkaç dakikalık düzenli ruhsal ritim • <strong>${stepDoneCount}/3</strong> tamamlandı</p>
        </div>
        <span class="badge ${stepDoneCount === 3 ? 'badge-gold' : 'badge-green'}">${stepDoneCount === 3 ? '✨ Tamamlandı' : `${stepDoneCount}/3`}</span>
      </div>

      <div class="huzur-flow-list">
        <button class="huzur-flow-item ${stepsToday.ayet ? 'done' : ''}" data-action="toggle-huzur-step" data-step="ayet" type="button">
          <span class="huzur-flow-check">${stepsToday.ayet ? '✓' : '1'}</span>
          <div class="huzur-flow-body">
            <div class="huzur-flow-title">Günün Ayeti (${escapeHTML(dailyFlow.verse.ref)})</div>
            <div class="huzur-flow-desc">“${escapeHTML(dailyFlow.verse.tr)}”</div>
          </div>
        </button>

        <button class="huzur-flow-item ${stepsToday.dua ? 'done' : ''}" data-action="toggle-huzur-step" data-step="dua" type="button">
          <span class="huzur-flow-check">${stepsToday.dua ? '✓' : '2'}</span>
          <div class="huzur-flow-body">
            <div class="huzur-flow-title">Günün Duası (${escapeHTML(dailyFlow.dua.title)})</div>
            <div class="huzur-flow-desc">${escapeHTML(dailyFlow.dua.tr)}</div>
          </div>
        </button>

        <button class="huzur-flow-item ${stepsToday.kissa ? 'done' : ''}" data-action="toggle-huzur-step" data-step="kissa" type="button">
          <span class="huzur-flow-check">${stepsToday.kissa ? '✓' : '3'}</span>
          <div class="huzur-flow-body">
            <div class="huzur-flow-title">Günün Kıssası: ${escapeHTML(dailyFlow.story.title)}</div>
            <div class="huzur-flow-desc">${escapeHTML(dailyFlow.story.lesson)}</div>
          </div>
        </button>
      </div>
    </section>
  `;
}

// 5. DİĞER EKRANI (İstatistik | Mübarek Günler | Duvar Kağıdı | Ayarlar)
export function renderMore(state, summary, { moreSubTab, authState, widgetState, weeklyReport }) {
  const subTabs = `
    <div class="segmented">
      <button class="seg-btn ${moreSubTab === 'stats' ? 'active' : ''}" data-action="set-more-subtab" data-subtab="stats" type="button">İstatistik</button>
      <button class="seg-btn ${moreSubTab === 'holy' ? 'active' : ''}" data-action="set-more-subtab" data-subtab="holy" type="button">Mübarek</button>
      <button class="seg-btn ${moreSubTab === 'widgets' ? 'active' : ''}" data-action="set-more-subtab" data-subtab="widgets" type="button">Duvar Kağıdı</button>
      <button class="seg-btn ${moreSubTab === 'settings' ? 'active' : ''}" data-action="set-more-subtab" data-subtab="settings" type="button">Ayarlar</button>
    </div>
  `;

  if (moreSubTab === 'holy') {
    const todayHijri = getHijriDate(new Date());
    const upcoming = getUpcomingHolyDays(new Date());
    const items = upcoming
      .map((h) => {
        const iso = formatDateISO(h.gregorianDate);
        const badgeTxt = h.daysLeft === 0 ? 'Bugün!' : `${h.daysLeft} gün kaldı`;
        return `
          <div class="list-item">
            <div class="list-item-main">
              <div class="list-item-title">
                <span>🕌 ${escapeHTML(h.name)}</span>
                <span class="badge ${h.daysLeft <= 7 ? 'badge-gold' : 'badge-green'}">${badgeTxt}</span>
              </div>
              <div class="list-item-sub">${formatDateTR(iso)} • ${escapeHTML(h.hijriStr)}</div>
              <div class="list-item-sub">${escapeHTML(h.desc)}</div>
            </div>
          </div>
        `;
      })
      .join('');

    return `
      ${subTabs}
      <section class="hero-card" style="padding:18px;">
        <div class="hero-badge">🌙 Hicri Takvim</div>
        <div class="hero-metric" style="font-size:1.5rem;">${escapeHTML(todayHijri.formatted)}</div>
        <div class="hero-sub">Pazartesi &amp; Perşembe günleri ile her Hicri ayın 13, 14 ve 15. günleri (Eyyam-ı Biyd) oruç tutmak sünnettir.</div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Yaklaşan Mübarek Gün ve Geceler</h2>
            <p class="card-subtitle">Hicri takvime göre otomatik hesaplanır (rü’yet farkıyla ±1 gün değişebilir)</p>
          </div>
        </div>
        <div class="list-stack">
          ${items}
        </div>
      </section>
    `;
  }

  if (moreSubTab === 'widgets') {
    return `${subTabs}${renderWidgetStudio(state, summary, widgetState)}`;
  }

  if (moreSubTab === 'settings') {
    return `${subTabs}${renderSettings(state, authState)}`;
  }

  return `${subTabs}${renderStats(state, summary, weeklyReport)}`;
}

// İSTATİSTİK İÇERİĞİ
export function renderStats(state, summary, weeklyReport = null) {
  const activePrayers = getActivePrayers(state.settings.includeVitir);
  const eta = estimateFinishDate(summary.totalPrayerDebt, state.settings.dailyKazaGoal);
  const streak = computeStreak(state.logs, state.prayers.daily);
  const maxDebt = Math.max(1, ...activePrayers.map((p) => state.prayers.debt[p.key] || 0));

  const weeklyCardHtml = weeklyReport
    ? (() => {
        const trendIcon = weeklyReport.trendPct > 0 ? '▲' : weeklyReport.trendPct < 0 ? '▼' : '•';
        const trendText =
          weeklyReport.trendPct > 0
            ? `+${weeklyReport.trendPct}% geçen haftaya göre`
            : weeklyReport.trendPct < 0
            ? `${weeklyReport.trendPct}% geçen haftaya göre`
            : `${weeklyReport.activeDays7d}/7 aktif gün`;
        const trendCls =
          weeklyReport.trendPct > 0 ? 'up' : weeklyReport.trendPct < 0 ? 'down' : 'flat';

        const cols = (weeklyReport.days || [])
          .map((d) => {
            const hPct = d.done > 0 ? Math.max(12, d.pct) : 5;
            const badges = `${d.teheccutDone ? '🌙' : ''}${d.kuslukDone ? '☀️' : ''}${d.fastDone ? '✨' : ''}`;
            const isFull = d.done >= d.total && d.total > 0;
            return `
              <div class="weekly-bar-col ${d.isToday ? 'today' : ''} ${isFull ? 'full' : ''}" title="${d.date}: ${d.done}/${d.total} vakit">
                <span class="weekly-bar-badges">${badges || '·'}</span>
                <span class="weekly-bar-frac">${d.done}/${d.total}</span>
                <div class="weekly-bar-track">
                  <div class="weekly-bar-fill ${isFull ? 'full' : ''}" style="height:${hPct}%;opacity:${d.done > 0 ? '1' : '0.26'};"></div>
                </div>
                <span class="weekly-bar-lbl">${d.shortLabel}</span>
              </div>
            `;
          })
          .join('');

        return `
          <section class="card weekly-pro-card">
            <div class="weekly-hero-banner">
              <div class="weekly-hero-top">
                <div style="min-width:0;">
                  <div class="weekly-hero-kicker">📊 HAFTALIK İBADET KARNESİ</div>
                  <div class="weekly-hero-grade">${weeklyReport.gradeEmoji} ${escapeHTML(weeklyReport.gradeLabel)}</div>
                  <div class="weekly-hero-sub">Son 7 gün namaz istikrarı: <strong>%${weeklyReport.prayerPct}</strong> (${weeklyReport.totalPrayersDone}/${weeklyReport.totalPrayersPossible} vakit)</div>
                </div>
                <div class="weekly-score-badge">
                  <div class="weekly-score-num">${weeklyReport.weeklyScore}</div>
                  <div class="weekly-score-lbl">PUAN</div>
                </div>
              </div>

              <div class="weekly-hero-pills">
                <span class="weekly-trend-pill ${trendCls}">${trendIcon} ${escapeHTML(trendText)}</span>
                <span class="weekly-trend-pill flat">🏆 ${weeklyReport.perfectDays7d} Tam Gün</span>
                ${weeklyReport.bestDay ? `<span class="weekly-trend-pill flat">⭐ En İyi: ${weeklyReport.bestDay.shortLabel} (%${weeklyReport.bestDay.pct})</span>` : ''}
              </div>

              <div class="weekly-encourage-box">${escapeHTML(weeklyReport.encouragementMsg)}</div>
            </div>

            <div class="weekly-chart">${cols}</div>
            <div style="font-size:0.68rem;color:var(--text-muted);text-align:center;margin-bottom:12px;">
              🌙 Teheccüt &nbsp;•&nbsp; ☀️ Kuşluk &nbsp;•&nbsp; ✨ Oruç &nbsp;•&nbsp; Bugün altın çerçeveyle işaretli
            </div>

            <div class="weekly-metrics-grid">
              <div class="weekly-metric-box">
                <div class="weekly-metric-top">🕌 Vakit Namazı</div>
                <div class="weekly-metric-val">${weeklyReport.totalPrayersDone}/${weeklyReport.totalPrayersPossible}</div>
                <div class="weekly-metric-sub">${weeklyReport.mosque7d > 0 ? `${weeklyReport.mosque7d} cemaatle` : `%${weeklyReport.prayerPct} istikrar`}</div>
              </div>
              <div class="weekly-metric-box">
                <div class="weekly-metric-top">✅ Kılınan Kaza</div>
                <div class="weekly-metric-val">${formatNumber(weeklyReport.kazaPrayed7d)} vakit</div>
                <div class="weekly-metric-sub">Son 7 günde</div>
              </div>
              <div class="weekly-metric-box">
                <div class="weekly-metric-top">🌌 Teheccüt</div>
                <div class="weekly-metric-val">${weeklyReport.teheccutNights7d} gece</div>
                <div class="weekly-metric-sub">${weeklyReport.teheccutRakats7d} rekât seher</div>
              </div>
              <div class="weekly-metric-box">
                <div class="weekly-metric-top">☀️ Kuşluk (Duhâ)</div>
                <div class="weekly-metric-val">${weeklyReport.kuslukDays7d} gün</div>
                <div class="weekly-metric-sub">${weeklyReport.kuslukRakats7d} rekât duhâ</div>
              </div>
              <div class="weekly-metric-box">
                <div class="weekly-metric-top">📿 Çekilen Zikir</div>
                <div class="weekly-metric-val">${formatNumber(weeklyReport.zikir7d)}</div>
                <div class="weekly-metric-sub">7 günlük toplam</div>
              </div>
              <div class="weekly-metric-box">
                <div class="weekly-metric-top">🌙 Tutulan Oruç</div>
                <div class="weekly-metric-val">${weeklyReport.fasts7d} gün</div>
                <div class="weekly-metric-sub">${weeklyReport.activeDays7d}/7 aktif gün</div>
              </div>
            </div>

            <div class="weekly-tip-box">
              💡 ${escapeHTML(weeklyReport.smartTip)}
            </div>

            <button class="btn btn-primary btn-block" data-action="share-weekly-report" type="button">
              📤 Haftalık Karneyi Paylaş / İndir (PNG)
            </button>
          </section>
        `;
      })()
    : '';

  const bars = activePrayers
    .map((p) => {
      const debt = state.prayers.debt[p.key] || 0;
      const done = state.prayers.completedKaza[p.key] || 0;
      const pct = Math.round((debt / maxDebt) * 100);
      return `
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:4px;">
            <span><strong>${p.icon} ${p.label}</strong></span>
            <span style="color:var(--text-secondary);">Borç: <strong>${formatNumber(debt)}</strong> • Kılınan: ${formatNumber(done)}</span>
          </div>
          <div class="progress-bar-track">
            <div class="progress-bar-fill" style="width:${debt > 0 ? Math.max(4, pct) : 0}%;background:${p.color};"></div>
          </div>
        </div>
      `;
    })
    .join('');

  const logsHtml =
    state.logs.length === 0
      ? `<div class="empty-state">Henüz işlem geçmişi oluşmadı.</div>`
      : state.logs
          .slice(0, 30)
          .map((l) => {
            const badgeCls = l.delta < 0 ? 'badge-green' : l.delta > 0 ? 'badge-red' : 'badge-gold';
            const badgeTxt = l.delta < 0 ? `${l.delta}` : l.delta > 0 ? `+${l.delta}` : 'Kayıt';
            return `
              <div class="list-item">
                <div class="list-item-main">
                  <div class="list-item-title">
                    <span>${l.category === 'namaz' ? '🕌' : '🌙'} ${escapeHTML(l.action)}</span>
                    <span class="badge ${badgeCls}">${badgeTxt}</span>
                  </div>
                  <div class="list-item-sub">${escapeHTML(l.detail)} • ${formatDateTimeTR(l.timestamp)}</div>
                </div>
              </div>
            `;
          })
          .join('');

  return `
    ${weeklyCardHtml}
    <div class="mini-grid">
      <div class="mini-card">
        <div class="mini-card-label">Aktif Seri</div>
        <div class="mini-card-value">🔥 ${streak} gün</div>
        <div class="mini-card-sub">Düzenli takip</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Günlük Vakit Kaydı</div>
        <div class="mini-card-value">${formatNumber(summary.totalDailyPrayersDone)}</div>
        <div class="mini-card-sub">Vaktinde kılınan</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Kılınan Kaza Namazı</div>
        <div class="mini-card-value" style="color:var(--primary);">${formatNumber(summary.totalPrayerKazaDone)}</div>
        <div class="mini-card-sub">Tamamlanma: %${summary.prayerProgressPct}</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Tutulan Oruçlar</div>
        <div class="mini-card-value" style="color:var(--gold);">${formatNumber(summary.totalFastsLogged)}</div>
        <div class="mini-card-sub">Kaza: ${summary.totalFastKazaDone} gün</div>
      </div>
    </div>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Tahmini Tamamlanma</h2>
          <p class="card-subtitle">Günlük hedef: ${state.settings.dailyKazaGoal} vakit kaza</p>
        </div>
      </div>
      <div class="calc-preview">
        <div class="calc-preview-big">${eta.finished ? '🎉 Tebrikler!' : escapeHTML(eta.dateStr)}</div>
        <div class="calc-preview-sub">${escapeHTML(eta.text)}</div>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Vakitlere Göre Borç Dağılımı</h2>
          <p class="card-subtitle">Kalan kaza vakitlerinin karşılaştırması</p>
        </div>
      </div>
      ${bars}
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Son İşlemler</h2>
          <p class="card-subtitle">Son 30 hareket kaydı</p>
        </div>
      </div>
      <div class="list-stack">
        ${logsHtml}
      </div>
    </section>
  `;
}

// AYARLAR İÇERİĞİ
export function renderSettings(state, authState) {
  const s = state.settings;
  const user = authState?.user || null;
  const cityOptions = TURKEY_CITIES.map(
    (c) => `<option value="${escapeHTML(c.name)}" ${c.name === s.city ? 'selected' : ''}>${escapeHTML(c.name)}</option>`
  ).join('');

  const accountSection = user
    ? `
    <section class="card">
      <div class="profile-hero" style="margin-bottom:12px;">
        <div class="profile-avatar-lg">
          ${user.photoURL ? `<img src="${escapeHTML(user.photoURL)}" alt="" />` : escapeHTML(authState.getInitials())}
        </div>
        <div style="min-width:0;flex:1;">
          <div style="font-weight:800;font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(user.name)}</div>
          <div style="font-size:0.76rem;opacity:0.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(user.email)}</div>
          <div style="margin-top:5px;">
            <span class="badge ${
              !user.isCloud
                ? 'badge-gold'
                : authState.syncStatus === 'error'
                ? 'badge-gold'
                : 'badge-green'
            }">
              ${
                !user.isCloud
                  ? '💾 Yalnızca Bu Cihazda Kayıtlı'
                  : authState.syncStatus === 'error'
                  ? `⚠️ Bulut Hatası (${escapeHTML(authState.cloudErrorCode || 'senkronizasyon')})`
                  : authState.syncStatus === 'syncing'
                  ? '⏳ Buluta Kaydediliyor...'
                  : '☁️ Bulut Senkronize'
              }
            </span>
          </div>
          ${
            user.isCloud && authState.syncStatus === 'error'
              ? `<div style="font-size:0.72rem;color:#fca5a5;margin-top:4px;">Buluta yazılamadı; verileriniz bu cihazda tutuluyor. Firebase Firestore kurallarını kontrol edin.</div>`
              : ''
          }
        </div>
      </div>
      <div class="btn-row">
        ${
          user.isCloud
            ? `<button class="btn btn-primary btn-sm" data-action="sync-cloud-now" type="button">☁️ Şimdi Senkronize Et</button>`
            : `<button class="btn btn-soft btn-sm" data-action="open-firebase-setup" type="button">☁️ Google Bulutu Bağla</button>`
        }
        <button class="btn btn-danger-soft btn-sm" data-action="auth-logout" type="button">Çıkış Yap</button>
      </div>
    </section>`
    : `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Hesap &amp; Bulut Yedekleme</h2>
          <p class="card-subtitle">Verilerinizi kaybetmemek için Google veya e-posta ile giriş yapın</p>
        </div>
      </div>
      <div class="btn-row">
        <button class="btn btn-primary" data-action="open-auth-modal" data-mode="login" type="button">👤 Giriş Yap / Hesap Oluştur</button>
      </div>
    </section>`;

  return `
    ${accountSection}
    <section class="card">
      <div class="card-header">
        <h2 class="card-title">İbadet Tercihleri</h2>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Namaz Vakitleri Şehri</strong>
          <span>81 il için çevrimdışı ezan vakitleri</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button class="icon-btn" data-action="detect-city" title="Konumumu Otomatik Bul" aria-label="Konumumu Bul" type="button">🎯</button>
          <select class="form-select" style="width:128px;" data-setting="city">
            ${cityOptions}
          </select>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Vitir Namazını Dahil Et</strong>
          <span>Hanefi mezhebine göre vacip olan vitir namazı kazasını takip et</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-setting="includeVitir" ${s.includeVitir ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Günlük Kaza Hedefi (Vakit)</strong>
          <span>Tahmini bitiş tarihini hesaplamak için kullanılır (6 = 1 tam gün)</span>
        </div>
        <input class="form-input" type="number" min="1" max="60" style="width:76px;text-align:center;" data-setting="dailyKazaGoal" value="${s.dailyKazaGoal}" />
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Dokunmatik Titreşim</strong>
          <span>Sayaçlara ve zikirmatiğe basıldığında haptik geri bildirim</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-setting="haptics" ${s.haptics ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Namaz Vakti Bildirimleri</h2>
          <p class="card-subtitle">Vakit yaklaştığında gönül okşayan, motive edici hatırlatmalar gönderir</p>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Hatırlatıcıları Aktif Et</strong>
          <span>${'Notification' in window && Notification.permission === 'granted' && s.remindersEnabled ? '🔔 Bildirim izni aktif' : 'Açmak için dokunun ve tarayıcı iznini onaylayın'}</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-setting="remindersEnabled" ${s.remindersEnabled && (!('Notification' in window) || Notification.permission === 'granted') ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Vakit Öncesi Uyarı Süresi</strong>
          <span>Vakit girmeden kaç dakika önce hatırlatma gelsin?</span>
        </div>
        <select class="form-select" style="width:115px;" data-setting="reminderMinutes">
          <option value="10" ${Number(s.reminderMinutes) === 10 ? 'selected' : ''}>10 dk önce</option>
          <option value="15" ${Number(s.reminderMinutes) === 15 ? 'selected' : ''}>15 dk önce</option>
          <option value="30" ${Number(s.reminderMinutes) === 30 ? 'selected' : ''}>30 dk önce</option>
          <option value="45" ${Number(s.reminderMinutes) === 45 ? 'selected' : ''}>45 dk önce</option>
        </select>
      </div>

      <div class="btn-row" style="margin-top:12px;">
        <button class="btn btn-primary btn-sm" data-action="enable-reminders" type="button">🔔 Bildirim İzni Ver</button>
        <button class="btn btn-soft btn-sm" data-action="test-sweet-reminder" type="button">✨ Örnek Uyarı Gönder</button>
      </div>

      <div class="setting-row" style="margin-top:12px;">
        <div class="setting-info">
          <strong>🔔 Vakit Girince Yumuşak Uyarı Sesi</strong>
          <span>Uygulama açıkken vakit girdiğinde kısa bir huzur çanı çalar</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-setting="prayerSoundAlert" ${s.prayerSoundAlert ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting-row" style="margin-top:12px;">
        <div class="setting-info">
          <strong>🌌 Teheccüt Uyanış &amp; Teşvik Bildirimleri</strong>
          <span>Akşam niyet, seher uyanış ve imsak öncesi hatırlatmaları aç/kapat</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-setting="teheccutEnabled" ${s.teheccutEnabled ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>
      <div class="btn-row" style="margin-top:8px;">
        <button class="btn btn-soft btn-sm" data-action="open-teheccut" type="button">🌙 Teheccüt Asistanını Aç</button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Kilit Ekranı &amp; Araç Takımı</h2>
          <p class="card-subtitle">Kilit ekranı duvar kağıdı oluştur ve sabit vakit çubuğunu yönet</p>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Kilit Ekranı Sabit Vakit Çubuğu</strong>
          <span>Bildirim panelinde sonraki namaz vaktini ve kalan süreyi gösterir</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-setting="lockScreenBar" ${s.lockScreenBar ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>

      <div class="btn-row" style="margin-top:10px;">
        <button class="btn btn-primary btn-sm" data-action="open-widget-studio" type="button">📱 Kilit Ekranı Duvar Kağıdı Oluştur</button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">Görünüm Teması</h2>
      </div>
      <div class="segmented">
        <button class="seg-btn ${s.theme === 'system' ? 'active' : ''}" data-action="set-theme" data-theme-val="system" type="button">Sistem</button>
        <button class="seg-btn ${s.theme === 'light' ? 'active' : ''}" data-action="set-theme" data-theme-val="light" type="button">Açık</button>
        <button class="seg-btn ${s.theme === 'dark' ? 'active' : ''}" data-action="set-theme" data-theme-val="dark" type="button">Koyu</button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Telefona Kurulum (Android &amp; iOS)</h2>
          <p class="card-subtitle">Ana ekrana ekleyerek internetsiz mobil uygulama olarak kullanın</p>
        </div>
      </div>
      <button class="btn btn-soft btn-block" data-action="open-install-guide" type="button">
        📱 Android &amp; iOS Kurulum Rehberi
      </button>
      <button class="btn btn-subtle btn-block" data-action="open-onboarding" style="margin-top:8px;" type="button">
        ✨ Hızlı Kullanım Rehberi
      </button>
      <a class="btn btn-subtle btn-block" href="./privacy.html" target="_blank" rel="noopener" style="margin-top:8px;text-decoration:none;">
        🔒 Gizlilik Politikası
      </a>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Veri Yedekleme &amp; Aktarım</h2>
          <p class="card-subtitle">Tüm verileriniz yalnızca cihazınızda güvenle saklanır</p>
        </div>
      </div>
      <div class="btn-row" style="margin-bottom:10px;">
        <button class="btn btn-primary" data-action="export-json" type="button">⬇ Yedeği İndir</button>
        <button class="btn btn-subtle" data-action="import-json" type="button">⬆ Yedek Yükle</button>
      </div>
      <button class="btn btn-danger-soft btn-block" data-action="reset-all" type="button">
        Tüm Verileri Sıfırla
      </button>
    </section>
  `;
}

function renderSmallRingSVG(ratio, color, centerText, subLabel) {
  const clamped = Math.max(0.05, Math.min(1, ratio || 0));
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped);
  return `
    <div style="position:relative;width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;">
      <svg viewBox="0 0 44 44" style="width:44px;height:44px;transform:rotate(-90deg);">
        <circle cx="22" cy="22" r="${r}" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="3.8" />
        <circle cx="22" cy="22" r="${r}" fill="none" stroke="${color}" stroke-width="3.8"
          stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
      </svg>
      <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;">
        <span style="font-size:0.66rem;font-weight:800;color:#fff;">${escapeHTML(centerText)}</span>
        <span style="font-size:0.44rem;font-weight:700;color:rgba(255,255,255,0.74);margin-top:2px;">${escapeHTML(subLabel)}</span>
      </div>
    </div>
  `;
}

function buildLockStyleContext(state, summary, widgetState) {
  const w = widgetState || { customImageUrl: null, studioTab: 'widgets', selectedSlot: null, generating: false };
  const s = state.settings;
  const cfg = mergeWidgetConfig({
    ...(s.widgetConfig || {}),
    ...(w.themeId ? { themeId: w.themeId } : {})
  });
  const snap = buildWidgetSnapshot({ state, settings: s, summary, config: cfg });
  const theme = WALLPAPER_THEMES.find((t) => t.id === cfg.themeId) || WALLPAPER_THEMES[0];
  const clkStyle = CLOCK_STYLES.find((c) => c.id === cfg.clockStyle) || CLOCK_STYLES[0];
  const glassFill = `rgba(14, 28, 44, ${cfg.glassOpacity.toFixed(2)})`;
  const bgStyle = w.customImageUrl
    ? `background: linear-gradient(180deg, rgba(7,17,30,0.54) 0%, rgba(7,17,30,0.22) 72%), url('${escapeHTML(w.customImageUrl)}') center ${cfg.bgPosY}% / cover no-repeat;`
    : `background: linear-gradient(160deg, ${theme.c1}, ${theme.c2}, ${theme.c3});`;
  return { w, s, cfg, snap, theme, clkStyle, glassFill, bgStyle };
}

function buildLockDockMarkup({ snap, cfg, glassFill, interactive = true, selectedSlot = null }) {
  const colTemplate = cfg.slots
    .map((id) => (WIDGET_CATALOG.find((item) => item.id === id)?.size === 'wide' ? 'minmax(0, 2.15fr)' : 'minmax(0, 1fr)'))
    .join(' ');

  const slotHtmlList = cfg.slots
    .map((slotId, idx) => {
      const data = snap.getWidgetRenderData(slotId);
      const isSelected = interactive && selectedSlot === idx;
      const cls = [
        'lock-widget-box',
        idx === 0 ? 'primary' : '',
        data.kind === 'ring' ? 'lock-widget-ring' : '',
        isSelected ? 'selected-slot' : ''
      ]
        .filter(Boolean)
        .join(' ');

      const inner =
        data.kind === 'ring'
          ? renderSmallRingSVG(data.ratio, data.color, data.center, data.sub)
          : `
            <div class="lock-widget-loc" style="color:${data.accent || '#F5CE73'};">${escapeHTML(data.kicker)}</div>
            <div class="lock-widget-main ${data.smallMain ? 'small' : ''}">${escapeHTML(data.main)}</div>
            <div class="lock-widget-sub">${escapeHTML(data.sub)}</div>
          `;

      const attrs = interactive
        ? `data-widget-slot="${idx}" data-widget-id="${escapeHTML(slotId)}" data-action="select-widget-slot" data-slot="${idx}"`
        : 'style="cursor:default;"';

      return `
        <div class="${cls}" style="background:${glassFill};${interactive ? '' : 'cursor:default;'}" ${interactive ? attrs : ''}>
          ${interactive ? '<span class="lock-slot-badge">⋮⋮</span>' : ''}
          ${inner}
        </div>
      `;
    })
    .join('');

  const vakitCells = snap.info.times
    .map((pt) => {
      const isNext = pt.key === snap.info.next.key;
      return `
        <div class="lock-vakit-cell ${isNext ? 'active' : ''}">
          <div style="font-size:0.54rem;font-weight:700;color:${isNext ? '#F5CE73' : 'rgba(255,255,255,0.72)'};">${pt.label}</div>
          <div style="font-size:0.68rem;font-weight:800;color:${isNext ? '#FDE68A' : '#FFFFFF'};margin-top:2px;">${pt.timeStr}</div>
        </div>
      `;
    })
    .join('');

  const blockLabels = {
    widget_row: 'Araç Satırı',
    vakit_strip: '6 Vakit Şeridi',
    footer_bar: 'Hicri & Borç'
  };

  return cfg.blocksOrder
    .map((blockId) => {
      if (blockId === 'vakit_strip' && !cfg.showVakitStrip) return '';
      if (blockId === 'footer_bar' && !cfg.showFooter) return '';

      let body = '';
      if (blockId === 'widget_row') {
        body = `<div class="lock-widgets-row" style="grid-template-columns:${colTemplate};">${slotHtmlList}</div>`;
      } else if (blockId === 'vakit_strip') {
        body = `<div class="lock-vakit-strip" style="background:${glassFill};">${vakitCells}</div>`;
      } else if (blockId === 'footer_bar') {
        body = `<div class="lock-footer-pill" style="background:rgba(14,28,44,${(cfg.glassOpacity * 0.78).toFixed(2)});">${escapeHTML(snap.footerText)}</div>`;
      }

      if (!interactive) {
        return `<div class="lock-block-wrap">${body}</div>`;
      }

      return `
        <div class="lock-block-wrap" data-block-wrap="${blockId}">
          <div class="lock-block-bar">
            <span class="lock-drag-handle" data-block-handle="${blockId}" title="Yukarı/aşağı sürükle">⋮⋮ ${blockLabels[blockId]}</span>
            <span style="opacity:0.65;font-size:0.54rem;">sürükle</span>
          </div>
          ${body}
        </div>
      `;
    })
    .join('');
}

export function renderWidgetStudio(state, summary, widgetState) {
  const { w, s, cfg, snap, theme, clkStyle, glassFill, bgStyle } = buildLockStyleContext(state, summary, widgetState);
  const studioTab = w.studioTab || 'widgets';
  const backdropSvg = w.customImageUrl ? '' : renderLockBackdropSVG(theme);
  const blocksHtml = buildLockDockMarkup({
    snap,
    cfg,
    glassFill,
    interactive: true,
    selectedSlot: w.selectedSlot
  });

  const usedSet = new Set(cfg.slots);
  const paletteHtml = WIDGET_CATALOG.map((item) => {
    const isInUse = usedSet.has(item.id);
    const sizeLabel = item.size === 'wide' ? 'Geniş' : 'Kare';
    return `
      <div class="widget-palette-item ${isInUse ? 'in-use' : ''}" data-palette-widget="${item.id}" data-action="apply-palette-widget" data-widget-id="${item.id}">
        <span class="widget-palette-icon">${item.icon}</span>
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
            <strong style="font-size:0.78rem;">${escapeHTML(item.label)}</strong>
            <span class="badge ${item.size === 'wide' ? 'badge-gold' : 'badge-green'}" style="font-size:0.58rem;padding:1px 6px;">${sizeLabel}</span>
          </div>
          <div style="font-size:0.68rem;color:var(--text-muted);margin-top:2px;line-height:1.3;">${escapeHTML(item.desc)}</div>
        </div>
      </div>
    `;
  }).join('');

  const themeButtons = WALLPAPER_THEMES.map((t) => {
    const active = !w.customImageUrl && cfg.themeId === t.id;
    return `
      <button class="chip ${active ? 'active' : ''}" data-action="set-widget-theme" data-theme-id="${t.id}" type="button">
        <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:linear-gradient(135deg,${t.c1},${t.c3});border:1px solid rgba(255,255,255,0.45);margin-right:5px;"></span>
        ${escapeHTML(t.label)}
      </button>
    `;
  }).join('');

  const clockButtons = CLOCK_STYLES.map((c) => {
    const isAct = cfg.clockStyle === c.id;
    return `
      <button class="studio-choice-btn ${isAct ? 'active' : ''}" data-action="set-widget-clock" data-clock-id="${c.id}" type="button">
        <span class="studio-choice-main">
          <span class="studio-choice-preview" style="font-weight:${c.weight};color:${c.color};">05:42</span>
          <span class="studio-choice-label">${escapeHTML(c.label)}</span>
        </span>
        <span class="studio-choice-check">✓</span>
      </button>
    `;
  }).join('');

  const inlineIcons = { prayer: '🕌', teheccut: '🌙', hijri: '📅', none: '🚫' };
  const inlineButtons = INLINE_MODES.map((m) => {
    const isAct = cfg.inlineMode === m.id;
    return `
      <button class="studio-choice-btn ${isAct ? 'active' : ''}" data-action="set-widget-inline" data-inline-id="${m.id}" type="button">
        <span class="studio-choice-main">
          <span class="studio-choice-icon">${inlineIcons[m.id] || '✨'}</span>
          <span class="studio-choice-label">${escapeHTML(m.label)}</span>
        </span>
        <span class="studio-choice-check">✓</span>
      </button>
    `;
  }).join('');

  const dockPosZone = cfg.dockOffsetY > 95 ? 'bottom' : (cfg.dockOffsetY >= 35 ? 'mid' : 'top');
  const dockPosText = dockPosZone === 'bottom' ? 'Alt Bölge' : (dockPosZone === 'mid' ? 'Orta Bölge' : 'Saat Altı');

  const hintText =
    w.selectedSlot !== null && w.selectedSlot !== undefined
      ? `✨ ${w.selectedSlot + 1}. kutu seçili — değiştirmek için aşağıdan bir araca dokunun veya kilit ekranında başka kutunun üzerine sürükleyin.`
      : '👆 İpucu: Kilit ekranındaki araçları birbirinin üzerine sürükleyip yer değiştirin, blokları (⋮⋮) yukarı/aşağı taşıyın veya katalogdan sürükleyin.';

  let tabPanelHtml = '';
  if (studioTab === 'widgets') {
    tabPanelHtml = `
      <div style="font-size:0.74rem;color:var(--gold);background:var(--gold-soft);padding:8px 10px;border-radius:11px;margin-bottom:10px;line-height:1.38;font-weight:600;">
        ${hintText}
      </div>
      <div class="widget-palette-grid">
        ${paletteHtml}
      </div>
      <div class="setting-row" style="margin-top:12px;">
        <div class="setting-info">
          <strong>6 Vakit Şeridi</strong>
          <span>Günün tüm vakit saatlerini blok olarak ekle/kaldır</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-widget-cfg="showVakitStrip" ${cfg.showVakitStrip ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>
      <div class="setting-row">
        <div class="setting-info">
          <strong>Hicri Tarih &amp; Borç Çubuğu</strong>
          <span>Alt bilgi şeridini göster</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-widget-cfg="showFooter" ${cfg.showFooter ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>
    `;
  } else if (studioTab === 'theme') {
    tabPanelHtml = `
      <div style="font-size:0.78rem;font-weight:750;color:var(--text-muted);margin-bottom:8px;">Hazır Temalar</div>
      <div class="chip-row">${themeButtons}</div>

      <div class="btn-row" style="margin-top:12px;">
        <button class="btn btn-soft btn-sm" data-action="upload-widget-bg" type="button">🖼️ Kendi Fotoğrafını Seç</button>
        ${w.customImageUrl ? `<button class="btn btn-subtle btn-sm" data-action="clear-widget-bg" type="button">✕ Fotoğrafı Kaldır</button>` : ''}
      </div>

      ${
        w.customImageUrl
          ? `
        <div style="margin-top:12px;">
          <div style="display:flex;justify-content:space-between;font-size:0.76rem;font-weight:700;">
            <span>Fotoğraf Dikey Hizası</span>
            <span id="studio-bgpos-label">%${cfg.bgPosY}</span>
          </div>
          <div class="lock-slider-row">
            <span style="font-size:0.7rem;color:var(--text-muted);">Üst</span>
            <input type="range" min="0" max="100" value="${cfg.bgPosY}" data-widget-range="bgPosY" />
            <span style="font-size:0.7rem;color:var(--text-muted);">Alt</span>
          </div>
        </div>`
          : ''
      }

      <div style="margin-top:12px;">
        <div style="display:flex;justify-content:space-between;font-size:0.76rem;font-weight:700;">
          <span>Cam Kart Şeffaflığı</span>
          <span id="studio-glass-label">%${Math.round(cfg.glassOpacity * 100)}</span>
        </div>
        <div class="lock-slider-row">
          <span style="font-size:0.7rem;color:var(--text-muted);">Saydam</span>
          <input type="range" min="35" max="92" value="${Math.round(cfg.glassOpacity * 100)}" data-widget-range="glassOpacity" />
          <span style="font-size:0.7rem;color:var(--text-muted);">Koyu</span>
        </div>
      </div>
    `;
  } else {
    tabPanelHtml = `
      <div class="studio-section-card">
        <div class="studio-loc-bar">
          <div>
            <div class="studio-section-title">📍 Vakit Konumu</div>
            <div style="font-size:0.76rem;color:var(--text-secondary);margin-top:2px;font-weight:650;">${escapeHTML(snap.info.locationLabel)}</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-soft btn-sm" data-action="open-city-picker" type="button">Şehir Seç</button>
            <button class="btn btn-subtle btn-sm" data-action="detect-city" title="GPS ile konumu bul" type="button">🧭 GPS</button>
          </div>
        </div>
      </div>

      <div class="studio-section-card">
        <div class="studio-section-head">
          <span class="studio-section-title">Önizleme Saat Stili</span>
          <span class="studio-section-badge">${escapeHTML(clkStyle.label)}</span>
        </div>
        <div class="studio-option-grid">${clockButtons}</div>
        <div class="setting-row" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
          <div class="setting-info">
            <strong>Saati PNG Görseline Göm</strong>
            <span>iOS/Android kendi saatini gösterdiği için yalnızca saat dahil görsel istiyorsanız açın</span>
          </div>
          <label class="switch">
            <input type="checkbox" data-widget-cfg="embedClock" ${cfg.embedClock ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>
      </div>

      <div class="studio-section-card">
        <div class="studio-section-head">
          <span class="studio-section-title">Saat Üstü Bilgi Satırı</span>
        </div>
        <div class="studio-option-grid">${inlineButtons}</div>
      </div>

      <div class="studio-section-card">
        <div class="studio-section-head">
          <span class="studio-section-title">Araçların Ekrandaki Dikey Konumu</span>
          <span id="studio-dock-pos-label" class="studio-section-badge">${dockPosText}</span>
        </div>
        <div class="studio-pos-presets">
          <button class="chip ${dockPosZone === 'top' ? 'active' : ''}" data-action="set-widget-dock-pos" data-offset="-10" type="button">⬆️ Saat Altı</button>
          <button class="chip ${dockPosZone === 'mid' ? 'active' : ''}" data-action="set-widget-dock-pos" data-offset="65" type="button">⏺️ Orta</button>
          <button class="chip ${dockPosZone === 'bottom' ? 'active' : ''}" data-action="set-widget-dock-pos" data-offset="140" type="button">⬇️ Alt Bölge</button>
        </div>
        <div class="lock-slider-row">
          <span style="font-size:0.7rem;color:var(--text-muted);font-weight:650;">Üst</span>
          <input type="range" min="-20" max="160" value="${cfg.dockOffsetY}" data-widget-range="dockOffsetY" />
          <span style="font-size:0.7rem;color:var(--text-muted);font-weight:650;">Alt</span>
        </div>
      </div>

      <button class="btn btn-sm studio-reset-btn" data-action="reset-widget-config" type="button">↺ Varsayılan Düzene Sıfırla</button>
    `;
  }

  return `
    <section class="card" style="padding:14px;">
      <div class="card-header" style="margin-bottom:12px;">
        <div>
          <h2 class="card-title">Dinamik Kilit Ekranı Stüdyosu</h2>
          <p class="card-subtitle">Araçları sürükle-bırak ile yerleştir, değiştir ve duvar kağıdı olarak indir</p>
        </div>
      </div>

      <div class="lock-studio-stage">
        <div id="lock-phone-shell" class="lock-phone-shell" style="${bgStyle}">
          ${backdropSvg}
          <div>
            <div class="lock-status-bar">
              <span>İbadet Takip</span>
              <div class="lock-dynamic-island"></div>
              <span>5G 🔋</span>
            </div>

            <div class="lock-clock-area">
              <div id="lock-studio-inline" class="lock-inline-mock">${escapeHTML(snap.inlineText)}</div>
              <div id="lock-studio-clock" class="lock-clock-mock" style="font-weight:${clkStyle.weight};color:${clkStyle.color};">${snap.clockStr}</div>
            </div>
          </div>

          <div id="lock-dock-area" class="lock-dock-area" style="transform:translateY(${Math.round(cfg.dockOffsetY * 0.45)}px);">
            ${blocksHtml}
          </div>

          <div class="lock-bottom-shortcuts">
            <span class="lock-hw-btn">🔦</span>
            <span class="lock-home-bar"></span>
            <span class="lock-hw-btn">📷</span>
          </div>
        </div>
      </div>

      <div class="segmented" style="margin:14px 0 12px;">
        <button class="seg-btn ${studioTab === 'widgets' ? 'active' : ''}" data-action="set-widget-studio-tab" data-tab="widgets" type="button">🧩 Araçlar</button>
        <button class="seg-btn ${studioTab === 'theme' ? 'active' : ''}" data-action="set-widget-studio-tab" data-tab="theme" type="button">🎨 Tema &amp; Foto</button>
        <button class="seg-btn ${studioTab === 'layout' ? 'active' : ''}" data-action="set-widget-studio-tab" data-tab="layout" type="button">⚙️ Konum &amp; Saat</button>
      </div>

      ${tabPanelHtml}

      <button class="btn btn-gold btn-block" style="margin-top:14px;" data-action="apply-lock-screen" type="button" ${w.generating ? 'disabled' : ''}>
        ${w.generating ? '⏳ Tasarım Hazırlanıyor...' : '📱 Kilit Ekranına Uygula'}
      </button>
      <div class="btn-row" style="margin-top:8px;">
        <button class="btn btn-primary btn-sm" data-action="download-lock-wallpaper" type="button" ${w.generating ? 'disabled' : ''}>
          ⬇️ PNG İndir (1170×2532)
        </button>
        <button class="btn btn-soft btn-sm" data-action="start-live-lockscreen" type="button">
          ✨ Canlı Bekleme Ekranı
        </button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Canlı Çubuk &amp; Sistem Araç Takımı</h2>
          <p class="card-subtitle">Telefonunun kilit ve ana ekranında kullanabileceğin araçlar</p>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Kilit Ekranı Sabit Vakit Çubuğu</strong>
          <span>Android / masaüstü bildirim panelinde sıradaki vakti ve kalan dakikayı gösterir</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-setting="lockScreenBar" ${s.lockScreenBar ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>

      <div class="list-stack" style="margin-top:12px;">
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title"><span>📱 1. Kilit Ekranı Duvar Kağıdı (iOS &amp; Android)</span></div>
            <div class="list-item-sub">Sürükle-bırak ile oluşturduğun 1170×2532 görseli Ayarlar → Duvar Kağıdı kısmından kilit ekranına koyabilirsin.</div>
          </div>
        </div>
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title"><span>⚡ 2. Uygulama İkonu Hızlı Kısayolları</span></div>
            <div class="list-item-sub">"Ana Ekrana Ekle" sonrası ikona basılı tutarak Vakitler, Teheccüt, Hoca, Duvar Kağıdı ve Hatim ekranlarına tek dokunuşla açabilirsin.</div>
          </div>
        </div>
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title"><span>🧩 3. Gerçek iOS WidgetKit &amp; Android Widget</span></div>
            <div class="list-item-sub">Tarayıcı/PWA siteleri sistem araç takımına doğrudan widget ekleyemez; yerel derleme için <code>native-widgets/</code> iOS &amp; Android şablonları hazırdır.</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderLiveLockScreenOverlay(state, summary, widgetState) {
  const { w, cfg, snap, theme, clkStyle, glassFill, bgStyle } = buildLockStyleContext(state, summary, widgetState);
  const backdropSvg = w.customImageUrl ? '' : renderLockBackdropSVG(theme);
  const now = new Date();
  const fullClockStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  const blocksHtml = buildLockDockMarkup({ snap, cfg, glassFill, interactive: false });

  return `
    <div class="live-lockscreen-overlay" style="${bgStyle}">
      ${backdropSvg}
      <div class="live-lockscreen-inner">
        <div>
          <div class="lock-status-bar" style="font-size:0.74rem;">
            <span>İbadet Takip • Canlı Kilit Ekranı</span>
            <span>${escapeHTML(snap.info.locationLabel)}</span>
          </div>

          <div style="text-align:center;margin-top:22px;">
            <div id="live-lock-inline" class="lock-inline-mock" style="font-size:0.86rem;">${escapeHTML(snap.inlineText)}</div>
            <div id="live-lock-clock" class="live-lockscreen-clock" style="font-weight:${clkStyle.weight};color:${clkStyle.color};">${fullClockStr}</div>
          </div>
        </div>

        <div class="lock-dock-area" style="justify-content:center;gap:10px;transform:translateY(${Math.round(cfg.dockOffsetY * 0.45)}px);">
          ${blocksHtml}
        </div>

        <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
          <button class="btn btn-soft btn-sm" style="background:rgba(14,28,44,0.68);color:#fff;border-color:rgba(255,255,255,0.28);backdrop-filter:blur(8px);" data-action="exit-live-lockscreen" type="button">
            🔓 Canlı Ekrandan Çık
          </button>
          <span class="lock-home-bar"></span>
        </div>
      </div>
    </div>
  `;
}

export function renderApplyLockScreenModal({ previewUrl, isNativeBridge, canShare, isLockBarOn }) {
  return `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;justify-content:center;">
        <img src="${escapeHTML(previewUrl)}" alt="Kilit Ekranı Önizlemesi"
          style="width:155px;height:335px;object-fit:cover;border-radius:22px;border:2px solid rgba(240,195,94,0.45);box-shadow:var(--shadow-lg);" />
      </div>

      ${
        isNativeBridge
          ? `<button id="btn-apply-native-lock" class="btn btn-gold btn-block" type="button">📱 Android Kilit Ekranına Direkt Uygula</button>`
          : ''
      }

      ${
        canShare
          ? `<button id="btn-apply-share-wallpaper" class="btn btn-gold btn-block" type="button">📤 Duvar Kağıdı Yap / Paylaş</button>`
          : ''
      }

      <button id="btn-apply-download-png" class="btn ${canShare ? 'btn-primary' : 'btn-gold'} btn-block" type="button">
        ⬇️ Duvar Kağıdını İndir (1170×2532 PNG)
      </button>

      <button id="btn-apply-live-mode" class="btn btn-soft btn-block" type="button">
        ✨ Canlı Dinamik Bekleme Ekranını Aç
      </button>

      <button id="btn-apply-lockbar" class="btn btn-subtle btn-block" type="button">
        ${isLockBarOn ? '🔄 Kilit Ekranı Bildirim Çubuğunu Güncelle ✓' : '🔔 Kilit Ekranı Vakit Bildirim Çubuğunu Aç'}
      </button>

      <div style="background:var(--bg-subtle);border-radius:12px;padding:10px 12px;font-size:0.75rem;color:var(--text-muted);line-height:1.45;">
        <strong>Nasıl Çalışır?</strong>
        <ul style="margin:6px 0 0;padding-left:16px;">
          <li><strong>Sabit Vakit Çubuğu:</strong> Stüdyoda seçtiğiniz araçları kilit ekranı bildirim panelinde her dakika canlı günceller.</li>
          <li><strong>Sistem Duvar Kağıdı:</strong> Tarayıcı güvenlik izni gereği telefon duvar kağıdını gizlice değiştiremez; ${canShare ? 'yukarıdaki <em>Paylaş</em> butonundan doğrudan duvar kağıdı seçebilir veya ' : ''}PNG dosyasını indirip <strong>Ayarlar → Duvar Kağıdı</strong> üzerinden uygulayabilirsiniz.</li>
          <li><strong>iPhone Otomasyonu:</strong> iOS <em>Kestirmeler → Otomasyon</em> ile seçtiğiniz görseli her sabah/gece otomatik duvar kağıdı yapabilirsiniz.</li>
        </ul>
      </div>
    </div>
  `;
}

export function renderTeheccutScreen(state, summary, teheccutState) {
  const s = state.settings;
  const t = teheccutState || { quoteOffset: 0, previewKind: 'wake_call', nightstandActive: false, alarmRinging: false };
  const wakeMode = s.teheccutWakeMode || 'last_third';
  const info = getTahajjudInfo(new Date(), s.city, s.district, s.customCoords, wakeMode);
  const quote = getTahajjudInspiration(t.quoteOffset || 0);
  const preview = buildTeheccutNotification(t.previewKind || 'wake_call', s, summary, t.quoteOffset || 0);

  const weekGoal = summary.teheccutWeeklyGoal || 2;
  const weekDone = summary.teheccutThisWeek || 0;
  const weekPct = Math.min(100, Math.round((weekDone / Math.max(1, weekGoal)) * 100));

  const heroBadge = summary.teheccutDoneTonight
    ? '✓ Bu Gece Teheccüt Kaydedildi'
    : (info.isInLastThird ? '✨ ŞU AN SEHER / İCABET VAKTİ' : '🌌 Gece İbadeti & Uyanış Asistanı');

  const cdMain = info.isWakeWindow ? info.countdownToImsakStr : info.countdownToWakeStr;
  const cdSub = info.isWakeWindow
    ? `İmsak (${info.nightEndStr}) öncesi kalan süre`
    : `${info.targetWakeStr} Teheccüt uyanışına kalan (${info.locationLabel})`;

  const wakeChips = TEHECCUT_WAKE_MODES.map((m) => {
    const active = wakeMode === m.id;
    return `<button class="chip ${active ? 'active' : ''}" data-action="set-teheccut-wake-mode" data-mode="${m.id}" type="button">${escapeHTML(m.label)}</button>`;
  }).join('');

  const activeTone = normalizeTeheccutTone(s.teheccutTone);
  const customAudioMeta = getCustomTeheccutAudioMeta();
  const toneChips = TEHECCUT_TONES.map((tn) => {
    const active = activeTone === tn.id;
    return `<button class="chip ${active ? 'active' : ''}" data-action="set-teheccut-tone" data-tone="${tn.id}" type="button">${escapeHTML(tn.label)}</button>`;
  }).join('');

  const seriesTarget = summary.teheccutSeriesTarget || 7;
  const seriesProg = summary.teheccutSeriesProgress || 0;
  const seriesPct = summary.teheccutSeriesPct || 0;

  const seriesGoalChips = TEHECCUT_SERIES_TARGETS.map((st) => `
    <button class="preset-btn ${seriesTarget === st.days ? 'active' : ''}" data-action="set-teheccut-series" data-days="${st.days}" type="button">${st.label}</button>
  `).join('');

  const weekDaysHtml = (summary.teheccutWeekDays || [])
    .map((d) => {
      const cls = ['teheccut-day-pill', d.done ? 'done' : '', d.isToday ? 'today' : ''].filter(Boolean).join(' ');
      return `
        <button class="${cls}" data-action="toggle-teheccut-day" data-date="${d.iso}" title="${d.iso} — İşaretlemek için dokun" type="button">
          <span class="teheccut-day-lbl">${d.shortLabel}</span>
          <span class="teheccut-day-icon">${d.done ? '🌙' : (d.isToday ? '•' : '·')}</span>
          <span style="font-size:0.56rem;opacity:0.7;">${d.done ? `${d.rakats}r` : d.dayNum}</span>
        </button>
      `;
    })
    .join('');

  const earnedBadgesHtml = (summary.teheccutSeriesHistory || [])
    .slice(0, 5)
    .map(
      (h) => `
      <div class="list-item">
        <div class="list-item-main">
          <div class="list-item-title">
            <span>${escapeHTML(h.badgeTitle || `${h.targetDays} Gece Serisi`)}</span>
            <span class="badge badge-gold">${formatDateTR(h.completedAt.slice(0, 10))}</span>
          </div>
          <div class="list-item-sub">${h.streak} kesintisiz gece • ${formatNumber(h.totalRakats)} toplam rekât</div>
        </div>
        <button class="btn btn-soft btn-sm" data-action="download-teheccut-cert" data-series-id="${escapeHTML(h.id)}" type="button">🏅 Berat</button>
      </div>
    `
    )
    .join('');

  const notifPreviewTabs = [
    { id: 'sleep_prep', label: '🌙 Akşam Niyet' },
    { id: 'wake_call', label: '✨ Seher Uyanış' },
    { id: 'last_chance', label: '⏳ İmsak Son' },
    { id: 'inspire', label: '🤍 Teşvik' }
  ].map((k) => `
    <button class="chip ${(t.previewKind || 'wake_call') === k.id ? 'active' : ''}" data-action="select-teheccut-preview" data-kind="${k.id}" type="button">${k.label}</button>
  `).join('');

  const recentList = (state.teheccut?.records || []).slice(0, 6).map((r) => `
    <div class="list-item">
      <div class="list-item-main">
        <div class="list-item-title">
          <span>🌌 ${r.rakats} Rekât Teheccüt</span>
          <span class="badge badge-gold">${formatDateTR(r.date)}</span>
        </div>
        ${r.note ? `<div class="list-item-sub">${escapeHTML(r.note)}</div>` : ''}
      </div>
      <button class="icon-btn-sm" data-action="delete-teheccut" data-id="${escapeHTML(r.id)}" title="Kaydı sil" type="button">🗑</button>
    </div>
  `).join('');

  return `
    <section class="teheccut-hero">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <span class="hero-badge" style="margin:0;">${heroBadge}</span>
        <span class="badge badge-gold">${escapeHTML(summary.teheccutTier || 'Niyet Aşamasında')}</span>
      </div>

      <div id="teheccut-live-cd" class="teheccut-hero-cd">${cdMain}</div>
      <div id="teheccut-live-sub" style="font-size:0.8rem;color:rgba(255,255,255,0.82);font-weight:600;">${escapeHTML(cdSub)}</div>

      <div class="teheccut-timeline">
        <div class="teheccut-node ${info.isInNight && !info.isInLastThird ? 'active' : ''}">
          <div class="teheccut-node-lbl">Akşam</div>
          <div class="teheccut-node-time">${info.nightStartStr}</div>
        </div>
        <div class="teheccut-node">
          <div class="teheccut-node-lbl">Gece Yarısı</div>
          <div class="teheccut-node-time">${info.midnightStr}</div>
        </div>
        <div class="teheccut-node active">
          <div class="teheccut-node-lbl">Son Üçte Bir</div>
          <div class="teheccut-node-time">${info.lastThirdStartStr}</div>
        </div>
        <div class="teheccut-node">
          <div class="teheccut-node-lbl">İmsak</div>
          <div class="teheccut-node-time">${info.nightEndStr}</div>
        </div>
      </div>

      <div style="font-size:0.76rem;color:#FDE68A;margin-bottom:10px;font-weight:600;">
        🛏️ Önerilen erken uyku: <strong>${info.suggestedSleepStr}</strong> &nbsp;•&nbsp; Seher süresi: ~${formatDurationTR(info.lastThirdDurationMin)}
      </div>

      <div class="teheccut-quote-box">
        <div>“${escapeHTML(quote.text)}”</div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;">
          <span style="font-size:0.72rem;color:#F5CE73;font-weight:700;">— ${escapeHTML(quote.source)}</span>
          <button class="btn btn-subtle btn-sm" style="background:rgba(255,255,255,0.12);color:#fff;border:none;padding:3px 9px;" data-action="next-teheccut-quote" type="button">↻ Ayet/Hadis</button>
        </div>
      </div>

      <div class="btn-row">
        <button class="btn btn-gold" data-action="start-teheccut-nightstand" type="button">🌙 Başucu Alarmını Aç</button>
        <button class="btn btn-soft" style="background:${summary.teheccutDoneTonight ? 'rgba(16,185,129,0.24)' : 'rgba(255,255,255,0.14)'};color:#fff;border-color:${summary.teheccutDoneTonight ? 'rgba(52,211,153,0.55)' : 'rgba(255,255,255,0.22)'};" data-action="toggle-teheccut-day" data-date="${getTodayStr()}" type="button">
          ${summary.teheccutDoneTonight ? '✓ Bu Gece Kılındı' : '✓ Kıldım (+2 Rekât)'}
        </button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Haftalık Takip &amp; Teheccüt Serisi</h2>
          <p class="card-subtitle">Aktif Seri: <strong>🔥 ${summary.teheccutStreak}/${seriesTarget} gece</strong> • En İyi: 🏆 ${summary.teheccutBestStreak} gece</p>
        </div>
        <span class="badge badge-gold">%${seriesPct}</span>
      </div>

      <div class="teheccut-week-strip">${weekDaysHtml}</div>
      <p class="form-hint" style="text-align:center;margin:2px 0 10px;">
        💡 Yukarıdaki <strong>gün kutucuklarına dokunarak</strong> doğrudan kılındı/kılınmadı işaretleyebilirsiniz.
      </p>

      <div class="progress-bar-track" style="margin-bottom:10px;">
        <div class="progress-bar-fill gold" style="width:${seriesPct}%"></div>
      </div>

      <div class="preset-row" style="margin-bottom:10px;">
        ${seriesGoalChips}
      </div>

      <div class="mini-grid" style="margin-bottom:10px;">
        <div class="mini-card">
          <div class="mini-card-label">Toplam Gece</div>
          <div class="mini-card-value" style="color:var(--primary);">${formatNumber(summary.teheccutTotalNights)}</div>
        </div>
        <div class="mini-card">
          <div class="mini-card-label">Toplam Rekât</div>
          <div class="mini-card-value" style="color:var(--gold);">${formatNumber(summary.teheccutTotalRakats)}</div>
        </div>
      </div>

      <button class="btn btn-subtle btn-block" data-action="open-hoca-for-prayer" data-key="teheccut" type="button">
        🕌 Hoca Eşliğinde 2 Rekât Teheccüt Kıl →
      </button>

      ${
        summary.teheccutStreak >= seriesTarget
          ? `<button class="btn btn-gold btn-block" style="margin-top:8px;" data-action="open-latest-teheccut-celebration" type="button">🏅 ${seriesTarget} Gecelik Seri Beratını Görüntüle</button>`
          : ''
      }

      <details class="teheccut-details">
        <summary>➕ Fazla Rekât (+4), Kazanılan Beratlar &amp; Geçmiş</summary>
        <div style="margin-top:10px;">
          <div class="btn-row" style="margin-bottom:10px;">
            <button class="btn btn-primary btn-sm" data-action="log-teheccut" data-rakats="2" type="button">+2 Rekât Ekle</button>
            <button class="btn btn-soft btn-sm" data-action="log-teheccut" data-rakats="4" type="button">+4 Rekât Ekle</button>
          </div>
          ${
            earnedBadgesHtml
              ? `<div style="font-size:0.78rem;font-weight:750;color:var(--gold);margin:8px 0 6px;">🏅 Kazanılan Seri Nişanları</div><div class="list-stack">${earnedBadgesHtml}</div>`
              : ''
          }
          ${recentList ? `<div style="font-size:0.78rem;font-weight:750;color:var(--text-muted);margin:10px 0 6px;">Son Teheccüt Kayıtları</div><div class="list-stack">${recentList}</div>` : '<p class="form-hint" style="text-align:center;margin:8px 0 0;">Henüz kayıt yok — gün kutucuğuna dokunarak kolayca ekleyebilirsiniz.</p>'}
        </div>
      </details>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Uyanış Saati &amp; Alarm Sesi</h2>
          <p class="card-subtitle">Hedef uyanış: <strong>${info.targetWakeStr}</strong> • Telefon takvimine veya Başucu Moduna uygulanır</p>
        </div>
      </div>

      <div style="font-size:0.78rem;font-weight:750;color:var(--text-muted);margin-bottom:6px;">Uyanış Zamanı</div>
      <div class="chip-row" style="margin-bottom:12px;">${wakeChips}</div>

      <div style="font-size:0.78rem;font-weight:750;color:var(--text-muted);margin-bottom:6px;">Etkileyici Uyandırma Sesi</div>
      <div class="chip-row" style="margin-bottom:10px;">${toneChips}</div>

      ${activeTone === 'custom' || customAudioMeta ? `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:10px;background:var(--bg-subtle);margin-bottom:10px;font-size:0.76rem;">
          <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
            ${customAudioMeta ? `🎵 Özel ses: <strong>${escapeHTML(customAudioMeta.name)}</strong>` : '🎵 Henüz özel ses seçilmedi (MP3 / WAV / M4A)'}
          </span>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button class="btn btn-soft btn-sm" data-action="pick-teheccut-audio" type="button">📂 Ses Seç</button>
            ${customAudioMeta ? `<button class="btn btn-subtle btn-sm" data-action="clear-teheccut-audio" title="Özel sesi kaldır" type="button">✕</button>` : ''}
          </div>
        </div>
      ` : ''}

      ${activeTone !== 'vibrate' && activeTone !== 'custom' ? (() => {
        const spokenOn = activeTone === 'cennet_davet' || s.teheccutSpokenWake !== false;
        const script = getTeheccutSpokenScript(t.spokenWakeOffset || 0);
        const trVoices = teheccutAlarm.getSelectableTurkishVoices();
        const bestVoice = teheccutAlarm.getBestTurkishVoiceInfo(s.teheccutVoiceURI || 'auto');
        const recMeta = getCustomSpokenWakeMeta();
        const isRecNow = Boolean(t.recordingVoice);
        return `
          <div class="setting-row" style="margin-bottom:8px;">
            <div class="setting-info">
              <strong>🗣️ Sesli Manevi Uyandırma Sözleri</strong>
              <span>Melodinin ardından yumuşak fonla Türkçe samimi davet çalar</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-setting="teheccutSpokenWake" ${spokenOn ? 'checked' : ''} ${activeTone === 'cennet_davet' ? 'disabled' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          ${spokenOn ? `
            <div class="teheccut-notif-preview" style="margin:0 0 10px;padding:10px 12px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
                <span style="font-size:0.72rem;font-weight:800;color:var(--gold);">🕊️ ${escapeHTML(script.title)}</span>
                <button class="btn btn-subtle btn-sm" style="min-height:26px;padding:3px 9px;font-size:0.7rem;" data-action="next-teheccut-spoken-script" type="button">↻ Diğer Söz</button>
              </div>
              <div style="font-size:0.77rem;color:var(--text-secondary);line-height:1.45;font-style:italic;margin-bottom:8px;">“${escapeHTML(script.lines.join(' '))}”</div>

              <div style="padding-top:8px;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <div style="font-size:0.72rem;font-weight:700;color:var(--text);">
                    ${recMeta ? `🎙️ Kayıtlı Gerçek Ses Aktif (${recMeta.durationSec || 5} sn)` : '🎙️ Gerçek İnsan Sesi (Mikrofondan Kaydet)'}
                  </div>
                  <div style="display:flex;gap:6px;flex-shrink:0;">
                    ${isRecNow
                      ? `<button class="btn btn-danger-soft btn-sm" style="min-height:30px;padding:4px 10px;" data-action="stop-teheccut-voice-rec" type="button">⏹ Kaydı Bitir (${t.recordingSec || 0}s)</button>`
                      : `<button class="btn btn-soft btn-sm" style="min-height:30px;padding:4px 10px;" data-action="start-teheccut-voice-rec" type="button">${recMeta ? '🎙️ Yeniden Kaydet' : '🎙️ Kendi Sesinle Kaydet'}</button>`}
                    ${recMeta && !isRecNow
                      ? `<button class="btn btn-subtle btn-sm" style="min-height:30px;padding:4px 8px;" data-action="clear-teheccut-voice-rec" title="Kaydı sil ve yapay sese dön" type="button">✕ Sil</button>`
                      : ''}
                  </div>
                </div>

                ${!recMeta && trVoices.length > 0 ? `
                  <div style="display:flex;align-items:center;gap:8px;">
                    <label for="teheccut-voice-select" style="font-size:0.71rem;color:var(--text-muted);font-weight:700;flex-shrink:0;">Konuşma Sesi:</label>
                    <select id="teheccut-voice-select" class="form-select" style="padding:5px 8px;font-size:0.73rem;min-height:32px;flex:1;">
                      <option value="auto" ${(s.teheccutVoiceURI || 'auto') === 'auto' ? 'selected' : ''}>Oto (${escapeHTML(bestVoice.name || 'En Doğal Türkçe')}${bestVoice.isNatural ? ' • Doğal' : ''})</option>
                      ${trVoices.map((v) => `<option value="${escapeHTML(v.voiceURI)}" ${s.teheccutVoiceURI === v.voiceURI ? 'selected' : ''}>${escapeHTML(v.name)}${v.isNatural ? ' ★ Doğal' : ''}</option>`).join('')}
                    </select>
                  </div>
                ` : ''}

                ${!recMeta && !bestVoice.isNatural ? `
                  <div style="font-size:0.69rem;color:var(--text-muted);line-height:1.38;">
                    💡 Bu tarayıcıda yalnızca standart cihaz sesi görünüyor; robotik olmaması için yukarıdan <strong>“🎙️ Kendi Sesinle Kaydet”</strong> ile samimi bir kayıt alabilir veya Edge (<em>Emel/Ahmet Natural</em>) / Chrome kullanabilirsiniz.
                  </div>
                ` : ''}
              </div>
            </div>
          ` : ''}
        `;
      })() : ''}

      <div class="btn-row">
        <button class="btn btn-soft btn-sm" data-action="test-teheccut-tone" type="button">🔊 Sesi Dinle</button>
        <button class="btn btn-subtle btn-sm" data-action="stop-teheccut-tone" type="button">⏹ Durdur</button>
        <button class="btn btn-subtle btn-sm" data-action="download-teheccut-ics" type="button">⏰ Takvim Alarmı (.ics)</button>
      </div>

      <details class="teheccut-details">
        <summary>🔔 Teşvik Bildirimleri &amp; Senaryo Testi</summary>
        <div style="margin-top:10px;">
          <div class="setting-row">
            <div class="setting-info">
              <strong>Teheccüt Bildirimlerini Aktif Et</strong>
              <span>${'Notification' in window && Notification.permission === 'granted' ? '🔔 Sistem bildirim izni açık' : 'Bildirim izni vermek için açıp onaylayın'}</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-setting="teheccutEnabled" ${s.teheccutEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <strong>Akşam Erken Uyku &amp; Niyet Bildirimi</strong>
              <span>Önerilen uyku saatinde (${info.suggestedSleepStr}) hatırlatma</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-setting="teheccutSleepReminder" ${s.teheccutSleepReminder !== false ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div style="font-size:0.78rem;font-weight:750;color:var(--text-muted);margin:10px 0 6px;">Bildirim Senaryosu Önizle</div>
          <div class="chip-row">${notifPreviewTabs}</div>
          <div class="teheccut-notif-preview">
            <div style="font-size:0.84rem;font-weight:800;">${escapeHTML(preview.title)}</div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;line-height:1.45;">${escapeHTML(preview.body)}</div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary btn-sm" data-action="send-teheccut-sample" data-kind="${escapeHTML(t.previewKind || 'wake_call')}" type="button">🔔 Örnek Bildirim Gönder</button>
            <button class="btn btn-soft btn-sm" data-action="enable-reminders" type="button">İzin Kontrolü</button>
          </div>
        </div>
      </details>
    </section>
  `;
}

export function renderKuslukScreen(state, summary, kuslukState) {
  const s = state.settings;
  const k = kuslukState || { quoteOffset: 0, spokenWakeOffset: 0, previewKind: 'kusluk_call' };
  const wakeMode = s.kuslukWakeMode || 'optimal';
  const info = getKuslukInfo(new Date(), s.city, s.district, s.customCoords, wakeMode);
  const quote = getKuslukInspiration(k.quoteOffset || 0);
  const preview = buildKuslukNotification(k.previewKind || 'kusluk_call', s, summary, k.quoteOffset || 0);

  const heroBadge = summary.kuslukDoneToday
    ? `✓ Bugün Kuşluk Kılındı (${summary.kuslukStreak} gün seri)`
    : (info.isInKusluk ? '☀️ ŞU AN KUŞLUK (DUHÂ) VAKTİ' : '🌤️ Kuşluk Vakti Sayacı');

  const cdMain = info.isInKusluk ? info.countdownToEndStr : info.countdownToWakeStr;
  const cdSub = info.isInKusluk
    ? `Öğle kerahetine (${info.kuslukEndStr}) kalan süre • Güneş ${info.sunriseStr}`
    : `${info.targetWakeStr} hedef Kuşluk saatine kalan (${info.locationLabel})`;

  const wakeChips = KUSLUK_WAKE_MODES.map((m) => `
    <button class="chip ${wakeMode === m.id ? 'active' : ''}" data-action="set-kusluk-wake-mode" data-mode="${m.id}" type="button">${escapeHTML(m.label)}</button>
  `).join('');

  const activeTone = normalizeTeheccutTone(s.kuslukTone || 'cennet_davet');
  const toneChips = KUSLUK_TONES.map((tn) => `
    <button class="chip ${activeTone === tn.id ? 'active' : ''}" data-action="set-kusluk-tone" data-tone="${tn.id}" type="button">${escapeHTML(tn.label)}</button>
  `).join('');

  const seriesTarget = summary.kuslukSeriesTarget || 7;
  const seriesProg = summary.kuslukSeriesProgress || 0;
  const seriesPct = summary.kuslukSeriesPct || 0;

  const seriesGoalChips = KUSLUK_SERIES_TARGETS.map((st) => `
    <button class="preset-btn ${seriesTarget === st.days ? 'active' : ''}" data-action="set-kusluk-series" data-days="${st.days}" type="button">${st.label}</button>
  `).join('');

  const weekDaysHtml = (summary.kuslukWeekDays || [])
    .map((d) => {
      const cls = ['teheccut-day-pill', d.done ? 'done' : '', d.isToday ? 'today' : ''].filter(Boolean).join(' ');
      return `
        <button class="${cls}" data-action="toggle-kusluk-day" data-date="${d.iso}" title="${d.iso} — İşaretlemek için dokun" type="button">
          <span class="teheccut-day-lbl">${d.shortLabel}</span>
          <span class="teheccut-day-icon">${d.done ? '☀️' : (d.isToday ? '•' : '·')}</span>
          <span style="font-size:0.56rem;opacity:0.7;">${d.done ? `${d.rakats}r` : d.dayNum}</span>
        </button>
      `;
    })
    .join('');

  const notifPreviewTabs = [
    { id: 'israk_enter', label: '🌤️ İşrak Girişi' },
    { id: 'kusluk_call', label: '☀️ Kuşluk Daveti' },
    { id: 'kusluk_last', label: '⏳ Son Fırsat' },
    { id: 'inspire', label: '🤍 Teşvik' }
  ].map((item) => `
    <button class="chip ${(k.previewKind || 'kusluk_call') === item.id ? 'active' : ''}" data-action="select-kusluk-preview" data-kind="${item.id}" type="button">${item.label}</button>
  `).join('');

  const recentList = (state.kusluk?.records || []).slice(0, 6).map((r) => `
    <div class="list-item">
      <div class="list-item-main">
        <div class="list-item-title">
          <span>☀️ ${r.rakats} Rekât Kuşluk (Duhâ)</span>
          <span class="badge badge-gold">${formatDateTR(r.date)}</span>
        </div>
        ${r.note ? `<div class="list-item-sub">${escapeHTML(r.note)}</div>` : ''}
      </div>
      <button class="icon-btn-sm" data-action="delete-kusluk" data-id="${escapeHTML(r.id)}" title="Kaydı sil" type="button">🗑</button>
    </div>
  `).join('');

  return `
    <section class="teheccut-hero kusluk-hero">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <span class="hero-badge" style="margin:0;">${heroBadge}</span>
        <span class="badge badge-gold">${escapeHTML(summary.kuslukTier || 'Niyet Aşamasında')}</span>
      </div>

      <div id="kusluk-live-cd" class="teheccut-hero-cd">${cdMain}</div>
      <div id="kusluk-live-sub" style="font-size:0.8rem;color:rgba(255,255,255,0.85);font-weight:600;">${escapeHTML(cdSub)}</div>

      <div class="teheccut-timeline">
        <div class="teheccut-node">
          <div class="teheccut-node-lbl">Güneş</div>
          <div class="teheccut-node-time">${info.sunriseStr}</div>
        </div>
        <div class="teheccut-node ${info.isInKusluk ? 'active' : ''}">
          <div class="teheccut-node-lbl">İşrak (+45dk)</div>
          <div class="teheccut-node-time">${info.israkStartStr}</div>
        </div>
        <div class="teheccut-node active">
          <div class="teheccut-node-lbl">Kuşluk Ortası</div>
          <div class="teheccut-node-time">${info.bestKuslukStr}</div>
        </div>
        <div class="teheccut-node">
          <div class="teheccut-node-lbl">Kerahet / Öğle</div>
          <div class="teheccut-node-time">${info.kuslukEndStr}</div>
        </div>
      </div>

      <div style="font-size:0.76rem;color:#FDE68A;margin-bottom:10px;font-weight:600;">
        ☀️ Açık pencere: <strong>${info.israkStartStr} – ${info.kuslukEndStr}</strong> &nbsp;•&nbsp; Süre: ~${formatDurationTR(info.kuslukDurationMin)}
      </div>

      <div class="teheccut-quote-box">
        <div>“${escapeHTML(quote.text)}”</div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;">
          <span style="color:#F5CE73;font-weight:700;font-size:0.72rem;">— ${escapeHTML(quote.source)}</span>
          <button class="btn btn-subtle btn-sm" style="background:rgba(255,255,255,0.12);color:#fff;border:none;padding:4px 9px;" data-action="next-kusluk-quote" type="button">↻ Başka Söz</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px;">
        <button class="btn btn-gold btn-sm" data-action="log-kusluk" data-rakats="2" type="button">+2 Rekât</button>
        <button class="btn btn-soft btn-sm" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.22);" data-action="log-kusluk" data-rakats="4" type="button">+4 Rekât</button>
        <button class="btn btn-soft btn-sm" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.22);" data-action="log-kusluk" data-rakats="6" type="button">+6 Rekât</button>
        <button class="btn btn-soft btn-sm" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.22);" data-action="log-kusluk" data-rakats="8" type="button">+8 Rekât</button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Haftalık Kuşluk Serisi &amp; Takip</h2>
          <p class="card-subtitle">Bu hafta <strong>${summary.kuslukThisWeek}/7 gün</strong> (${summary.kuslukThisWeekRakats || 0} rekât) • Toplam: ${formatNumber(summary.kuslukTotalRakats)} rekât</p>
        </div>
        <span class="badge badge-gold">🔥 ${seriesProg}/${seriesTarget}</span>
      </div>

      <div class="teheccut-week-strip" style="background:#13383a;padding:8px;border-radius:14px;">
        ${weekDaysHtml}
      </div>

      <div style="font-size:0.74rem;color:var(--text-muted);margin:6px 0 8px;">Seri Hedefi Seç:</div>
      <div class="preset-row" style="margin-bottom:10px;">${seriesGoalChips}</div>

      <div class="progress-bar-track" style="margin-bottom:6px;">
        <div class="progress-bar-fill gold" style="width:${seriesPct}%"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:var(--text-muted);">
        <span>Güncel seri: <strong>${summary.kuslukStreak} gün</strong></span>
        <span>En iyi seri: <strong>${summary.kuslukBestStreak} gün</strong></span>
      </div>

      ${recentList ? `<div class="list-stack" style="margin-top:12px;">${recentList}</div>` : ''}
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Kuşluk Hatırlatıcı &amp; Sesli Davet</h2>
          <p class="card-subtitle">Hedef saat: <strong>${info.targetWakeStr}</strong> • Telefon takvimine veya sesli hatırlatmaya eklenir</p>
        </div>
      </div>

      <div style="font-size:0.78rem;font-weight:750;color:var(--text-muted);margin-bottom:6px;">Kuşluk Hatırlatma Zamanı</div>
      <div class="chip-row" style="margin-bottom:12px;">${wakeChips}</div>

      <div style="font-size:0.78rem;font-weight:750;color:var(--text-muted);margin-bottom:6px;">Davet Sesi</div>
      <div class="chip-row" style="margin-bottom:10px;">${toneChips}</div>

      ${activeTone !== 'vibrate' ? (() => {
        const spokenOn = activeTone === 'cennet_davet' || s.kuslukSpokenWake !== false;
        const script = getKuslukSpokenScript(k.spokenWakeOffset || 0);
        return `
          <div class="setting-row" style="margin-bottom:8px;">
            <div class="setting-info">
              <strong>🗣️ Sesli Kuşluk Daveti Sözleri</strong>
              <span>Melodinin ardından “Kuşluk vakti geldi, 360 eklemin şükrü…” sözleriyle hatırlatır</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-setting="kuslukSpokenWake" ${spokenOn ? 'checked' : ''} ${activeTone === 'cennet_davet' ? 'disabled' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          ${spokenOn ? `
            <div class="teheccut-notif-preview" style="margin:0 0 10px;padding:10px 12px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
                <span style="font-size:0.72rem;font-weight:800;color:var(--gold);">☀️ ${escapeHTML(script.title)}</span>
                <button class="btn btn-subtle btn-sm" style="min-height:26px;padding:3px 9px;font-size:0.7rem;" data-action="next-kusluk-spoken-script" type="button">↻ Diğer Söz</button>
              </div>
              <div style="font-size:0.77rem;color:var(--text-secondary);line-height:1.45;font-style:italic;">“${escapeHTML(script.lines.join(' '))}”</div>
            </div>
          ` : ''}
        `;
      })() : ''}

      <div class="btn-row">
        <button class="btn btn-soft btn-sm" data-action="test-kusluk-tone" type="button">🔊 Sesi Dinle</button>
        <button class="btn btn-subtle btn-sm" data-action="stop-kusluk-tone" type="button">⏹ Durdur</button>
        <button class="btn btn-subtle btn-sm" data-action="download-kusluk-ics" type="button">⏰ Takvim Alarmı (.ics)</button>
      </div>

      <details class="teheccut-details">
        <summary>🔔 Kuşluk Bildirimleri &amp; Senaryo Testi</summary>
        <div style="margin-top:10px;">
          <div class="setting-row">
            <div class="setting-info">
              <strong>Kuşluk Bildirimlerini Aktif Et</strong>
              <span>${'Notification' in window && Notification.permission === 'granted' ? '🔔 Sistem bildirim izni açık' : 'Bildirim izni vermek için açıp onaylayın'}</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-setting="kuslukEnabled" ${s.kuslukEnabled !== false ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div style="font-size:0.78rem;font-weight:750;color:var(--text-muted);margin:10px 0 6px;">Bildirim Senaryosu Önizle</div>
          <div class="chip-row">${notifPreviewTabs}</div>
          <div class="teheccut-notif-preview">
            <div style="font-size:0.84rem;font-weight:800;">${escapeHTML(preview.title)}</div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;line-height:1.45;">${escapeHTML(preview.body)}</div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary btn-sm" data-action="send-kusluk-sample" data-kind="${escapeHTML(k.previewKind || 'kusluk_call')}" type="button">🔔 Örnek Bildirim Gönder</button>
            <button class="btn btn-soft btn-sm" data-action="enable-reminders" type="button">İzin Kontrolü</button>
          </div>
        </div>
      </details>
    </section>
  `;
}

export function renderTeheccutBlessingModal({ rakats, blessing, summary }) {
  const seriesTarget = summary.teheccutSeriesTarget || 7;
  const seriesProg = summary.teheccutSeriesProgress || 0;
  const pct = summary.teheccutSeriesPct || 0;
  return `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="teheccut-blessing-hero">
        <div class="badge badge-gold" style="margin-bottom:8px;">✨ Allah Kabul Etsin! +${rakats} Rekât</div>
        <div style="font-size:1.15rem;font-weight:800;margin-bottom:4px;">🔥 ${summary.teheccutStreak} Gecelik Teheccüt Serisi</div>
        <div style="font-size:0.78rem;color:rgba(255,255,255,0.78);margin-bottom:10px;">${escapeHTML(summary.teheccutTier)} • Seri Hedefi: ${seriesProg}/${seriesTarget} gece</div>
        <div class="progress-bar-track" style="height:7px;background:rgba(255,255,255,0.14);">
          <div class="progress-bar-fill gold" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="teheccut-notif-preview" style="margin:0;">
        <div style="font-size:0.72rem;font-weight:750;color:var(--gold);text-transform:uppercase;margin-bottom:4px;">📖 İçi Ferahlatan Müjde</div>
        <div style="font-size:0.9rem;font-weight:700;line-height:1.5;">“${escapeHTML(blessing.text)}”</div>
        <div style="font-size:0.75rem;color:var(--gold);font-weight:700;margin-top:5px;">— ${escapeHTML(blessing.source)}</div>
        ${blessing.reflection ? `<div style="font-size:0.8rem;color:var(--text-muted);margin-top:8px;padding-top:8px;border-top:1px solid var(--border);line-height:1.45;">🤍 ${escapeHTML(blessing.reflection)}</div>` : ''}
      </div>

      <div class="btn-row">
        <button id="btn-blessing-goto-detail" class="btn btn-soft" type="button">📊 Seri Detayı</button>
        <button id="btn-blessing-close" class="btn btn-primary" type="button">🤲 Elhamdülillah</button>
      </div>
    </div>
  `;
}

export function renderTeheccutSeriesCelebrationModal({ milestone, blessing, summary, nextTarget }) {
  const mot = buildWeeklySeriesMotivation(milestone, summary);
  const weekRows = (summary.teheccutWeekDays || [])
    .map((d) => {
      const cls = ['teheccut-day-pill', d.done ? 'done' : '', d.isToday ? 'today' : ''].filter(Boolean).join(' ');
      return `
        <div class="${cls}" style="background:${d.done ? 'linear-gradient(155deg, rgba(240,195,94,0.28), rgba(16,185,129,0.22))' : 'rgba(255,255,255,0.08)'};border-color:${d.done ? 'rgba(240,195,94,0.72)' : 'rgba(255,255,255,0.16)'};color:#fff;">
          <span class="teheccut-day-lbl">${d.shortLabel}</span>
          <span class="teheccut-day-icon">${d.done ? '🌙' : (d.isToday ? '•' : '·')}</span>
        </div>
      `;
    })
    .join('');

  return `
    <div style="display:flex;flex-direction:column;gap:11px;">
      <div class="teheccut-blessing-hero" style="padding:18px 14px;">
        <div class="teheccut-series-emblem">👑</div>
        <div class="badge badge-gold" style="margin-bottom:8px;">🎉 SERİ TAMAMLANDI!</div>
        <div style="font-size:1.24rem;font-weight:800;line-height:1.25;">${milestone.targetDays} Gecelik Teheccüt Serisi</div>
        <div style="font-size:0.9rem;font-weight:700;color:#FDE68A;margin-top:4px;">${escapeHTML(milestone.badgeTitle)}</div>
        <div style="font-size:0.76rem;color:rgba(255,255,255,0.8);margin-top:6px;">
          Kesintisiz Seri: ${milestone.streak} gece &nbsp;•&nbsp; Toplam: ${formatNumber(summary.teheccutTotalRakats)} rekât
        </div>
        <div class="teheccut-week-strip" style="margin:12px 0 4px;">${weekRows}</div>
      </div>

      <div style="background:linear-gradient(135deg, rgba(240,195,94,0.16), rgba(16,185,129,0.1));border:1px solid rgba(240,195,94,0.45);border-radius:14px;padding:12px;">
        <div style="font-size:0.84rem;font-weight:800;color:var(--gold);margin-bottom:4px;">${escapeHTML(mot.weeklyHeadline)}</div>
        <div style="font-size:0.8rem;line-height:1.45;margin-bottom:6px;">${escapeHTML(mot.congratsMsg)}</div>
        <div style="font-size:0.78rem;color:var(--text-muted);line-height:1.45;">🔥 ${escapeHTML(mot.motiveMsg)}</div>
      </div>

      <div class="teheccut-notif-preview" style="margin:0;">
        <div style="font-size:0.86rem;font-weight:700;line-height:1.46;">“${escapeHTML(blessing.text)}”</div>
        <div style="font-size:0.74rem;color:var(--gold);font-weight:700;margin-top:4px;">— ${escapeHTML(blessing.source)}</div>
        ${blessing.reflection ? `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:6px;line-height:1.4;">🤍 ${escapeHTML(blessing.reflection)}</div>` : ''}
      </div>

      <button id="btn-download-series-cert" class="btn btn-gold btn-block" type="button">
        🏅 Seher Başarı Beratını İndir (PNG)
      </button>
      ${
        nextTarget > milestone.targetDays
          ? `<button id="btn-upgrade-series-target" class="btn btn-primary btn-block" type="button">🚀 Yeni Hedefe Geç (${nextTarget} Gecelik Seri)</button>`
          : ''
      }
      <button id="btn-series-celebrate-close" class="btn btn-soft btn-block" type="button">
        🤍 Elhamdülillah, Yeni Tura Devam Et
      </button>
    </div>
  `;
}

function renderParadiseGateSVG(ringing = false) {
  return `
    <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cennet bahçesi ve seher nuru tasviri">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#050d1d" />
          <stop offset="55%" stop-color="#0d2542" />
          <stop offset="100%" stop-color="#17444a" />
        </linearGradient>
        <radialGradient id="portalGlow" cx="50%" cy="54%" r="48%">
          <stop offset="0%" stop-color="#fff8d6" stop-opacity="${ringing ? '1' : '0.94'}" />
          <stop offset="32%" stop-color="#fde68a" stop-opacity="0.72" />
          <stop offset="68%" stop-color="#34d399" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#0d2542" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="riverGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fde68a" stop-opacity="0.88" />
          <stop offset="45%" stop-color="#34d399" stop-opacity="0.62" />
          <stop offset="100%" stop-color="#06222c" stop-opacity="0.95" />
        </linearGradient>
        <linearGradient id="archGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef3c7" />
          <stop offset="50%" stop-color="#eab308" />
          <stop offset="100%" stop-color="#a16207" />
        </linearGradient>
        <clipPath id="archClip">
          <path d="M 225 275 L 225 148 Q 225 68 320 44 Q 415 68 415 148 L 415 275 Z" />
        </clipPath>
      </defs>

      <!-- Seher Gökyüzü -->
      <rect width="640" height="360" fill="url(#skyGrad)" />

      <!-- Yıldızlar -->
      <g fill="#fef3c7" opacity="0.75">
        <circle cx="62" cy="48" r="1.4" />
        <circle cx="118" cy="86" r="1.1" />
        <circle cx="165" cy="34" r="1.7" />
        <circle cx="235" cy="24" r="1.2" />
        <circle cx="420" cy="30" r="1.5" />
        <circle cx="495" cy="64" r="1.8" />
        <circle cx="565" cy="42" r="1.3" />
        <circle cx="592" cy="112" r="1.1" />
        <circle cx="88" cy="138" r="1.2" />
      </g>

      <!-- Hilal -->
      <path d="M 520 58 A 18 18 0 1 0 538 78 A 14 14 0 1 1 520 58 Z" fill="#fde68a" opacity="0.88" />

      <!-- Kemer Arkasındaki Cennet Işığı -->
      <circle cx="320" cy="170" r="175" fill="url(#portalGlow)" class="cennet-glow-pulse" />

      <!-- Kemer İçi Cennet Bahçesi Manzarası -->
      <g clip-path="url(#archClip)">
        <rect x="215" y="38" width="210" height="245" fill="#134e4a" />
        <ellipse cx="320" cy="128" rx="115" ry="92" fill="url(#portalGlow)" />
        <!-- Uzak ışık hüzmeleri -->
        <polygon points="320,96 230,275 410,275" fill="#fef3c7" opacity="0.22" />
        <polygon points="320,110 268,275 372,275" fill="#fde68a" opacity="0.28" />
        <!-- Zümrüt Cennet Tepeleri & Ağaçları -->
        <path d="M 215 220 Q 268 185 320 208 Q 374 182 425 220 L 425 280 L 215 280 Z" fill="#065f46" />
        <path d="M 215 238 Q 285 208 320 232 Q 368 205 425 240 L 425 280 L 215 280 Z" fill="#047857" />
        <!-- Kemer İçi Servi & Hurma Siluetleri -->
        <path d="M 248 232 Q 256 178 264 232 Z" fill="#064e3b" />
        <path d="M 268 236 Q 277 166 286 236 Z" fill="#065f46" />
        <path d="M 358 235 Q 367 168 376 235 Z" fill="#065f46" />
        <path d="M 380 232 Q 388 182 396 232 Z" fill="#064e3b" />
        <!-- Işıltılı Cennet Irmağı (Kevser) -->
        <path d="M 314 218 Q 320 245 292 276 L 352 276 Q 324 245 326 218 Z" fill="url(#riverGrad)" />
      </g>

      <!-- Dış Bahçe Katmanları -->
      <path d="M 0 265 Q 110 225 225 268 L 225 360 L 0 360 Z" fill="#06282a" />
      <path d="M 415 268 Q 525 225 640 265 L 640 360 L 415 360 Z" fill="#06282a" />
      <path d="M 0 288 Q 160 258 320 278 Q 480 258 640 288 L 640 360 L 0 360 Z" fill="#051c24" />

      <!-- Ön Mermer Yol ve Nur Yansıması -->
      <path d="M 245 275 L 395 275 L 470 360 L 170 360 Z" fill="url(#riverGrad)" opacity="0.52" />
      <path d="M 294 275 L 346 275 L 382 360 L 258 360 Z" fill="#fef3c7" opacity="0.28" />

      <!-- Altın Kemerli Cennet Kapısı Çerçevesi -->
      <path d="M 218 276 L 218 148 Q 218 60 320 34 Q 422 60 422 148 L 422 276" fill="none" stroke="url(#archGold)" stroke-width="8" stroke-linecap="round" />
      <path d="M 228 276 L 228 150 Q 228 73 320 48 Q 412 73 412 150 L 412 276" fill="none" stroke="#fef3c7" stroke-opacity="0.5" stroke-width="2" />

      <!-- Çiçek & Nur Parıltıları -->
      <g fill="#fde68a">
        <circle cx="192" cy="256" r="2.2" opacity="0.7" />
        <circle cx="448" cy="252" r="2.2" opacity="0.7" />
        <circle cx="282" cy="142" r="1.8" opacity="0.85" />
        <circle cx="356" cy="156" r="1.6" opacity="0.8" />
        <circle cx="320" cy="84" r="2.4" opacity="0.95" />
      </g>
    </svg>
  `;
}

export function renderTeheccutNightstand(state, teheccutState) {
  const s = state.settings;
  const info = getTahajjudInfo(new Date(), s.city, s.district, s.customCoords, s.teheccutWakeMode || 'last_third');
  const now = new Date();
  const clockStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const ringing = Boolean(teheccutState?.alarmRinging);
  const activeTone = normalizeTeheccutTone(s.teheccutTone);
  const customAudioMeta = getCustomTeheccutAudioMeta();
  const heartMsg = ringing ? TEHECCUT_WAKE_HEART_MESSAGE : getTeheccutHeartMessage(teheccutState?.heartMsgOffset || 0);

  const toneOptions = TEHECCUT_TONES.map((tn) => {
    const label = tn.id === 'custom' && customAudioMeta
      ? `🎵 ${customAudioMeta.name}`
      : tn.label;
    return `<option value="${tn.id}" ${activeTone === tn.id ? 'selected' : ''}>${escapeHTML(label)}</option>`;
  }).join('');

  return `
    <div class="teheccut-nightstand ${ringing ? 'ringing' : ''}">
      <div class="nightstand-top-meta">
        <div style="font-size:0.78rem;color:#F5CE73;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;">
          ${ringing ? '✨ TEHECCÜT VAKTİ GELDİ — UYAN' : '🌙 BAŞUCU UYANDIRMA MODU AKTİF'}
        </div>
        <div id="nightstand-clock" class="nightstand-clock">${clockStr}</div>
        <div id="nightstand-cd" class="nightstand-cd">${info.isWakeWindow ? `İmsak'a ${info.countdownToImsakStr}` : info.countdownToWakeStr}</div>
        <div id="nightstand-sub" class="nightstand-sub">
          Hedef uyanış: ${info.targetWakeStr} (${escapeHTML(info.locationLabel)}) • İmsak: ${info.nightEndStr}
        </div>
      </div>

      <div class="cennet-visual-card">
        <div class="cennet-svg-wrap">
          ${renderParadiseGateSVG(ringing)}
        </div>
        <div class="cennet-message-box">
          <div class="cennet-msg-title">${escapeHTML(heartMsg.title)}</div>
          <div class="cennet-msg-body">${escapeHTML(heartMsg.body)}</div>
          <div class="cennet-msg-footer">
            <span>${escapeHTML(heartMsg.tag)}</span>
            ${ringing ? '' : `<button class="btn btn-subtle btn-sm" style="background:rgba(255,255,255,0.1);color:#fde68a;border:none;padding:3px 9px;flex-shrink:0;" data-action="next-nightstand-message" type="button">↻ Söz</button>`}
          </div>
        </div>
      </div>

      <div class="nightstand-tone-bar">
        <span style="font-size:0.76rem;color:#fde68a;font-weight:700;flex-shrink:0;">🔊 Ses:</span>
        <select id="nightstand-tone-select" class="nightstand-tone-select" aria-label="Teheccüt alarm sesi">
          ${toneOptions}
        </select>
        <button class="btn btn-soft btn-sm" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.22);padding:6px 9px;flex-shrink:0;" data-action="pick-teheccut-audio" title="Telefondan kendi alarm sesini seç" type="button">📂 MP3</button>
      </div>

      <div style="width:100%;max-width:380px;display:flex;flex-direction:column;gap:8px;">
        ${ringing
          ? `<button class="btn btn-gold btn-block" data-action="stop-teheccut-ring" type="button">🔕 Alarmı Sustur &amp; Kalktım</button>`
          : `<div class="btn-row">
              <button class="btn btn-soft" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.22);" data-action="test-teheccut-tone" type="button">🔊 Sesi Dinle</button>
              <button class="btn btn-subtle" style="background:rgba(255,255,255,0.08);color:rgba(255,255,255,0.82);border-color:rgba(255,255,255,0.16);" data-action="stop-teheccut-tone" type="button">⏹ Durdur</button>
            </div>`}
        <button class="btn btn-primary btn-block" data-action="complete-teheccut-nightstand" type="button">✓ 2 Rekât Kıldım &amp; Kapat</button>
        <button class="btn btn-subtle btn-block" style="background:transparent;color:rgba(255,255,255,0.72);border:1px solid rgba(255,255,255,0.2);" data-action="exit-teheccut-nightstand" type="button">Moddan Çık</button>
      </div>
    </div>
  `;
}

// --- MODAL İÇERİKLERİ ---

export function renderAuthModal(mode = 'login', isCloudReady = false) {
  const isReg = mode === 'register';
  return `
    <div class="segmented" style="margin-bottom:10px;">
      <button class="seg-btn ${!isReg ? 'active' : ''}" data-auth-tab="login" type="button">Giriş Yap</button>
      <button class="seg-btn ${isReg ? 'active' : ''}" data-auth-tab="register" type="button">Hesap Oluştur</button>
    </div>

    <button id="btn-google-signin" class="btn-google" type="button">
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
      </svg>
      <span>Google ile Devam Et</span>
    </button>

    <div class="auth-divider">veya e-posta ile</div>

    <div id="auth-error-box" class="auth-error hidden"></div>

    <div id="auth-name-group" class="form-group ${isReg ? '' : 'hidden'}">
      <label class="form-label" for="auth-name">Ad Soyad</label>
      <input id="auth-name" class="form-input" type="text" maxlength="60" placeholder="Adınız Soyadınız" />
    </div>

    <div class="form-group">
      <label class="form-label" for="auth-email">E-posta Adresi</label>
      <input id="auth-email" class="form-input" type="email" autocomplete="email" placeholder="ornek@eposta.com" />
    </div>

    <div class="form-group">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <label class="form-label" for="auth-password">Şifre</label>
        <button id="btn-toggle-pass" style="border:none;background:none;color:var(--text-muted);font-size:0.75rem;font-weight:650;cursor:pointer;padding:0;" type="button">Göster</button>
      </div>
      <input id="auth-password" class="form-input" type="password" autocomplete="${isReg ? 'new-password' : 'current-password'}" placeholder="En az 6 karakter" />
    </div>

    <button id="btn-auth-submit" class="btn btn-primary btn-block" type="button">
      ${isReg ? 'Hesap Oluştur' : 'Giriş Yap'}
    </button>

    <div id="auth-forgot-wrap" style="text-align:center;margin-top:8px;${isReg ? 'display:none;' : ''}">
      <button id="btn-auth-forgot" style="border:none;background:none;color:var(--gold);font-size:0.78rem;font-weight:700;cursor:pointer;" type="button">Şifremi Unuttum</button>
    </div>

    <div style="text-align:center;margin-top:4px;">
      <span class="form-hint">
        ${
          isCloudReady
            ? '☁️ Verileriniz hesabınıza otomatik olarak yedeklenir.'
            : '💾 Verileriniz cihazınızda güvenle saklanır.'
        }
      </span>
    </div>
  `;
}

export function renderProfileModal(authState) {
  const user = authState.user;
  return `
    <div class="profile-hero">
      <div class="profile-avatar-lg">
        ${user.photoURL ? `<img src="${escapeHTML(user.photoURL)}" alt="" />` : escapeHTML(authState.getInitials())}
      </div>
      <div style="min-width:0;flex:1;">
        <div style="font-weight:800;font-size:1.02rem;">${escapeHTML(user.name)}</div>
        <div style="font-size:0.78rem;opacity:0.82;">${escapeHTML(user.email)}</div>
        <div style="margin-top:6px;">
          <span class="badge ${
            !user.isCloud
              ? 'badge-gold'
              : authState.syncStatus === 'error'
              ? 'badge-gold'
              : 'badge-green'
          }">
            ${
              !user.isCloud
                ? '💾 Yalnızca Bu Cihazda Kayıtlı'
                : authState.syncStatus === 'error'
                ? `⚠️ Bulut Hatası (${escapeHTML(authState.cloudErrorCode || 'senkronizasyon')})`
                : authState.syncStatus === 'syncing'
                ? '⏳ Buluta Kaydediliyor...'
                : '☁️ Bulut Senkronize'
            }
          </span>
        </div>
        ${
          user.isCloud && authState.syncStatus === 'error'
            ? `<div style="font-size:0.72rem;color:#fca5a5;margin-top:4px;">Buluta yazılamadı; verileriniz bu cihazda tutuluyor. Firebase Firestore kurallarını kontrol edin.</div>`
            : ''
        }
      </div>
    </div>

    ${
      user.isCloud
        ? `<button id="btn-modal-sync-now" class="btn btn-primary btn-block" type="button">☁️ Verileri Buluta Şimdi Kaydet</button>`
        : `<button id="btn-modal-connect-cloud" class="btn btn-soft btn-block" type="button">☁️ Google ile Bulut Yedeklemeyi Aktifleştir</button>`
    }

    <div class="btn-row">
      <button id="btn-modal-export" class="btn btn-subtle" type="button">⬇ JSON Yedek</button>
      <button id="btn-modal-logout" class="btn btn-danger-soft" type="button">Çıkış Yap</button>
    </div>
  `;
}

export function renderFirebaseSetupModal(existingCfg) {
  const placeholder = `{
  "apiKey": "...",
  "authDomain": "proje.firebaseapp.com",
  "projectId": "proje-id",
  "appId": "..."
}`;
  return `
    <p class="form-hint" style="margin:0;">
      <strong>Google ile Giriş</strong> ve cihazlar arası <strong>bulut senkronizasyonu</strong> için ücretsiz Firebase projenizin Web yapılandırmasını yapıştırın:
    </p>
    <div class="install-step">
      <span class="install-step-num">1</span>
      <div><a href="https://console.firebase.google.com" target="_blank" rel="noopener" style="color:var(--gold);font-weight:700;">console.firebase.google.com</a> adresinden ücretsiz proje oluşturun → <strong>Authentication</strong> (Google &amp; E-posta açın) ve <strong>Firestore Database</strong> oluşturun.</div>
    </div>
    <div class="install-step">
      <span class="install-step-num">2</span>
      <div>Proje Ayarları → Web Uygulaması (<code>&lt;/&gt;</code>) ekleyin ve <code>firebaseConfig</code> JSON bilgisini aşağıya yapıştırın.</div>
    </div>
    <div class="form-group" style="margin-top:6px;">
      <label class="form-label" for="fb-config-json">Firebase Config (JSON)</label>
      <textarea id="fb-config-json" class="form-input" rows="6" style="font-family:monospace;font-size:0.78rem;" placeholder='${placeholder}'>${existingCfg ? escapeHTML(JSON.stringify(existingCfg, null, 2)) : ''}</textarea>
    </div>
    <div class="btn-row">
      <button id="btn-save-fb-config" class="btn btn-primary" type="button">Kaydet &amp; Aktifleştir</button>
      ${existingCfg ? `<button id="btn-clear-fb-config" class="btn btn-danger-soft" type="button">Bağlantıyı Kaldır</button>` : ''}
    </div>
  `;
}

export function renderCityPickerModal(currentCity, currentDistrict = '') {
  const options = TURKEY_CITIES.map(
    (c) => `<option value="${escapeHTML(c.name)}" ${c.name === currentCity ? 'selected' : ''}>${escapeHTML(c.name)}</option>`
  ).join('');
  return `
    <button id="btn-detect-city-modal" class="btn btn-soft btn-block" style="margin-bottom:10px;" type="button">
      🎯 İl &amp; İlçemi Otomatik Algıla
    </button>
    <div class="form-row-2">
      <div class="form-group">
        <label class="form-label" for="modal-city-select">İl (81 İl)</label>
        <select id="modal-city-select" class="form-select">
          ${options}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" for="modal-district-input">İlçe (Opsiyonel)</label>
        <input id="modal-district-input" class="form-input" type="text" maxlength="40" value="${escapeHTML(currentDistrict)}" placeholder="Örn: Kadıköy, Çankaya..." />
      </div>
    </div>
    <button id="btn-save-city" class="btn btn-primary btn-block" type="button">Konumu Kaydet</button>
  `;
}

export function renderBulkPrayerModal(activePrayers, defaultStamp = 'done') {
  const today = getTodayStr();
  const weekAgo = shiftDateISO(today, -6);
  const statusOptions = PRAYER_STATUS_ORDER.map((k) => {
    const st = PRAYER_STATUSES[k];
    return `<option value="${k}" ${defaultStamp === k ? 'selected' : ''}>${st.symbol} ${st.label}</option>`;
  }).join('') + `<option value="clear" ${defaultStamp === 'clear' ? 'selected' : ''}>↺ İşaretleri Temizle</option>`;

  const prayerChecks = activePrayers
    .map(
      (p) => `
      <label class="bulk-check-item">
        <input type="checkbox" class="bulk-prayer-cb" value="${p.key}" checked />
        <span>${p.label}</span>
      </label>`
    )
    .join('');

  return `
    <div class="preset-row" style="margin-bottom:8px;">
      <button class="preset-btn" data-bulk-range="7" type="button">Son 7 Gün</button>
      <button class="preset-btn" data-bulk-range="14" type="button">Son 14 Gün</button>
      <button class="preset-btn" data-bulk-range="30" type="button">Son 30 Gün</button>
      <button class="preset-btn" data-bulk-range="month" type="button">Bu Ay</button>
    </div>
    <div class="form-row-2">
      <div class="form-group">
        <label class="form-label" for="bulk-p-start">Başlangıç Tarihi</label>
        <input id="bulk-p-start" class="form-input" type="date" value="${weekAgo}" />
      </div>
      <div class="form-group">
        <label class="form-label" for="bulk-p-end">Bitiş Tarihi</label>
        <input id="bulk-p-end" class="form-input" type="date" value="${today}" />
      </div>
    </div>
    <div class="form-group">
      <label class="form-label" for="bulk-p-status">Uygulanacak Durum</label>
      <select id="bulk-p-status" class="form-select">${statusOptions}</select>
    </div>
    <div class="form-group">
      <label class="form-label">Vakitler</label>
      <div class="bulk-check-grid">${prayerChecks}</div>
    </div>
    <div class="calc-preview" style="margin-bottom:8px;">
      <div id="bulk-p-preview" class="calc-preview-big">7 Gün × ${activePrayers.length} Vakit</div>
      <div class="calc-preview-sub">Kaza borçları otomatik güncellenir</div>
    </div>
    <button id="btn-apply-bulk-prayer" class="btn btn-primary btn-block" type="button">Toplu İşaretle</button>
  `;
}

export function renderBulkFastModal(defaultStamp = 'kaza') {
  const today = getTodayStr();
  const weekAgo = shiftDateISO(today, -6);
  const statusOptions = FAST_STAMP_ORDER.map((k) => {
    const info = FAST_TYPES[k];
    return `<option value="${k}" ${defaultStamp === k ? 'selected' : ''}>${info.symbol} ${info.label}</option>`;
  }).join('') + `<option value="clear" ${defaultStamp === 'clear' ? 'selected' : ''}>↺ İşaretleri Temizle</option>`;

  return `
    <div class="preset-row" style="margin-bottom:8px;">
      <button class="preset-btn" data-bulk-frange="7" type="button">Son 7 Gün</button>
      <button class="preset-btn" data-bulk-frange="14" type="button">Son 14 Gün</button>
      <button class="preset-btn" data-bulk-frange="30" type="button">30 Gün</button>
      <button class="preset-btn" data-bulk-frange="month" type="button">Bu Ay</button>
    </div>
    <div class="form-row-2">
      <div class="form-group">
        <label class="form-label" for="bulk-f-start">Başlangıç Tarihi</label>
        <input id="bulk-f-start" class="form-input" type="date" value="${weekAgo}" />
      </div>
      <div class="form-group">
        <label class="form-label" for="bulk-f-end">Bitiş Tarihi</label>
        <input id="bulk-f-end" class="form-input" type="date" value="${today}" />
      </div>
    </div>
    <div class="form-group">
      <label class="form-label" for="bulk-f-status">Uygulanacak Durum</label>
      <select id="bulk-f-status" class="form-select">${statusOptions}</select>
    </div>
    <div class="calc-preview" style="margin-bottom:8px;">
      <div id="bulk-f-preview" class="calc-preview-big">7 Gün İşaretlenecek</div>
      <div class="calc-preview-sub">Oruç borcu ve tutulan sayacı otomatik güncellenir</div>
    </div>
    <button id="btn-apply-bulk-fast" class="btn btn-primary btn-block" type="button">Toplu İşaretle</button>
  `;
}

export function renderHatimSettingsModal(group, canDelete = false) {
  const isNew = !group;
  const mode = group?.mode || 'custom';
  const selectedSet = new Set(group?.mode === 'custom' ? group.targetJuz : []);
  const pickerBoxes = Array.from({ length: 30 }, (_, idx) => {
    const n = idx + 1;
    const isSel = selectedSet.has(n);
    return `<button class="yasin-box ${isSel ? 'checked' : ''}" data-pick-juz="${n}" type="button"><span>${n}</span></button>`;
  }).join('');

  return `
    <div class="form-group">
      <label class="form-label" for="hatim-group-name">Grup / Hatim Adı</label>
      <input id="hatim-group-name" class="form-input" type="text" maxlength="50" value="${escapeHTML(group?.name || '')}" placeholder="Örn: Aile Hatim Grubu, İş Arkadaşları..." />
    </div>

    <div class="form-group">
      <label class="form-label">Okuma Şekli</label>
      <div class="segmented">
        <button class="seg-btn ${mode === 'custom' ? 'active' : ''}" data-hmode="custom" type="button">Belirli Cüzler Seç</button>
        <button class="seg-btn ${mode === 'all' ? 'active' : ''}" data-hmode="all" type="button">Tüm Cüzler (1–30)</button>
      </div>
    </div>

    <div id="hatim-custom-juz-wrap" class="${mode === 'custom' ? '' : 'hidden'}" style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span class="form-label">Okuyacağınız Cüzleri Seçin</span>
        <span id="hatim-picked-count" class="badge badge-gold">${selectedSet.size} cüz seçili</span>
      </div>
      <div class="yasin-grid">
        ${pickerBoxes}
      </div>
    </div>

    <div class="form-group">
      <label class="form-label" for="hatim-daily-goal">Günlük Hedef (Cüz)</label>
      <input id="hatim-daily-goal" class="form-input" type="number" min="1" max="30" value="${group?.dailyJuzGoal || 1}" />
    </div>

    <div class="btn-row">
      <button id="btn-save-hatim-group" class="btn btn-primary" type="button">${isNew ? 'Grubu Oluştur' : 'Değişiklikleri Kaydet'}</button>
      ${!isNew && canDelete ? `<button id="btn-delete-hatim-group" class="btn btn-danger-soft" type="button">🗑 Grubu Sil</button>` : ''}
    </div>
  `;
}

export function renderYasinSettingsModal(yasin) {
  return `
    <div class="form-group">
      <label class="form-label" for="yasin-title-input">Yasin Niyeti / Başlık</label>
      <input id="yasin-title-input" class="form-input" type="text" maxlength="60" value="${escapeHTML(yasin.title)}" placeholder="Örn: 41 Yasin-i Şerif, Cuma Yasinleri..." />
    </div>
    <div class="form-row-2">
      <div class="form-group">
        <label class="form-label" for="yasin-target-input">Olması Gereken (Hedef)</label>
        <input id="yasin-target-input" class="form-input" type="number" min="1" max="500" value="${yasin.target || 41}" />
      </div>
      <div class="form-group">
        <label class="form-label" for="yasin-daily-input">Günlük Hedef</label>
        <input id="yasin-daily-input" class="form-input" type="number" min="1" max="100" value="${yasin.dailyGoal || 1}" />
      </div>
    </div>
    <span class="form-hint" style="margin-bottom:8px;">Tahmini bitiş tarihi günlük hedefinize göre otomatik hesaplanır.</span>
    <button id="btn-save-yasin-settings" class="btn btn-primary btn-block" type="button">Yasin Hedefini Kaydet</button>
  `;
}

export function renderAddZikirModal() {
  return `
    <div class="form-group">
      <label class="form-label" for="zikir-new-title">Zikir Adı</label>
      <input id="zikir-new-title" class="form-input" type="text" maxlength="50" placeholder="Örn: Ya Latîf, Hasbünallahu..." />
    </div>
    <div class="form-group">
      <label class="form-label" for="zikir-new-arabic">Arapça Metin (Opsiyonel)</label>
      <input id="zikir-new-arabic" class="form-input" type="text" maxlength="80" placeholder="Örn: يَا لَطِيفُ" />
    </div>
    <div class="form-group">
      <label class="form-label" for="zikir-new-target">Hedef Sayısı</label>
      <input id="zikir-new-target" class="form-input" type="number" min="1" max="10000" value="33" />
    </div>
    <button id="btn-save-zikir" class="btn btn-primary btn-block" type="button">Zikir Ekle</button>
  `;
}

export function renderKazaCalcModal(includeVitir) {
  const activeCount = includeVitir ? 6 : 5;
  return `
    <div class="segmented" style="margin-bottom:10px;">
      <button class="seg-btn active" data-calc-tab="duration" type="button">Süreye Göre</button>
      <button class="seg-btn" data-calc-tab="dates" type="button">Tarihe Göre</button>
    </div>

    <div id="calc-pane-duration">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="calc-years">Yıl</label>
          <input id="calc-years" class="form-input" type="number" min="0" max="80" value="1" />
        </div>
        <div class="form-group">
          <label class="form-label" for="calc-months">Ay</label>
          <input id="calc-months" class="form-input" type="number" min="0" max="11" value="0" />
        </div>
        <div class="form-group">
          <label class="form-label" for="calc-days">Gün</label>
          <input id="calc-days" class="form-input" type="number" min="0" max="365" value="0" />
        </div>
      </div>
    </div>

    <div id="calc-pane-dates" class="hidden">
      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label" for="calc-birth">Doğum Tarihi</label>
          <input id="calc-birth" class="form-input" type="date" />
        </div>
        <div class="form-group">
          <label class="form-label" for="calc-puberty">Buluğ Yaşı</label>
          <input id="calc-puberty" class="form-input" type="number" min="9" max="18" value="12" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="calc-start">Düzenli Namaza Başlama Tarihi</label>
        <input id="calc-start" class="form-input" type="date" value="${getTodayStr()}" />
      </div>
    </div>

    <div class="form-group">
      <label class="form-label" for="calc-exempt">Aylık Muafiyet Günü (Opsiyonel — Kadınlar için)</label>
      <input id="calc-exempt" class="form-input" type="number" min="0" max="15" value="0" />
      <span class="form-hint">Muaf olunan günlerdeki namazlar kaza edilmez; toplam günden otomatik düşülür.</span>
    </div>

    <div class="calc-preview">
      <div id="calc-result-days" class="calc-preview-big">365 Gün</div>
      <div id="calc-result-sub" class="calc-preview-sub">Her vakit için +365 (Toplam ${formatNumber(365 * activeCount)} vakit)</div>
    </div>

    <div class="form-group" style="margin-top:4px;">
      <label class="form-label" for="calc-mode">Uygulama Şekli</label>
      <select id="calc-mode" class="form-select">
        <option value="add">Mevcut borcun üzerine ekle</option>
        <option value="replace">Mevcut borcu bu sayı ile değiştir</option>
      </select>
    </div>

    <button id="btn-apply-kaza-calc" class="btn btn-primary btn-block" type="button">
      Hesaplanan Borcu Kaydet
    </button>
  `;
}

export function renderPrayerAdjustModal(prayer, currentDebt) {
  return `
    <p class="card-subtitle" style="margin:0 0 8px;">
      <strong>${prayer.icon} ${prayer.label}</strong> mevcut borcu: <strong>${formatNumber(currentDebt)}</strong> vakit
    </p>
    <div class="form-group">
      <label class="form-label" for="adjust-amount">Adet</label>
      <input id="adjust-amount" class="form-input" type="number" min="1" max="50000" value="5" />
    </div>
    <div class="btn-row" style="margin-bottom:8px;">
      <button class="btn btn-subtle btn-sm" data-quick-amt="5" type="button">5</button>
      <button class="btn btn-subtle btn-sm" data-quick-amt="10" type="button">10</button>
      <button class="btn btn-subtle btn-sm" data-quick-amt="30" type="button">30</button>
      <button class="btn btn-subtle btn-sm" data-quick-amt="100" type="button">100</button>
    </div>
    <div class="btn-row">
      <button id="btn-adjust-complete" class="btn btn-primary" data-key="${prayer.key}" type="button">✓ Kaza Kıldım (Düş)</button>
      <button id="btn-adjust-add" class="btn btn-soft" data-key="${prayer.key}" type="button">+ Borç Ekle</button>
    </div>
  `;
}

export function renderRecordFastModal(defaultDate) {
  return `
    <div class="form-group">
      <label class="form-label" for="fast-type">Oruç Türü</label>
      <select id="fast-type" class="form-select">
        <option value="kaza">Kaza Orucu (Borçtan 1 gün düşer)</option>
        <option value="ramazan">Ramazan Orucu (Farz)</option>
        <option value="nafile">Nafile Oruç (Pzt/Prş, Şevval, Eyyam-ı Biyd...)</option>
        <option value="adak">Adak Orucu</option>
        <option value="kefaret">Kefaret Orucu (Kefaret borcundan düşer)</option>
      </select>
    </div>
    <div class="form-group">
      <label class="form-label" for="fast-date">Tarih</label>
      <input id="fast-date" class="form-input" type="date" value="${defaultDate || getTodayStr()}" />
    </div>
    <div class="form-group">
      <label class="form-label" for="fast-note">Not (Opsiyonel)</label>
      <input id="fast-note" class="form-input" type="text" maxlength="80" placeholder="Örn: Pazartesi sünneti, 2024 Ramazan kazası..." />
    </div>
    <button id="btn-save-fast" class="btn btn-primary btn-block" type="button">Orucu Kaydet</button>
  `;
}

export function renderFastDebtModal() {
  return `
    <div class="form-group">
      <label class="form-label" for="fast-debt-kind">Borç Türü</label>
      <select id="fast-debt-kind" class="form-select">
        <option value="kaza">Kaza Orucu Borcu</option>
        <option value="kefaret">Kefaret / Adak Borcu</option>
      </select>
    </div>
    <div class="form-group">
      <label class="form-label" for="fast-debt-days">Gün Sayısı</label>
      <input id="fast-debt-days" class="form-input" type="number" min="1" max="5000" value="7" />
    </div>
    <div class="btn-row" style="margin-bottom:8px;">
      <button class="btn btn-subtle btn-sm" data-quick-fast="1" type="button">1 Gün</button>
      <button class="btn btn-subtle btn-sm" data-quick-fast="7" type="button">7 Gün</button>
      <button class="btn btn-subtle btn-sm" data-quick-fast="30" type="button">30 Gün</button>
      <button class="btn btn-subtle btn-sm" data-quick-fast="60" type="button">60 Gün</button>
    </div>
    <div class="form-group">
      <label class="form-label" for="fast-debt-note">Açıklama (Opsiyonel)</label>
      <input id="fast-debt-note" class="form-input" type="text" maxlength="80" placeholder="Örn: 2025 Ramazan yolculuk kazası" />
    </div>
    <button id="btn-save-fast-debt" class="btn btn-primary btn-block" type="button">Oruç Borcu Ekle</button>
  `;
}

export function renderOnboardingModal() {
  return `
    <div style="text-align:center;margin-bottom:10px;">
      <div style="font-size:2rem;margin-bottom:4px;">🌙</div>
      <div style="font-size:1.05rem;font-weight:800;">İbadet Takip'e Hoş Geldiniz</div>
      <p class="form-hint" style="margin:4px 0 0;">Günlük ibadetlerinizi huzurla takip etmeniz için 3 hızlı adım:</p>
    </div>

    <div class="install-step">
      <span class="install-step-num">1</span>
      <div><strong>Vakitler &amp; Kıble:</strong> İl/ilçenizi seçin; günlük 5 vakti tek dokunuşla işaretleyin ve <em>Namaz → Vakitler</em> içinden Kıble pusulasını kullanın.</div>
    </div>
    <div class="install-step">
      <span class="install-step-num">2</span>
      <div><strong>Teheccüt &amp; Hoca:</strong> Haftalık Teheccüt kutucuklarına dokunarak kolayca işaretleyin; Başucu Modu ile seher alarmı kurun veya Hoca eşliğinde namaz kılın.</div>
    </div>
    <div class="install-step">
      <span class="install-step-num">3</span>
      <div><strong>Hatim, Esma &amp; Bulut:</strong> 99 Esmaül Hüsna'yı zikre aktarın, haftalık karnenizi paylaşın ve verilerinizi kaybetmemek için sağ üstten hesabınızı bağlayın.</div>
    </div>

    <div class="btn-row" style="margin-top:12px;">
      <button id="btn-onboarding-city" class="btn btn-soft" type="button">📍 Konum Seç</button>
      <button id="btn-onboarding-start" class="btn btn-primary" type="button">Başlayalım ✓</button>
    </div>
  `;
}

export function renderInstallGuideModal(canDirectInstall) {
  return `
    ${
      canDirectInstall
        ? `<button id="btn-modal-direct-install" class="btn btn-primary btn-block" type="button">📲 Şimdi Tek Tıkla Kur</button>`
        : ''
    }
    <h3 style="margin:6px 0 4px;font-size:0.92rem;">🤖 Android (Chrome)</h3>
    <div class="install-step">
      <span class="install-step-num">1</span>
      <div>Uygulamayı <strong>Google Chrome</strong> ile açın.</div>
    </div>
    <div class="install-step">
      <span class="install-step-num">2</span>
      <div>Sağ üstteki <strong>⋮ (üç nokta)</strong> menüsüne dokunun ve <strong>"Uygulamayı yükle"</strong> veya <strong>"Ana ekrana ekle"</strong> seçeneğini seçin.</div>
    </div>

    <h3 style="margin:10px 0 4px;font-size:0.92rem;">🍎 iPhone / iPad (iOS Safari)</h3>
    <div class="install-step">
      <span class="install-step-num">1</span>
      <div>Uygulamayı <strong>Safari</strong> tarayıcısında açın.</div>
    </div>
    <div class="install-step">
      <span class="install-step-num">2</span>
      <div>Alt ortadaki <strong>Paylaş (⬆)</strong> simgesine dokunun, aşağı kaydırıp <strong>"Ana Ekrana Ekle"</strong> seçeneğine basın.</div>
    </div>
    <div class="install-step">
      <span class="install-step-num">3</span>
      <div>Sağ üstten <strong>"Ekle"</strong> deyin. İbadet Takip artık tam ekran, internetsiz çalışan bir iOS uygulaması olarak ana ekranınızda!</div>
    </div>
  `;
}
