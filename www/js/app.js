// Ana uygulama denetleyicisi: Gezinme, canlı vakit sayacı, zikirmatik, takvim, PWA ve tema

import { store } from './store.js';
import { auth } from './auth.js';
import { getFirebaseConfig, saveCustomFirebaseConfig, clearCustomFirebaseConfig } from './firebase-config.js';
import {
  PRAYER_LIST,
  PRAYER_STATUSES,
  FAST_TYPES,
  getTodayStr,
  shiftDateISO,
  getDateRangeISO,
  getActivePrayers,
  getTodayHeaderTR,
  formatNumber,
  calculateKazaDays,
  calculateKazaDaysByDates,
  triggerHaptic,
  isIOSDevice,
  isStandaloneMode,
  isCapacitorNative
} from './utils.js';
import { getNextPrayerCountdown, findNearestCity, getTahajjudInfo, getKuslukInfo, calculateQiblaBearing } from './prayerTimes.js';
import { GUIDE_PRAYERS, getSurahAudioUrl, buildPrayerSteps, hocaVoice } from './prayerGuide.js';
import {
  requestReminderPermission,
  sendSweetNotification,
  checkAndFirePrayerReminder,
  checkAndFireTeheccutReminder,
  checkAndFireKuslukReminder,
  sendTeheccutNotification,
  sendKuslukNotification,
  buildSampleSweetReminder,
  updateLockScreenPrayerBar,
  clearLockScreenPrayerBar
} from './reminders.js';
import {
  TEHECCUT_SERIES_TARGETS,
  buildTeheccutNotification,
  downloadTeheccutICS,
  teheccutAlarm,
  normalizeTeheccutTone,
  saveCustomTeheccutAudio,
  getCustomTeheccutAudioMeta,
  clearCustomTeheccutAudio,
  saveCustomSpokenWakeAudio,
  clearCustomSpokenWakeAudio,
  getNextTeheccutBlessing,
  buildWeeklySeriesMotivation,
  generateTeheccutCertificatePNG
} from './teheccut.js';
import {
  KUSLUK_SPOKEN_SCRIPTS,
  buildKuslukNotification,
  downloadKuslukICS
} from './kusluk.js';
import {
  DEFAULT_WIDGET_CONFIG,
  WIDGET_CATALOG,
  mergeWidgetConfig,
  buildWidgetSnapshot,
  generateLockScreenWallpaper,
  triggerBlobDownload,
  applyLockWallpaperNative,
  canShareWallpaperFile,
  shareLockWallpaperFile
} from './widgetStudio.js';
import { getHijriDate, ESMAUL_HUSNA } from './islamic.js';
import { HuzurAudioController, fetchJuzData } from './huzur.js';
import {
  ILAHI_COLLECTIONS,
  fetchArchiveItemTracks,
  searchIlahisArchive,
  downloadIlahiTrack,
  getOfflineIlahiPlaybackUrl,
  removeOfflineIlahiCache
} from './ilahi.js';
import {
  renderDashboard,
  renderNamaz,
  renderOruc,
  renderZikir,
  renderMore,
  renderLiveLockScreenOverlay,
  renderApplyLockScreenModal,
  renderTeheccutNightstand,
  renderTeheccutBlessingModal,
  renderTeheccutSeriesCelebrationModal,
  renderAuthModal,
  renderProfileModal,
  renderFirebaseSetupModal,
  renderCityPickerModal,
  renderBulkPrayerModal,
  renderBulkFastModal,
  renderHatimSettingsModal,
  renderYasinSettingsModal,
  renderAddZikirModal,
  renderKazaCalcModal,
  renderPrayerAdjustModal,
  renderRecordFastModal,
  renderFastDebtModal,
  renderOnboardingModal,
  renderInstallGuideModal,
  renderEsmaGridHTML
} from './ui.js';

const TAB_TITLES = {
  dashboard: 'İbadet Takip',
  namaz: 'Namaz',
  oruc: 'Oruç Takibi',
  zikir: 'Hatim, Yasin & Zikir',
  more: 'İstatistik & Ayarlar'
};

const nowInit = new Date();
const appState = {
  tab: 'dashboard',
  namazSubTab: 'matrix', // 'matrix' | 'kaza' | 'vakitler'
  kuranSubTab: 'hatim', // 'hatim' | 'yasin' | 'zikir' | 'esma' | 'ruh'
  huzurSubTab: 'kesfet', // 'kesfet' | 'kuran' | 'dua' | 'kissalar'
  hatimFilter: 'all', // 'all' | 'remaining' | 'done'
  esmaQuery: '',
  huzurAudioState: {
    playMode: 'surah',
    currentSurahId: store.state.huzur?.activeSurahId || 'insirah',
    juzNum: store.state.huzur?.activeJuz || 1,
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
  },
  juzReader: {
    juzNum: store.state.huzur?.activeJuz || 1,
    loading: false,
    error: '',
    data: null,
    surahFilter: 'all',
    page: 0
  },
  ilahi: {
    collectionId: 'muziksiz',
    query: '',
    loading: false,
    error: '',
    tracks: [],
    downloadingIds: {}
  },
  qibla: {
    active: false,
    heading: null,
    status: '',
    alignedNotified: false
  },
  moreSubTab: 'stats', // 'stats' | 'holy' | 'widgets' | 'settings'
  widget: {
    customImageUrl: null,
    studioTab: 'widgets',
    selectedSlot: null,
    generating: false,
    liveLockScreenActive: false,
    _suppressClick: false
  },
  teheccut: {
    quoteOffset: 0,
    heartMsgOffset: 0,
    spokenWakeOffset: 0,
    blessingSeed: 0,
    previewKind: 'wake_call',
    nightstandActive: false,
    alarmRinging: false,
    lastTriggeredWakeMs: 0,
    recordingVoice: false,
    recordingSec: 0
  },
  kusluk: {
    quoteOffset: 0,
    spokenWakeOffset: 0,
    previewKind: 'kusluk_call'
  },
  calYear: nowInit.getFullYear(),
  calMonth: nowInit.getMonth(),
  dashboardDate: getTodayStr(),
  dashboardEdit: false,
  matrixEndDate: getTodayStr(),
  activeStamp: 'done', // 'done' | 'kaza_done' | 'missed' | 'mosque' | 'sunnah' | 'exempt' | 'clear'
  activeFastStamp: 'kaza', // 'ramazan' | 'kaza' | 'debt' | 'nafile' | 'adak' | 'kefaret' | 'clear'
  quoteOffset: 0,
  guide: {
    prayerKey: 'sabah',
    gender: store.state.settings.guideGender || 'erkek',
    reciterId: store.state.settings.guideReciter || 'maher',
    rate: Number(store.state.settings.guideRate) || 1.05,
    muted: Boolean(store.state.settings.guideMuted),
    voiceURI: 'auto',
    activeOption: null,
    steps: [],
    stepIndex: 0,
    playing: false
  },
  deferredPrompt: null,
  toastTimer: null
};

// DOM Referansları
const mainEl = document.getElementById('main-content');
const headerTitleEl = document.getElementById('header-title');
const headerSubtitleEl = document.getElementById('header-subtitle');
const undoHeaderBtn = document.getElementById('btn-undo-header');
const accountHeaderBtn = document.getElementById('btn-account-header');
const accountBtnContent = document.getElementById('account-btn-content');
const installHeaderBtn = document.getElementById('btn-install-header');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitleEl = document.getElementById('modal-title');
const modalBodyEl = document.getElementById('modal-body');
const modalCloseBtn = document.getElementById('modal-close');
const toastEl = document.getElementById('toast');
const toastTextEl = document.getElementById('toast-text');
const toastUndoBtn = document.getElementById('toast-undo');
const importInput = document.getElementById('import-file-input');
const teheccutAudioInput = document.getElementById('teheccut-audio-input');
const widgetBgInput = document.createElement('input');
widgetBgInput.type = 'file';
widgetBgInput.accept = 'image/*';
widgetBgInput.className = 'hidden';
document.body.appendChild(widgetBgInput);

let _prevHuzurAudioKey = '';
const huzurAudio = new HuzurAudioController((audioState) => {
  appState.huzurAudioState = audioState;
  const key = `${audioState.playMode}|${audioState.currentSurahId}|${audioState.juzNum}|${audioState.juzAyahNumber}|${audioState.ilahiTrackId}|${audioState.isPlaying}|${audioState.isLoading}|${audioState.error}|${audioState.natureId}`;
  if (audioState.currentSurahId && store.state.huzur?.activeSurahId !== audioState.currentSurahId) {
    store.setHuzurSurah(audioState.currentSurahId);
  }
  if (
    audioState.playMode === 'juz' &&
    appState.juzReader.surahFilter === 'all' &&
    appState.juzReader.juzNum === audioState.juzNum
  ) {
    const autoPage = Math.floor((audioState.juzAyahIndex || 0) / 30);
    if (autoPage !== appState.juzReader.page && audioState.isPlaying) {
      appState.juzReader.page = autoPage;
    }
  }
  if (key !== _prevHuzurAudioKey) {
    _prevHuzurAudioKey = key;
    if (
      appState.tab === 'zikir' &&
      appState.kuranSubTab === 'ruh' &&
      (appState.huzurSubTab === 'kuran' || appState.huzurSubTab === 'ilahi')
    ) {
      render();
    }
    return;
  }
  // Yalnızca zaman çubuğunu yeniden render etmeden güncelle
  const fill = mainEl.querySelector('.huzur-audio-fill');
  const timesEl = mainEl.querySelector('.huzur-audio-times');
  if (fill) {
    const pct = audioState.duration > 0 ? Math.min(100, Math.round((audioState.currentTime / audioState.duration) * 100)) : 0;
    fill.style.width = `${pct}%`;
  }
  if (timesEl && timesEl.children.length >= 2) {
    const fmt = (sec) => {
      const s = Math.max(0, Math.floor(Number(sec) || 0));
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };
    timesEl.children[0].textContent = fmt(audioState.currentTime);
    timesEl.children[1].textContent = audioState.duration > 0 ? fmt(audioState.duration) : '--:--';
  }
});

async function loadJuzForReader(juzNum = appState.juzReader.juzNum || 1) {
  const n = Math.max(1, Math.min(30, Number(juzNum) || 1));
  const keepSameData = appState.juzReader.data && appState.juzReader.data.juz === n;
  appState.juzReader.juzNum = n;
  appState.juzReader.surahFilter = 'all';
  appState.juzReader.page = 0;
  appState.juzReader.error = '';
  store.setHuzurJuz(n);

  if (keepSameData) {
    appState.juzReader.loading = false;
    huzurAudio.setJuzQueue(n, appState.juzReader.data.ayahs);
    render();
    return;
  }

  appState.juzReader.loading = true;
  render();
  try {
    const data = await fetchJuzData(n);
    if (appState.juzReader.juzNum !== n) return;
    appState.juzReader.data = data;
    appState.juzReader.loading = false;
    appState.juzReader.error = '';
    huzurAudio.setJuzQueue(n, data.ayahs);
    render();
  } catch (err) {
    if (appState.juzReader.juzNum !== n) return;
    appState.juzReader.loading = false;
    appState.juzReader.error = err?.message || 'Cüz yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.';
    render();
  }
}

async function loadIlahiCollection(collectionId = 'muziksiz') {
  appState.ilahi.collectionId = collectionId;
  appState.ilahi.query = '';
  appState.ilahi.error = '';

  if (collectionId === 'downloaded') {
    appState.ilahi.loading = false;
    const saved = store.state.huzur?.downloadedIlahis || [];
    huzurAudio.setIlahiQueue(saved);
    render();
    return;
  }

  const col = ILAHI_COLLECTIONS.find((c) => c.id === collectionId) || ILAHI_COLLECTIONS[0];
  appState.ilahi.loading = true;
  render();
  try {
    const tracks = await fetchArchiveItemTracks(col.archiveId, col.artist, 35);
    if (appState.ilahi.collectionId !== collectionId) return;
    appState.ilahi.tracks = tracks;
    appState.ilahi.loading = false;
    huzurAudio.setIlahiQueue(tracks);
    render();
  } catch (err) {
    if (appState.ilahi.collectionId !== collectionId) return;
    appState.ilahi.loading = false;
    appState.ilahi.error = err?.message || 'İlahi arşivi yüklenemedi.';
    render();
  }
}

async function runIlahiSearch(queryStr) {
  const q = String(queryStr || '').trim();
  if (!q) {
    return loadIlahiCollection(appState.ilahi.collectionId === 'search' ? 'muziksiz' : appState.ilahi.collectionId);
  }
  appState.ilahi.collectionId = 'search';
  appState.ilahi.query = q;
  appState.ilahi.loading = true;
  appState.ilahi.error = '';
  render();
  try {
    const tracks = await searchIlahisArchive(q);
    if (appState.ilahi.query !== q) return;
    appState.ilahi.tracks = tracks;
    appState.ilahi.loading = false;
    huzurAudio.setIlahiQueue(tracks);
    render();
  } catch (err) {
    if (appState.ilahi.query !== q) return;
    appState.ilahi.loading = false;
    appState.ilahi.error = err?.message || 'Arama sırasında bağlantı hatası oluştu.';
    render();
  }
}

const nightstandEl = document.createElement('div');
nightstandEl.id = 'nightstand-overlay';
nightstandEl.className = 'hidden';
document.body.appendChild(nightstandEl);

const liveLockEl = document.createElement('div');
liveLockEl.id = 'live-lock-overlay';
liveLockEl.className = 'hidden';
document.body.appendChild(liveLockEl);

// Tema Uygulama
function applyTheme(theme) {
  let effective = theme;
  if (theme === 'system') {
    effective = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', effective);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', effective === 'dark' ? '#09131E' : '#0D1B2A');
  }
}

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (store.state.settings.theme === 'system') {
    applyTheme('system');
  }
});

// Toast Bildirim
function showToast(message, showUndo = false) {
  toastTextEl.textContent = message;
  toastUndoBtn.classList.toggle('hidden', !(showUndo && store.canUndo()));
  toastEl.classList.remove('hidden');

  if (appState.toastTimer) clearTimeout(appState.toastTimer);
  appState.toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 4000);
}

// Modal Yönetimi
function openModal(title, html, onOpen) {
  modalTitleEl.textContent = title;
  modalBodyEl.innerHTML = html;
  modalOverlay.classList.remove('hidden');
  if (typeof onOpen === 'function') onOpen();
}

function closeModal() {
  modalOverlay.classList.add('hidden');
  modalBodyEl.innerHTML = '';
}

modalCloseBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Ana Render
function render() {
  const state = store.state;
  const summary = store.getSummary();
  const hijri = getHijriDate(new Date());

  applyTheme(state.settings.theme);
  headerTitleEl.textContent = TAB_TITLES[appState.tab] || 'İbadet Takip';
  headerSubtitleEl.textContent = hijri.formatted
    ? `${getTodayHeaderTR()} • ${hijri.formatted}`
    : getTodayHeaderTR();
  undoHeaderBtn.disabled = !store.canUndo();

  // Üst Hesap Butonu Güncelleme
  if (auth.user) {
    accountHeaderBtn.classList.add('signed-in');
    accountBtnContent.innerHTML = auth.user.photoURL
      ? `<img src="${auth.user.photoURL}" alt="" /><span class="sync-dot ${auth.user.isCloud ? '' : 'local'}"></span>`
      : `<span>${auth.getInitials()}</span><span class="sync-dot ${auth.user.isCloud ? '' : 'local'}"></span>`;
  } else {
    accountHeaderBtn.classList.remove('signed-in');
    accountBtnContent.textContent = 'Giriş';
  }

  const canInstall = Boolean(appState.deferredPrompt) || (isIOSDevice() && !isStandaloneMode());
  installHeaderBtn.classList.toggle('hidden', !canInstall);

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === appState.tab);
  });

  switch (appState.tab) {
    case 'dashboard':
      mainEl.innerHTML = renderDashboard(state, summary, {
        showInstallBanner: canInstall,
        quoteOffset: appState.quoteOffset,
        dashboardDate: appState.dashboardDate,
        activeStamp: appState.activeStamp,
        dashboardEdit: appState.dashboardEdit,
        allZikirs: store.getAllZikirs()
      });
      break;
    case 'namaz':
      mainEl.innerHTML = renderNamaz(state, summary, {
        namazSubTab: appState.namazSubTab,
        matrixEndDate: appState.matrixEndDate,
        activeStamp: appState.activeStamp,
        guideState: appState.guide,
        teheccutState: appState.teheccut,
        kuslukState: appState.kusluk,
        qiblaState: appState.qibla
      });
      break;
    case 'oruc':
      mainEl.innerHTML = renderOruc(state, summary, {
        calYear: appState.calYear,
        calMonth: appState.calMonth,
        activeFastStamp: appState.activeFastStamp
      });
      break;
    case 'zikir':
      mainEl.innerHTML = renderZikir(state, store.getAllZikirs(), {
        kuranSubTab: appState.kuranSubTab,
        hatimFilter: appState.hatimFilter,
        esmaQuery: appState.esmaQuery,
        huzurSubTab: appState.huzurSubTab,
        huzurAudioState: appState.huzurAudioState,
        juzReader: appState.juzReader,
        ilahiState: appState.ilahi
      });
      break;
    case 'more':
      mainEl.innerHTML = renderMore(state, summary, {
        moreSubTab: appState.moreSubTab,
        authState: auth,
        widgetState: appState.widget,
        weeklyReport: store.getWeeklyReport()
      });
      break;
  }

  if (appState.teheccut.nightstandActive) {
    nightstandEl.innerHTML = renderTeheccutNightstand(state, appState.teheccut);
    nightstandEl.classList.remove('hidden');
  } else {
    nightstandEl.classList.add('hidden');
    nightstandEl.innerHTML = '';
  }

  if (appState.widget.liveLockScreenActive) {
    liveLockEl.innerHTML = renderLiveLockScreenOverlay(state, summary, appState.widget);
    liveLockEl.classList.remove('hidden');
  } else {
    liveLockEl.classList.add('hidden');
    liveLockEl.innerHTML = '';
  }
}

// Canlı Geri Sayım (1 saniyede bir sayaçları, hatırlatmaları, Stüdyoyu ve Canlı Kilit Ekranını günceller)
let lastReminderCheckMin = -1;
function runMinuteReminderChecks() {
  const s = store.state.settings;
  checkAndFirePrayerReminder(s, () => {
    teheccutAlarm.playPhrase('mescid_can', 0.36);
  });
  checkAndFireTeheccutReminder(s, store.getSummary());
  checkAndFireKuslukReminder(s, store.getSummary());
  if (s.lockScreenBar) {
    updateLockScreenPrayerBar(s, store.getSummary(), store.state);
  }
}

setInterval(() => {
  const now = new Date();
  const s = store.state.settings;
  const minuteChanged = now.getMinutes() !== lastReminderCheckMin;
  if (minuteChanged) {
    lastReminderCheckMin = now.getMinutes();
    runMinuteReminderChecks();
  }
  const cdEl = document.getElementById('live-countdown');
  if (cdEl) {
    const info = getNextPrayerCountdown(now, s.city, s.district, s.customCoords);
    cdEl.textContent = info.countdownStr;
    const lblEl = document.getElementById('live-next-label');
    if (lblEl) {
      lblEl.textContent = `${info.next.label} vaktine kalan`;
    }
  }

  const studioClk = document.getElementById('lock-studio-clock');
  const liveClk = document.getElementById('live-lock-clock');
  if (studioClk || liveClk) {
    const snap = buildWidgetSnapshot({ state: store.state, settings: s, summary: store.getSummary(), now });
    if (studioClk) {
      studioClk.textContent = snap.clockStr;
      const studioInline = document.getElementById('lock-studio-inline');
      if (studioInline) studioInline.textContent = snap.inlineText;
      if (minuteChanged && appState.tab === 'more' && appState.moreSubTab === 'widgets' && !widgetDrag) {
        render();
      }
    }
    if (liveClk && appState.widget.liveLockScreenActive) {
      liveClk.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      const liveInline = document.getElementById('live-lock-inline');
      if (liveInline) liveInline.textContent = snap.inlineText;
      if (minuteChanged) {
        liveLockEl.innerHTML = renderLiveLockScreenOverlay(store.state, store.getSummary(), appState.widget);
      }
    }
  }

  const tehCdEl = document.getElementById('teheccut-live-cd');
  if (tehCdEl || appState.teheccut.nightstandActive) {
    const tInfo = getTahajjudInfo(now, s.city, s.district, s.customCoords, s.teheccutWakeMode || 'last_third');
    if (tehCdEl) {
      tehCdEl.textContent = tInfo.isWakeWindow ? tInfo.countdownToImsakStr : tInfo.countdownToWakeStr;
    }
    if (appState.teheccut.nightstandActive) {
      // Uyanış dakikasına tam ulaşıldıysa yumuşak alarmı başlat
      const diffFromWakeMs = now.getTime() - tInfo.targetWakeMs;
      let ringingJustStarted = false;
      if (
        diffFromWakeMs >= 0 &&
        diffFromWakeMs <= 60000 &&
        !appState.teheccut.alarmRinging &&
        appState.teheccut.lastTriggeredWakeMs !== tInfo.targetWakeMs
      ) {
        appState.teheccut.alarmRinging = true;
        appState.teheccut.lastTriggeredWakeMs = tInfo.targetWakeMs;
        ringingJustStarted = true;
        teheccutAlarm.startRinging(s.teheccutTone || 'cennet_davet', {
          spokenWake: s.teheccutSpokenWake !== false,
          voiceURI: s.teheccutVoiceURI || 'auto'
        });
        const n = buildTeheccutNotification('wake_call', s, store.getSummary());
        sendTeheccutNotification(n.title, n.body, true);
      }

      if (ringingJustStarted) {
        nightstandEl.innerHTML = renderTeheccutNightstand(store.state, appState.teheccut);
      } else {
        const clockEl = document.getElementById('nightstand-clock');
        const cdEl = document.getElementById('nightstand-cd');
        const subEl = document.getElementById('nightstand-sub');
        if (clockEl) {
          clockEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        }
        if (cdEl) {
          cdEl.textContent = tInfo.isWakeWindow ? `İmsak'a ${tInfo.countdownToImsakStr}` : tInfo.countdownToWakeStr;
        }
        if (subEl) {
          subEl.textContent = `Hedef uyanış: ${tInfo.targetWakeStr} (${tInfo.locationLabel}) • İmsak: ${tInfo.nightEndStr}`;
        }
      }
    }
  }

  const kusCdEl = document.getElementById('kusluk-live-cd');
  if (kusCdEl) {
    const kInfo = getKuslukInfo(now, s.city, s.district, s.customCoords, s.kuslukWakeMode || 'optimal');
    kusCdEl.textContent = kInfo.isInKusluk ? kInfo.countdownToEndStr : kInfo.countdownToWakeStr;
    const kusSubEl = document.getElementById('kusluk-live-sub');
    if (kusSubEl) {
      kusSubEl.textContent = kInfo.isInKusluk
        ? `Öğle kerahetine (${kInfo.kuslukEndStr}) kalan süre • Güneş ${kInfo.sunriseStr}`
        : `${kInfo.targetWakeStr} hedef Kuşluk saatine kalan (${kInfo.locationLabel})`;
    }
  }
}, 1000);

function stopGuideVoice() {
  hocaVoice.stop();
  appState.guide.playing = false;
}

function playCurrentGuideStep() {
  const g = appState.guide;
  if (!g.activeOption || !g.steps[g.stepIndex]) return;
  g.playing = true;
  render();
  const step = g.steps[g.stepIndex];
  hocaVoice.speakStep(step, {
    muted: g.muted,
    rate: g.rate,
    voiceURI: g.voiceURI,
    onEnd: () => {
      if (!g.playing) return;
      if (g.stepIndex < g.steps.length - 1) {
        g.stepIndex++;
        playCurrentGuideStep();
      } else {
        g.playing = false;
        triggerHaptic(store.state.settings.haptics, 30);
        render();
      }
    }
  });
}

function setTab(tab) {
  if (!TAB_TITLES[tab]) return;
  if (tab !== 'namaz') stopGuideVoice();
  appState.tab = tab;
  window.scrollTo({ top: 0, behavior: 'instant' });
  render();
}

// Alt Gezinme
document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    triggerHaptic(store.state.settings.haptics, 8);
    setTab(btn.dataset.tab);
  });
});

// Geri Al
function handleUndo() {
  const undone = store.undo();
  if (undone) {
    triggerHaptic(store.state.settings.haptics, 16);
    showToast(`Geri alındı: ${undone}`, false);
  }
}

undoHeaderBtn.addEventListener('click', handleUndo);
toastUndoBtn.addEventListener('click', handleUndo);

// --- HESAP / GİRİŞ / PROFİL MODALLARI ---

function openFirebaseSetup() {
  openModal('Google Bulut (Firebase) Bağlantısı', renderFirebaseSetupModal(getFirebaseConfig()), () => {
    document.getElementById('btn-save-fb-config').addEventListener('click', async () => {
      try {
        const raw = document.getElementById('fb-config-json').value.trim();
        const parsed = JSON.parse(raw);
        saveCustomFirebaseConfig(parsed);
        closeModal();
        showToast('Firebase kaydedildi! Bulut bağlantısı başlatılıyor...');
        await auth.init({
          onCloudDataLoaded: (cloudData) => {
            store.replaceFromCloud(cloudData);
          },
          onSessionChange: (user, opts) => {
            store.switchProfile(user?.uid || null, opts);
          }
        });
        openAuthModal('login');
      } catch (e) {
        showToast(e.message || 'Geçerli bir JSON formatı girin.');
      }
    });

    const clearBtn = document.getElementById('btn-clear-fb-config');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        clearCustomFirebaseConfig();
        closeModal();
        showToast('Firebase bağlantısı kaldırıldı.');
        render();
      });
    }
  });
}

function openAuthModal(initialMode = 'login') {
  let mode = initialMode;
  openModal('Hesap & Giriş', renderAuthModal(mode, auth.isCloudReady), () => {
    const errBox = document.getElementById('auth-error-box');
    const nameGroup = document.getElementById('auth-name-group');
    const forgotWrap = document.getElementById('auth-forgot-wrap');
    const submitBtn = document.getElementById('btn-auth-submit');
    const googleBtn = document.getElementById('btn-google-signin');
    const emailInput = document.getElementById('auth-email');
    const passInput = document.getElementById('auth-password');
    const togglePassBtn = document.getElementById('btn-toggle-pass');

    const showErr = (msg) => {
      errBox.textContent = msg;
      errBox.classList.remove('hidden');
    };

    modalBodyEl.querySelectorAll('[data-auth-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.authTab;
        modalBodyEl.querySelectorAll('[data-auth-tab]').forEach((b) => b.classList.toggle('active', b === btn));
        nameGroup.classList.toggle('hidden', mode !== 'register');
        if (forgotWrap) forgotWrap.style.display = mode === 'register' ? 'none' : '';
        submitBtn.textContent = mode === 'register' ? 'Hesap Oluştur' : 'Giriş Yap';
        errBox.classList.add('hidden');
      });
    });

    if (togglePassBtn) {
      togglePassBtn.addEventListener('click', () => {
        const show = passInput.type === 'password';
        passInput.type = show ? 'text' : 'password';
        togglePassBtn.textContent = show ? 'Gizle' : 'Göster';
      });
    }

    if (googleBtn) {
      googleBtn.addEventListener('click', async () => {
        errBox.classList.add('hidden');
        googleBtn.disabled = true;
        try {
          const fbUser = await auth.signInWithGoogle();
          if (fbUser) {
            closeModal();
            showToast('Google hesabınızla giriş yapıldı ✓');
          }
        } catch (err) {
          if (err?.code === 'FIREBASE_NOT_CONFIGURED') {
            openFirebaseSetup();
          } else {
            showErr(err?.message || 'Google ile giriş başarısız oldu.');
          }
        } finally {
          googleBtn.disabled = false;
        }
      });
    }

    const forgotBtn = document.getElementById('btn-auth-forgot');
    if (forgotBtn) {
      forgotBtn.addEventListener('click', async () => {
        errBox.classList.add('hidden');
        try {
          await auth.resetPassword(emailInput.value);
          showToast('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi ✉️');
        } catch (err) {
          showErr(err?.message || 'Şifre sıfırlanamadı.');
        }
      });
    }

    const doSubmit = async () => {
      errBox.classList.add('hidden');
      const name = document.getElementById('auth-name')?.value || '';
      const email = emailInput.value;
      const password = passInput.value;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Lütfen bekleyin...';
      try {
        if (mode === 'register') {
          await auth.registerWithEmail({ name, email, password });
          if (auth.user?.isCloud) await auth.pushToCloud(store.state);
          closeModal();
          showToast('Hesabınız oluşturuldu ve verileriniz bağlandı ✓');
        } else {
          await auth.loginWithEmail({ email, password });
          closeModal();
          showToast(`Hoş geldiniz, ${auth.user?.name || ''}!`);
        }
      } catch (err) {
        showErr(err?.message || 'İşlem tamamlanamadı.');
        submitBtn.disabled = false;
        submitBtn.textContent = mode === 'register' ? 'Hesap Oluştur' : 'Giriş Yap';
      }
    };

    submitBtn.addEventListener('click', doSubmit);
    passInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doSubmit();
    });
  });
}

function openProfileModal() {
  if (!auth.user) {
    openAuthModal('login');
    return;
  }
  openModal('Hesabım', renderProfileModal(auth), () => {
    const syncBtn = document.getElementById('btn-modal-sync-now');
    if (syncBtn) {
      syncBtn.addEventListener('click', async () => {
        const ok = await auth.pushToCloud(store.state);
        closeModal();
        showToast(
          ok
            ? 'Verileriniz buluta senkronize edildi ☁️'
            : `Bulut kaydı başarısız (${auth.cloudErrorCode || 'hata'}) — veriler cihazda saklanıyor.`
        );
      });
    }
    const connectBtn = document.getElementById('btn-modal-connect-cloud');
    if (connectBtn) connectBtn.addEventListener('click', openFirebaseSetup);

    document.getElementById('btn-modal-export').addEventListener('click', () => {
      const blob = new Blob([store.exportJSON()], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ibadet-takip-yedek-${getTodayStr()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Yedek dosyası indirildi.');
    });

    document.getElementById('btn-modal-logout').addEventListener('click', async () => {
      await auth.logout();
      closeModal();
      showToast('Hesaptan çıkış yapıldı; verileriniz hesabınızda güvende.');
    });
  });
}

accountHeaderBtn.addEventListener('click', openProfileModal);

// PWA Kurulum Akışı
async function triggerInstallFlow() {
  if (appState.deferredPrompt) {
    appState.deferredPrompt.prompt();
    const { outcome } = await appState.deferredPrompt.userChoice;
    appState.deferredPrompt = null;
    if (outcome === 'accepted') {
      showToast('Uygulama telefonunuza kuruluyor!');
    }
    render();
  } else {
    openModal('Telefona Kurulum', renderInstallGuideModal(false));
  }
}

installHeaderBtn.addEventListener('click', triggerInstallFlow);

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  appState.deferredPrompt = e;
  render();
});

window.addEventListener('appinstalled', () => {
  appState.deferredPrompt = null;
  showToast('İbadet Takip ana ekrana kuruldu!');
  render();
});

// Otomatik İl & İlçe Algılama (GPS + Ters Coğrafi Kodlama + Çevrimdışı 81 İl Yedeği)
function detectUserCity(silent = false) {
  if (!('geolocation' in navigator)) {
    if (!silent) showToast('Tarayıcınız konum algılamayı desteklemiyor.');
    return;
  }
  if (!silent) showToast('İl ve ilçeniz algılanıyor...');
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const fallbackCity = findNearestCity(lat, lng);
      let cityName = fallbackCity.name;
      let districtName = '';

      try {
        const res = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=tr`
        );
        if (res.ok) {
          const geo = await res.json();
          const rawProv = (geo.principalSubdivision || '').replace(/\s*İli$/i, '').trim();
          const rawDist = (geo.locality || geo.city || '').trim();
          if (rawProv) {
            // 81 il listesiyle eşleştir, yoksa ham il adını kullan
            const matched = findNearestCity(lat, lng);
            cityName = matched?.name || rawProv;
          }
          if (rawDist && rawDist.toLowerCase() !== cityName.toLowerCase()) {
            districtName = rawDist;
          }
        }
      } catch {
        // Çevrimdışıysa en yakın il koordinatını kullan
      }

      store.updateSettings({
        city: cityName,
        district: districtName,
        customCoords: { lat, lng },
        cityAutoDetected: true
      });
      const label = districtName ? `${cityName} / ${districtName}` : cityName;
      if (!silent || districtName || cityName !== 'İstanbul') {
        showToast(`Konum algılandı: ${label}`);
      }
    },
    () => {
      if (!silent) showToast('Konum izni verilmedi; il ve ilçeyi manuel seçebilirsiniz.');
    },
    { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
  );
}

// Şehir & İlçe Seçici Modalı
function openCityPicker() {
  openModal('Konum Seçimi', renderCityPickerModal(store.state.settings.city, store.state.settings.district), () => {
    document.getElementById('btn-detect-city-modal').addEventListener('click', () => {
      closeModal();
      detectUserCity(false);
    });
    document.getElementById('btn-save-city').addEventListener('click', () => {
      const city = document.getElementById('modal-city-select').value;
      const district = (document.getElementById('modal-district-input').value || '').trim();
      store.updateSettings({ city, district, customCoords: null, cityAutoDetected: true });
      closeModal();
      showToast(`Namaz vakitleri ${district ? `${city} / ${district}` : city} için güncellendi.`);
    });
  });
}

// Özel Zikir Ekleme Modalı
function openAddZikir() {
  openModal('Yeni Zikir Ekle', renderAddZikirModal(), () => {
    document.getElementById('btn-save-zikir').addEventListener('click', () => {
      const title = document.getElementById('zikir-new-title').value;
      const arabic = document.getElementById('zikir-new-arabic').value;
      const target = document.getElementById('zikir-new-target').value;
      const added = store.addCustomZikir({ title, arabic, target });
      if (!added) {
        showToast('Lütfen bir zikir adı yazın.');
        return;
      }
      closeModal();
      showToast(`"${added.title}" eklendi.`);
    });
  });
}

// Kaza Hesaplayıcı Modalı
function openKazaCalc() {
  const includeVitir = store.state.settings.includeVitir;
  const activeCount = includeVitir ? 6 : 5;
  let calcTab = 'duration';

  openModal('Kaza Namazı Hesaplayıcı', renderKazaCalcModal(includeVitir), () => {
    const paneDur = document.getElementById('calc-pane-duration');
    const paneDates = document.getElementById('calc-pane-dates');
    const resDays = document.getElementById('calc-result-days');
    const resSub = document.getElementById('calc-result-sub');

    const compute = () => {
      const exempt = Number(document.getElementById('calc-exempt').value) || 0;
      let days = 0;
      if (calcTab === 'duration') {
        days = calculateKazaDays({
          years: document.getElementById('calc-years').value,
          months: document.getElementById('calc-months').value,
          days: document.getElementById('calc-days').value,
          exemptDaysPerMonth: exempt
        });
      } else {
        days = calculateKazaDaysByDates({
          birthDateStr: document.getElementById('calc-birth').value,
          pubertyAge: document.getElementById('calc-puberty').value,
          startDateStr: document.getElementById('calc-start').value,
          exemptDaysPerMonth: exempt
        });
      }
      resDays.textContent = `${formatNumber(days)} Gün`;
      resSub.textContent = `Her vakit için ${formatNumber(days)} (Toplam ${formatNumber(days * activeCount)} vakit)`;
      return days;
    };

    modalBodyEl.querySelectorAll('[data-calc-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        calcTab = btn.dataset.calcTab;
        modalBodyEl.querySelectorAll('[data-calc-tab]').forEach((b) => b.classList.toggle('active', b === btn));
        paneDur.classList.toggle('hidden', calcTab !== 'duration');
        paneDates.classList.toggle('hidden', calcTab !== 'dates');
        compute();
      });
    });

    modalBodyEl.querySelectorAll('input').forEach((inp) => inp.addEventListener('input', compute));
    compute();

    document.getElementById('btn-apply-kaza-calc').addEventListener('click', () => {
      const days = compute();
      const mode = document.getElementById('calc-mode').value;
      if (days <= 0 && mode === 'add') {
        showToast('Lütfen geçerli bir süre veya tarih girin.');
        return;
      }
      store.addBulkPrayerDebt(days, mode);
      triggerHaptic(store.state.settings.haptics, 20);
      closeModal();
      showToast(
        mode === 'replace'
          ? `Borç ${formatNumber(days)} gün olarak güncellendi.`
          : `Tüm vakitlere +${formatNumber(days)} gün borç eklendi.`,
        true
      );
    });
  });
}

// Vakit Toplu Düzenleme Modalı
function openPrayerAdjust(key) {
  const prayer = PRAYER_LIST.find((p) => p.key === key);
  if (!prayer) return;
  const currentDebt = store.state.prayers.debt[key] || 0;

  openModal(`${prayer.label} Namazı Toplu İşlem`, renderPrayerAdjustModal(prayer, currentDebt), () => {
    const amtInput = document.getElementById('adjust-amount');
    modalBodyEl.querySelectorAll('[data-quick-amt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        amtInput.value = btn.dataset.quickAmt;
      });
    });

    document.getElementById('btn-adjust-complete').addEventListener('click', () => {
      const val = Math.max(1, Number(amtInput.value) || 0);
      const reduced = store.completePrayerKaza(key, val);
      closeModal();
      if (reduced > 0) {
        triggerHaptic(store.state.settings.haptics, 16);
        showToast(`${prayer.label} namazından ${reduced} kaza düşüldü.`, true);
      } else {
        showToast(`${prayer.label} için düşülecek borç yok.`);
      }
    });

    document.getElementById('btn-adjust-add').addEventListener('click', () => {
      const val = Math.max(1, Number(amtInput.value) || 0);
      store.addPrayerDebt(key, val);
      triggerHaptic(store.state.settings.haptics, 12);
      closeModal();
      showToast(`${prayer.label} borcuna +${val} eklendi.`, true);
    });
  });
}

// Oruç Kaydet Modalı
function openRecordFast(defaultDate) {
  openModal('Oruç Kaydet', renderRecordFastModal(defaultDate), () => {
    document.getElementById('btn-save-fast').addEventListener('click', () => {
      const type = document.getElementById('fast-type').value;
      const date = document.getElementById('fast-date').value || getTodayStr();
      const note = document.getElementById('fast-note').value;
      store.recordFast({ date, type, note });
      triggerHaptic(store.state.settings.haptics, 18);
      closeModal();
      showToast('Oruç kaydı eklendi. Allah kabul etsin!', true);
    });
  });
}

// Oruç Borcu Ekle Modalı
function openFastDebt() {
  openModal('Oruç Borcu Ekle', renderFastDebtModal(), () => {
    const daysInput = document.getElementById('fast-debt-days');
    modalBodyEl.querySelectorAll('[data-quick-fast]').forEach((btn) => {
      btn.addEventListener('click', () => {
        daysInput.value = btn.dataset.quickFast;
      });
    });

    document.getElementById('btn-save-fast-debt').addEventListener('click', () => {
      const kind = document.getElementById('fast-debt-kind').value;
      const days = Math.max(1, Number(daysInput.value) || 0);
      const note = document.getElementById('fast-debt-note').value;
      store.addFastDebt(days, kind, note);
      triggerHaptic(store.state.settings.haptics, 14);
      closeModal();
      showToast(`+${days} gün oruç borcu eklendi.`, true);
    });
  });
}

function downloadSeriesCertificate(milestone, summary) {
  generateTeheccutCertificatePNG({ milestone, summary, settings: store.state.settings })
    .then((blob) => {
      if (!blob) throw new Error('Berat oluşturulamadı.');
      triggerBlobDownload(blob, `ibadet-takip-teheccut-berati-${milestone?.targetDays || 7}g.png`);
      triggerHaptic(store.state.settings.haptics, 18);
      showToast('🏅 Teheccüt Başarı Beratı (PNG) indirildi!');
    })
    .catch((err) => {
      showToast(err?.message || 'Berat oluşturulamadı.');
    });
}

function openTeheccutSeriesCelebration(milestone, summary, blessing, fireNotif = true) {
  const tierMeta = TEHECCUT_SERIES_TARGETS.find((t) => t.days === milestone.targetDays);
  const nextTarget = tierMeta?.next || 40;
  const mot = buildWeeklySeriesMotivation(milestone, summary);
  if (fireNotif && store.state.settings.teheccutEnabled) {
    sendTeheccutNotification(mot.notifTitle, mot.notifBody, false);
  }
  openModal(
    'Haftalık Tebrik & Seri Tamamlandı!',
    renderTeheccutSeriesCelebrationModal({ milestone, blessing, summary, nextTarget }),
    () => {
      document.getElementById('btn-download-series-cert')?.addEventListener('click', () => {
        downloadSeriesCertificate(milestone, summary);
      });
      document.getElementById('btn-upgrade-series-target')?.addEventListener('click', () => {
        store.setTeheccutSeriesTarget(nextTarget);
        closeModal();
        appState.namazSubTab = 'teheccut';
        setTab('namaz');
        showToast(`🚀 Yeni seri hedefi: ${nextTarget} gece! Allah muvaffak kılsın ✨`);
      });
      document.getElementById('btn-series-celebrate-close')?.addEventListener('click', closeModal);
    }
  );
}

function handleTeheccutLogged({ rakats = 2, note = '' } = {}) {
  const res = store.recordTeheccut({ date: getTodayStr(), rakats, note });
  appState.teheccut.blessingSeed = (appState.teheccut.blessingSeed || 0) + 1;
  const blessing = getNextTeheccutBlessing(appState.teheccut.blessingSeed);
  triggerHaptic(store.state.settings.haptics, 26);

  if (res.seriesCompleted) {
    openTeheccutSeriesCelebration(res.seriesCompleted, res.summary, blessing);
    return;
  }

  openModal(
    'Allah Kabul Etsin ✨',
    renderTeheccutBlessingModal({ rakats, blessing, summary: res.summary }),
    () => {
      document.getElementById('btn-blessing-goto-detail')?.addEventListener('click', () => {
        closeModal();
        appState.namazSubTab = 'teheccut';
        setTab('namaz');
      });
      document.getElementById('btn-blessing-close')?.addEventListener('click', closeModal);
    }
  );
}

let activeVoiceRec = null;

function stopTeheccutVoiceRecording() {
  if (!activeVoiceRec) return;
  try {
    if (activeVoiceRec.timer) clearInterval(activeVoiceRec.timer);
    if (activeVoiceRec.recorder && activeVoiceRec.recorder.state !== 'inactive') {
      activeVoiceRec.recorder.stop();
    }
  } catch {
    // sessiz geç
  }
}

async function startTeheccutVoiceRecording() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    showToast('Bu tarayıcıda doğrudan mikrofon kaydı desteklenmiyor; aşağıdan doğal Türkçe ses seçebilir veya MP3 yükleyebilirsiniz.');
    return;
  }
  try {
    teheccutAlarm.stopRinging();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    const recorder = new MediaRecorder(stream);
    const startMs = Date.now();
    appState.teheccut.recordingVoice = true;
    appState.teheccut.recordingSec = 0;

    const timer = setInterval(() => {
      const sec = Math.floor((Date.now() - startMs) / 1000);
      appState.teheccut.recordingSec = sec;
      render();
      if (sec >= 25) stopTeheccutVoiceRecording();
    }, 1000);

    activeVoiceRec = { recorder, stream, timer };

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = async () => {
      clearInterval(timer);
      stream.getTracks().forEach((tr) => tr.stop());
      appState.teheccut.recordingVoice = false;
      const dur = Math.max(1, Math.round((Date.now() - startMs) / 1000));
      appState.teheccut.recordingSec = 0;
      activeVoiceRec = null;
      if (chunks.length > 0) {
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          await saveCustomSpokenWakeAudio(blob, dur);
          render();
          showToast(`🎙️ ${dur} sn samimi uyandırma sesiniz kaydedildi ✓`);
          teheccutAlarm.testTone(store.state.settings.teheccutTone || 'cennet_davet', {
            spokenWake: true,
            voiceURI: store.state.settings.teheccutVoiceURI || 'auto'
          });
          return;
        } catch (err) {
          showToast(err?.message || 'Ses kaydı saklanamadı.');
        }
      }
      render();
    };

    recorder.start();
    render();
    showToast('🎙️ Kayıt başladı — istediğiniz samimi uyandırma sözünü söyleyin...');
  } catch {
    appState.teheccut.recordingVoice = false;
    appState.teheccut.recordingSec = 0;
    activeVoiceRec = null;
    render();
    showToast('Mikrofon izni verilmedi; cihaz ayarlarından izin verebilirsiniz.');
  }
}

// Ana İçerik Olay Delegasyonu
mainEl.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  const haptics = store.state.settings.haptics;

  switch (action) {
    case 'goto-tab':
      setTab(target.dataset.tab);
      break;

    case 'toggle-dashboard-edit':
      appState.dashboardEdit = !appState.dashboardEdit;
      triggerHaptic(haptics, 10);
      render();
      break;

    case 'move-dash-card': {
      const cardId = target.dataset.cardId;
      const dir = Number(target.dataset.dir) || 0;
      if (cardId && store.moveDashboardCard(cardId, dir)) {
        triggerHaptic(haptics, 8);
      }
      break;
    }

    case 'toggle-dash-card-vis': {
      const cardId = target.dataset.cardId;
      if (cardId) {
        const nowHidden = store.toggleDashboardCardVisibility(cardId);
        triggerHaptic(haptics, 10);
        showToast(nowHidden ? 'Kart Özet ekranından gizlendi.' : 'Kart Özet ekranına geri açıldı ✓');
      }
      break;
    }

    case 'reset-dashboard-layout':
      store.resetDashboardLayout();
      triggerHaptic(haptics, 14);
      showToast('Özet düzeni varsayılana sıfırlandı ✓');
      break;

    case 'set-namaz-subtab':
      if (target.dataset.subtab !== 'guide') stopGuideVoice();
      appState.namazSubTab = target.dataset.subtab;
      render();
      break;

    case 'enable-reminders': {
      const hasNotifApi = 'Notification' in window;
      const alreadyActive =
        store.state.settings.remindersEnabled &&
        (isCapacitorNative() || !hasNotifApi || Notification.permission === 'granted');

      if (alreadyActive) {
        store.updateSettings({ remindersEnabled: false });
        triggerHaptic(haptics, 10);
        showToast('🔕 Namaz hatırlatıcısı kapatıldı.');
        break;
      }

      requestReminderPermission().then(async (perm) => {
        if (perm === 'granted' || perm === 'unsupported') {
          store.updateSettings({ remindersEnabled: true });
          if (perm === 'granted') {
            const sample = buildSampleSweetReminder(store.state.settings.city);
            await sendSweetNotification(sample.title, sample.body);
          }
          showToast('🔔 Namaz hatırlatıcısı açıldı!');
        } else if (perm === 'denied') {
          store.updateSettings({ remindersEnabled: false });
          showToast(
            isStandaloneMode()
              ? 'Bildirim izni kapalı; Telefon Ayarları → Uygulamalar → İbadet Takip → Bildirimler (veya Chrome Site Ayarları) üzerinden açın.'
              : 'Tarayıcı bildirim izni engelli; adres çubuğundan bildirim izni verin.'
          );
        } else {
          store.updateSettings({ remindersEnabled: false });
          showToast('Bildirimleri açmak için tarayıcı izin penceresinde “İzin Ver” seçin.');
        }
        render();
      });
      break;
    }

    case 'test-sweet-reminder': {
      const sample = buildSampleSweetReminder(store.state.settings.city);
      requestReminderPermission().then(async (perm) => {
        if (perm === 'granted') {
          await sendSweetNotification(sample.title, sample.body);
          showToast(sample.body);
        } else {
          showToast(`${sample.title}: ${sample.body}`);
        }
      });
      break;
    }

    case 'open-hoca-for-prayer':
      appState.guide.prayerKey = target.dataset.key || 'sabah';
      appState.namazSubTab = 'guide';
      setTab('namaz');
      break;

    case 'quick-mark-prayer-done':
      store.setDailyPrayerStatus(getTodayStr(), target.dataset.key, 'done');
      triggerHaptic(haptics, 16);
      showToast('Allah kabul etsin! Namaz kılındı olarak işaretlendi ✓', true);
      break;

    case 'open-holy-days':
      appState.moreSubTab = 'holy';
      setTab('more');
      break;

    case 'open-hoca-guide':
      appState.namazSubTab = 'guide';
      setTab('namaz');
      break;

    case 'guide-select-prayer':
      appState.guide.prayerKey = target.dataset.key;
      triggerHaptic(haptics, 8);
      render();
      break;

    case 'guide-set-gender':
      appState.guide.gender = target.dataset.val;
      store.updateSettings({ guideGender: appState.guide.gender });
      triggerHaptic(haptics, 8);
      showToast(`Namaz görselleri ve tarifi: ${appState.guide.gender === 'kadin' ? 'Kadın' : 'Erkek'}`);
      break;

    case 'guide-set-rate':
      appState.guide.rate = Number(target.dataset.val) || 1.05;
      store.updateSettings({ guideRate: appState.guide.rate });
      triggerHaptic(haptics, 8);
      showToast(`Okuma hızı güncellendi (${appState.guide.rate}×)`);
      break;

    case 'guide-toggle-mute':
      appState.guide.muted = !appState.guide.muted;
      store.updateSettings({ guideMuted: appState.guide.muted });
      if (appState.guide.playing) {
        playCurrentGuideStep();
      } else {
        showToast(appState.guide.muted ? 'Sesli okuma kapatıldı 🔇' : 'Sesli okuma açıldı 🔊');
      }
      break;

    case 'guide-test-voice': {
      const sample = getSurahAudioUrl(108, appState.guide.reciterId);
      hocaVoice.speakStep(
        {
          audioUrl: sample.url,
          speakTr: 'İnna ataynakel kevser.'
        },
        { muted: false, rate: appState.guide.rate, voiceURI: 'auto' }
      );
      showToast(`🔊 ${sample.reciterName} (Kevser Suresi) dinleniyor...`);
      break;
    }

    case 'guide-start': {
      const prayer = GUIDE_PRAYERS.find((p) => p.key === appState.guide.prayerKey);
      const opt = prayer?.options.find((o) => o.id === target.dataset.optId);
      if (!opt) return;
      appState.guide.activeOption = opt;
      appState.guide.steps = buildPrayerSteps(opt, appState.guide.gender, appState.guide.reciterId);
      appState.guide.stepIndex = 0;
      triggerHaptic(haptics, 16);
      playCurrentGuideStep();
      break;
    }

    case 'guide-toggle-play':
      if (appState.guide.playing) {
        stopGuideVoice();
        render();
      } else {
        playCurrentGuideStep();
      }
      break;

    case 'guide-prev':
      if (appState.guide.stepIndex > 0) {
        const wasPlaying = appState.guide.playing;
        stopGuideVoice();
        appState.guide.stepIndex--;
        if (wasPlaying) playCurrentGuideStep();
        else render();
      }
      break;

    case 'guide-next':
      if (appState.guide.stepIndex < appState.guide.steps.length - 1) {
        const wasPlaying = appState.guide.playing;
        stopGuideVoice();
        appState.guide.stepIndex++;
        if (wasPlaying) playCurrentGuideStep();
        else render();
      }
      break;

    case 'guide-exit':
      stopGuideVoice();
      appState.guide.activeOption = null;
      appState.guide.steps = [];
      appState.guide.stepIndex = 0;
      render();
      break;

    case 'guide-mark-done': {
      const pKey = target.dataset.key;
      stopGuideVoice();
      if (pKey === 'teheccut') {
        const rk = appState.guide.activeOption?.rakats || 2;
        appState.guide.activeOption = null;
        appState.guide.steps = [];
        handleTeheccutLogged({ rakats: rk, note: 'Hoca eşliğinde' });
        break;
      }
      store.setDailyPrayerStatus(getTodayStr(), pKey, 'done');
      showToast('Namaz kılındı olarak kaydedildi. Allah kabul etsin ✓', true);
      triggerHaptic(haptics, 22);
      appState.guide.activeOption = null;
      appState.guide.steps = [];
      render();
      break;
    }

    case 'guide-goto-tesbihat':
      stopGuideVoice();
      appState.guide.activeOption = null;
      appState.guide.steps = [];
      store.setActiveZikir('tesbihat');
      appState.kuranSubTab = 'zikir';
      setTab('zikir');
      break;

    case 'set-more-subtab':
      appState.moreSubTab = target.dataset.subtab;
      render();
      break;

    case 'open-teheccut':
      appState.namazSubTab = 'teheccut';
      setTab('namaz');
      break;

    case 'open-kusluk':
      appState.namazSubTab = 'kusluk';
      setTab('namaz');
      break;

    case 'set-kusluk-wake-mode':
      store.updateSettings({ kuslukWakeMode: target.dataset.mode || 'optimal' });
      triggerHaptic(haptics, 8);
      showToast('Kuşluk hatırlatma saati güncellendi ✓');
      break;

    case 'set-kusluk-tone': {
      const tone = normalizeTeheccutTone(target.dataset.tone || 'cennet_davet');
      store.updateSettings({ kuslukTone: tone });
      teheccutAlarm.testTone(tone, {
        spokenWake: store.state.settings.kuslukSpokenWake !== false,
        scriptIndex: appState.kusluk.spokenWakeOffset,
        scriptList: KUSLUK_SPOKEN_SCRIPTS
      });
      triggerHaptic(haptics, 10);
      break;
    }

    case 'next-kusluk-spoken-script':
      appState.kusluk.spokenWakeOffset++;
      render();
      teheccutAlarm.testTone(store.state.settings.kuslukTone || 'cennet_davet', {
        spokenWake: store.state.settings.kuslukSpokenWake !== false,
        scriptIndex: appState.kusluk.spokenWakeOffset,
        scriptList: KUSLUK_SPOKEN_SCRIPTS
      });
      break;

    case 'test-kusluk-tone':
      teheccutAlarm.testTone(store.state.settings.kuslukTone || 'cennet_davet', {
        spokenWake: store.state.settings.kuslukSpokenWake !== false,
        scriptIndex: appState.kusluk.spokenWakeOffset,
        scriptList: KUSLUK_SPOKEN_SCRIPTS
      });
      showToast('☀️ Kuşluk davet sesi çalınıyor...');
      break;

    case 'stop-kusluk-tone':
      teheccutAlarm.stopRinging();
      showToast('⏹ Ses durduruldu.');
      break;

    case 'download-kusluk-ics': {
      const info = downloadKuslukICS(store.state.settings);
      triggerHaptic(haptics, 16);
      showToast(`📅 ${info.targetWakeStr} Kuşluk hatırlatıcısı (.ics) indirildi!`);
      break;
    }

    case 'next-kusluk-quote':
      appState.kusluk.quoteOffset++;
      triggerHaptic(haptics, 8);
      render();
      break;

    case 'select-kusluk-preview':
      appState.kusluk.previewKind = target.dataset.kind || 'kusluk_call';
      render();
      break;

    case 'send-kusluk-sample': {
      const kind = target.dataset.kind || 'kusluk_call';
      const n = buildKuslukNotification(
        kind,
        store.state.settings,
        store.getSummary(),
        appState.kusluk.quoteOffset
      );
      requestReminderPermission().then(async (perm) => {
        if (perm === 'granted') {
          await sendKuslukNotification(n.title, n.body, kind === 'kusluk_call');
        }
        showToast(`${n.title}: ${n.body}`);
      });
      break;
    }

    case 'set-kusluk-series': {
      const days = Number(target.dataset.days) || 7;
      store.setKuslukSeriesTarget(days);
      triggerHaptic(haptics, 10);
      showToast(`🔥 Kuşluk seri hedefi ${days} gün olarak ayarlandı ✓`);
      break;
    }

    case 'toggle-kusluk-day': {
      const dateStr = target.dataset.date || getTodayStr();
      const res = store.toggleKuslukDate(dateStr, 2);
      if (res.added) {
        triggerHaptic(haptics, 22);
        showToast(
          res.seriesCompleted
            ? `🎉 Tebrikler! ${res.seriesCompleted.badgeTitle} tamamlandı!`
            : '☀️ Kuşluk namazı kılındı olarak işaretlendi ✓',
          true
        );
      } else {
        triggerHaptic(haptics, 10);
        showToast('Kuşluk işareti kaldırıldı.', true);
      }
      break;
    }

    case 'log-kusluk': {
      const rk = Number(target.dataset.rakats) || 2;
      const res = store.recordKusluk({ date: getTodayStr(), rakats: rk, note: 'Kuşluk (Duhâ)' });
      triggerHaptic(haptics, 22);
      showToast(
        res.seriesCompleted
          ? `🎉 Tebrikler! ${res.seriesCompleted.badgeTitle} kazanıldı!`
          : `☀️ +${rk} rekât Kuşluk namazı kaydedildi. Allah kabul etsin!`,
        true
      );
      break;
    }

    case 'delete-kusluk':
      if (store.deleteKuslukRecord(target.dataset.id)) {
        showToast('Kuşluk kaydı silindi.', true);
      }
      break;

    case 'set-teheccut-wake-mode':
      store.updateSettings({ teheccutWakeMode: target.dataset.mode || 'last_third' });
      triggerHaptic(haptics, 8);
      showToast('Teheccüt uyanış saati güncellendi ✓');
      break;

    case 'set-teheccut-tone': {
      const tone = normalizeTeheccutTone(target.dataset.tone || 'seher_ney');
      if (tone === 'custom' && !getCustomTeheccutAudioMeta()) {
        if (teheccutAudioInput) {
          teheccutAudioInput.value = '';
          teheccutAudioInput.click();
        }
        break;
      }
      store.updateSettings({ teheccutTone: tone });
      teheccutAlarm.testTone(tone, {
        spokenWake: store.state.settings.teheccutSpokenWake !== false,
        scriptIndex: appState.teheccut.spokenWakeOffset,
        voiceURI: store.state.settings.teheccutVoiceURI || 'auto'
      });
      triggerHaptic(haptics, 10);
      break;
    }

    case 'next-teheccut-spoken-script':
      appState.teheccut.spokenWakeOffset++;
      render();
      teheccutAlarm.testTone(store.state.settings.teheccutTone || 'cennet_davet', {
        spokenWake: store.state.settings.teheccutSpokenWake !== false,
        scriptIndex: appState.teheccut.spokenWakeOffset,
        voiceURI: store.state.settings.teheccutVoiceURI || 'auto',
        preferRecorded: false
      });
      break;

    case 'start-teheccut-voice-rec':
      startTeheccutVoiceRecording();
      break;

    case 'stop-teheccut-voice-rec':
      stopTeheccutVoiceRecording();
      break;

    case 'clear-teheccut-voice-rec':
      teheccutAlarm.stopRinging();
      clearCustomSpokenWakeAudio().then(() => {
        render();
        showToast('Kayıtlı ses kaldırıldı.');
      });
      break;

    case 'pick-teheccut-audio':
      if (teheccutAudioInput) {
        teheccutAudioInput.value = '';
        teheccutAudioInput.click();
      }
      break;

    case 'clear-teheccut-audio':
      teheccutAlarm.stopRinging();
      clearCustomTeheccutAudio().then(() => {
        if (normalizeTeheccutTone(store.state.settings.teheccutTone) === 'custom') {
          store.updateSettings({ teheccutTone: 'cennet_davet' });
        } else {
          render();
        }
        showToast('Özel alarm sesi kaldırıldı.');
      });
      break;

    case 'test-teheccut-tone':
      teheccutAlarm.testTone(store.state.settings.teheccutTone || 'cennet_davet', {
        spokenWake: store.state.settings.teheccutSpokenWake !== false,
        scriptIndex: appState.teheccut.spokenWakeOffset,
        voiceURI: store.state.settings.teheccutVoiceURI || 'auto'
      });
      showToast('🕊️ Teheccüt uyandırma sesi ve daveti çalınıyor...');
      break;

    case 'stop-teheccut-tone':
      teheccutAlarm.stopRinging();
      showToast('⏹ Ses durduruldu.');
      break;

    case 'download-teheccut-ics': {
      const info = downloadTeheccutICS(store.state.settings);
      triggerHaptic(haptics, 16);
      showToast(`📅 ${info.targetWakeStr} Teheccüt alarmı (.ics) indirildi!`);
      break;
    }

    case 'next-teheccut-quote':
      appState.teheccut.quoteOffset++;
      triggerHaptic(haptics, 8);
      render();
      break;

    case 'select-teheccut-preview':
      appState.teheccut.previewKind = target.dataset.kind || 'wake_call';
      render();
      break;

    case 'send-teheccut-sample': {
      const kind = target.dataset.kind || 'wake_call';
      const n = buildTeheccutNotification(
        kind,
        store.state.settings,
        store.getSummary(),
        appState.teheccut.quoteOffset
      );
      requestReminderPermission().then(async (perm) => {
        if (perm === 'granted') {
          await sendTeheccutNotification(n.title, n.body, kind === 'wake_call');
        }
        showToast(`${n.title}: ${n.body}`);
      });
      break;
    }

    case 'set-teheccut-series': {
      const days = Number(target.dataset.days) || 7;
      store.setTeheccutSeriesTarget(days);
      triggerHaptic(haptics, 10);
      showToast(`🔥 Teheccüt seri hedefi ${days} gece olarak ayarlandı ✓`);
      break;
    }

    case 'toggle-teheccut-day': {
      const dateStr = target.dataset.date || getTodayStr();
      const res = store.toggleTeheccutDate(dateStr, 2);
      const haptics = store.state.settings.haptics;
      if (res.added) {
        triggerHaptic(haptics, 22);
        if (res.seriesCompleted) {
          const blessing = getNextTeheccutBlessing(appState.teheccut.blessingSeed++);
          openTeheccutSeriesCelebration(res.seriesCompleted, res.summary, blessing, true);
        } else {
          showToast('🌙 Teheccüt kılındı olarak işaretlendi ✓', true);
        }
      } else {
        triggerHaptic(haptics, 10);
        showToast('Teheccüt işareti kaldırıldı.', true);
      }
      break;
    }

    case 'log-teheccut': {
      const rk = Number(target.dataset.rakats) || 2;
      handleTeheccutLogged({ rakats: rk });
      break;
    }

    case 'start-qibla-compass':
      startQiblaCompass();
      break;

    case 'stop-qibla-compass':
      stopQiblaCompass();
      render();
      break;

    case 'zikir-from-esma': {
      const esma = ESMAUL_HUSNA.find((e) => e.id === target.dataset.esmaId);
      if (esma) {
        store.addCustomZikir({ id: esma.id, title: esma.name, arabic: esma.arabic, target: esma.target });
        appState.kuranSubTab = 'zikir';
        setTab('zikir');
        triggerHaptic(haptics, 14);
        showToast(`📿 "${esma.name}" Zikirmatik'e açıldı ✓`);
      }
      break;
    }

    case 'share-weekly-report':
      shareWeeklyReportPNG();
      break;

    case 'open-onboarding':
      openOnboardingModal();
      break;

    case 'open-latest-teheccut-celebration': {
      const summary = store.getSummary();
      const milestone =
        summary.teheccutSeriesHistory?.[0] || {
          targetDays: summary.teheccutSeriesTarget || 7,
          streak: summary.teheccutStreak,
          totalRakats: summary.teheccutTotalRakats,
          badgeTitle: `🌟 ${summary.teheccutSeriesTarget || 7} Gece Seher Nişanı`
        };
      const blessing = getNextTeheccutBlessing(appState.teheccut.blessingSeed);
      openTeheccutSeriesCelebration(milestone, summary, blessing, false);
      break;
    }

    case 'download-teheccut-cert': {
      const summary = store.getSummary();
      const sid = target.dataset.seriesId;
      const milestone =
        (summary.teheccutSeriesHistory || []).find((h) => h.id === sid) ||
        summary.teheccutSeriesHistory?.[0] ||
        null;
      downloadSeriesCertificate(milestone, summary);
      break;
    }

    case 'delete-teheccut':
      if (store.deleteTeheccutRecord(target.dataset.id)) {
        showToast('Teheccüt kaydı silindi.', true);
      }
      break;

    case 'start-teheccut-nightstand':
      appState.teheccut.nightstandActive = true;
      appState.teheccut.alarmRinging = false;
      teheccutAlarm._ensureCtx();
      teheccutAlarm.acquireWakeLock();
      triggerHaptic(haptics, 16);
      render();
      showToast('🌙 Başucu uyandırma modu başlatıldı — ekran açık kalacak.');
      break;

    case 'open-widget-studio':
      appState.moreSubTab = 'widgets';
      setTab('more');
      break;

    case 'set-widget-studio-tab':
      appState.widget.studioTab = target.dataset.tab || 'widgets';
      render();
      break;

    case 'select-widget-slot': {
      if (appState.widget._suppressClick) break;
      const slotIdx = Number(target.dataset.slot);
      appState.widget.selectedSlot = appState.widget.selectedSlot === slotIdx ? null : slotIdx;
      triggerHaptic(haptics, 6);
      render();
      break;
    }

    case 'apply-palette-widget': {
      if (appState.widget._suppressClick) break;
      const widgetId = target.dataset.widgetId;
      if (!widgetId) break;
      const cfg = mergeWidgetConfig(store.state.settings.widgetConfig);
      const nextSlots = [...cfg.slots];
      let targetSlot = appState.widget.selectedSlot;
      if (targetSlot === null || targetSlot === undefined) {
        const meta = WIDGET_CATALOG.find((x) => x.id === widgetId);
        targetSlot = meta?.size === 'wide' ? 0 : 1;
      }
      nextSlots[targetSlot] = widgetId;
      appState.widget.selectedSlot = null;
      store.updateWidgetConfig({ slots: nextSlots });
      triggerHaptic(haptics, 12);
      showToast(`${targetSlot + 1}. kutu güncellendi ✓`);
      break;
    }

    case 'set-widget-theme':
      appState.widget.customImageUrl = null;
      store.updateWidgetConfig({ themeId: target.dataset.themeId || 'navy' });
      triggerHaptic(haptics, 8);
      break;

    case 'set-widget-clock':
      store.updateWidgetConfig({ clockStyle: target.dataset.clockId || 'thin' });
      triggerHaptic(haptics, 8);
      break;

    case 'set-widget-inline':
      store.updateWidgetConfig({ inlineMode: target.dataset.inlineId || 'prayer' });
      triggerHaptic(haptics, 8);
      break;

    case 'set-widget-dock-pos': {
      const offset = Number(target.dataset.offset);
      if (Number.isFinite(offset)) {
        store.updateWidgetConfig({ dockOffsetY: offset });
        triggerHaptic(haptics, 8);
      }
      break;
    }

    case 'reset-widget-config':
      appState.widget.customImageUrl = null;
      appState.widget.selectedSlot = null;
      store.updateWidgetConfig({
        ...DEFAULT_WIDGET_CONFIG,
        slots: [...DEFAULT_WIDGET_CONFIG.slots],
        blocksOrder: [...DEFAULT_WIDGET_CONFIG.blocksOrder]
      });
      triggerHaptic(haptics, 14);
      showToast('Kilit ekranı düzeni varsayılana sıfırlandı ✓');
      break;

    case 'upload-widget-bg':
      widgetBgInput.value = '';
      widgetBgInput.click();
      break;

    case 'clear-widget-bg':
      appState.widget.customImageUrl = null;
      triggerHaptic(haptics, 8);
      render();
      break;

    case 'start-live-lockscreen':
      appState.widget.liveLockScreenActive = true;
      teheccutAlarm.acquireWakeLock();
      triggerHaptic(haptics, 14);
      render();
      showToast('✨ Canlı Dinamik Bekleme Ekranı açıldı');
      break;

    case 'apply-lock-screen': {
      if (appState.widget.generating) break;
      appState.widget.generating = true;
      render();
      const filename = `ibadet-takip-kilit-ekrani-${getTodayStr()}.png`;
      generateLockScreenWallpaper({
        state: store.state,
        settings: store.state.settings,
        summary: store.getSummary(),
        config: store.state.settings.widgetConfig,
        customImageUrl: appState.widget.customImageUrl
      })
        .then(async (blob) => {
          if (!blob) throw new Error('Görsel oluşturulamadı.');
          const nativeRes = await applyLockWallpaperNative(blob);
          if (nativeRes.applied) {
            triggerHaptic(haptics, 24);
            showToast('📱 Kilit ekranı duvar kağıdınız doğrudan uygulandı! ✓');
            if (store.state.settings.lockScreenBar) {
              updateLockScreenPrayerBar(store.state.settings, store.getSummary(), store.state);
            }
            return;
          }

          const previewUrl = URL.createObjectURL(blob);
          const isNativeBridge = Boolean(window.Capacitor?.Plugins?.IbadetWallpaper);
          const canShare = canShareWallpaperFile(blob, filename);
          const isLockBarOn = Boolean(store.state.settings.lockScreenBar);

          openModal(
            'Kilit Ekranına Uygula',
            renderApplyLockScreenModal({ previewUrl, isNativeBridge, canShare, isLockBarOn }),
            () => {
              document.getElementById('btn-apply-share-wallpaper')?.addEventListener('click', async () => {
                try {
                  await shareLockWallpaperFile(blob, filename);
                  showToast('📤 Paylaşım açıldı — "Duvar Kağıdı Yap" seçeneğini kullanın.');
                } catch {
                  triggerBlobDownload(blob, filename);
                  showToast('⬇️ Görsel indirildi; Galeriden kilit ekranına atayabilirsiniz.');
                }
              });

              document.getElementById('btn-apply-live-mode')?.addEventListener('click', () => {
                closeModal();
                URL.revokeObjectURL(previewUrl);
                appState.widget.liveLockScreenActive = true;
                teheccutAlarm.acquireWakeLock();
                render();
                showToast('✨ Canlı Dinamik Kilit Ekranı aktif!');
              });

              document.getElementById('btn-apply-lockbar')?.addEventListener('click', () => {
                requestReminderPermission().then(async (perm) => {
                  if (perm === 'granted') {
                    store.updateSettings({ lockScreenBar: true });
                    await updateLockScreenPrayerBar(store.state.settings, store.getSummary(), store.state);
                    const btn = document.getElementById('btn-apply-lockbar');
                    if (btn) btn.textContent = '🔄 Kilit Ekranı Sabit Vakit Çubuğu Aktif ✓';
                    showToast('📌 Dinamik Kilit Ekranı Vakit Çubuğu güncellendi!');
                  } else {
                    const deniedMsg =
                      'Notification' in window && Notification.permission === 'denied'
                        ? (isStandaloneMode()
                            ? 'Bildirim izni kapalı; Telefon Ayarları → Uygulamalar → İbadet Takip → Bildirimler üzerinden açabilirsiniz. Duvar kağıdı indirmek için bildirim izni gerekmez.'
                            : 'Bildirim izni tarayıcıda engelli (adres çubuğu ayarlarından açabilirsiniz). Duvar kağıdı indirmek için bildirim izni gerekmez.')
                        : 'Bildirim çubuğu için tarayıcı bildirim izni gerekir (duvar kağıdını PNG olarak doğrudan indirebilirsiniz).';
                    showToast(deniedMsg);
                  }
                });
              });

              document.getElementById('btn-apply-download-png')?.addEventListener('click', () => {
                triggerBlobDownload(blob, filename);
                triggerHaptic(haptics, 18);
                showToast('⬇️ 1170×2532 PNG indirildi!');
              });
            }
          );
        })
        .catch((err) => {
          showToast(err?.message || 'Tasarım hazırlanamadı.');
        })
        .finally(() => {
          appState.widget.generating = false;
          render();
        });
      break;
    }

    case 'download-lock-wallpaper': {
      if (appState.widget.generating) break;
      appState.widget.generating = true;
      render();
      generateLockScreenWallpaper({
        state: store.state,
        settings: store.state.settings,
        summary: store.getSummary(),
        config: store.state.settings.widgetConfig,
        customImageUrl: appState.widget.customImageUrl
      })
        .then((blob) => {
          if (!blob) throw new Error('Görsel oluşturulamadı.');
          triggerBlobDownload(blob, `ibadet-takip-kilit-ekrani-${getTodayStr()}.png`);
          triggerHaptic(haptics, 20);
          showToast('📱 Özel tasarım 1170×2532 PNG indirildi!');
        })
        .catch((err) => {
          showToast(err?.message || 'Duvar kağıdı oluşturulamadı.');
        })
        .finally(() => {
          appState.widget.generating = false;
          render();
        });
      break;
    }

    case 'open-city-picker':
      openCityPicker();
      break;

    case 'detect-city':
      detectUserCity(false);
      break;

    case 'next-quote':
      appState.quoteOffset++;
      triggerHaptic(haptics, 8);
      render();
      break;

    case 'trigger-install':
      triggerInstallFlow();
      break;

    case 'open-install-guide':
      openModal('Telefona Kurulum', renderInstallGuideModal(Boolean(appState.deferredPrompt)), () => {
        const btn = document.getElementById('btn-modal-direct-install');
        if (btn) btn.addEventListener('click', () => { closeModal(); triggerInstallFlow(); });
      });
      break;

    case 'set-stamp':
      appState.activeStamp = target.dataset.stamp || 'done';
      triggerHaptic(haptics, 8);
      render();
      break;

    case 'stamp-prayer': {
      const key = target.dataset.key;
      const dateStr = target.dataset.date || getTodayStr();
      const curr = store.state.prayers.daily[dateStr]?.[key] || null;
      const desired = appState.activeStamp === 'clear' ? null : appState.activeStamp;
      const next = curr === desired ? null : desired;
      store.setDailyPrayerStatus(dateStr, key, next);
      triggerHaptic(haptics, 10);
      if (next && PRAYER_STATUSES[next]) {
        showToast(`${PRAYER_STATUSES[next].label} olarak işaretlendi`, true);
      } else if (curr) {
        showToast('İşaret kaldırıldı', true);
      }
      break;
    }

    case 'stamp-full-day': {
      const dateStr = target.dataset.date || getTodayStr();
      const desired = appState.activeStamp === 'clear' ? null : appState.activeStamp;
      store.setFullDayStatus(dateStr, desired);
      triggerHaptic(haptics, 18);
      const lbl = desired && PRAYER_STATUSES[desired] ? PRAYER_STATUSES[desired].label : 'Temizlendi';
      showToast(`Tüm gün: ${lbl}`, true);
      break;
    }

    case 'dash-date-prev':
      appState.dashboardDate = shiftDateISO(appState.dashboardDate, -1);
      triggerHaptic(haptics, 8);
      render();
      break;

    case 'dash-date-next':
      appState.dashboardDate = shiftDateISO(appState.dashboardDate, 1);
      triggerHaptic(haptics, 8);
      render();
      break;

    case 'dash-date-today':
      appState.dashboardDate = getTodayStr();
      triggerHaptic(haptics, 8);
      render();
      break;

    case 'open-matrix-view':
      appState.namazSubTab = 'matrix';
      setTab('namaz');
      break;

    case 'open-bulk-prayer': {
      const activePrayers = getActivePrayers(store.state.settings.includeVitir);
      openModal('Toplu Namaz Tikleme', renderBulkPrayerModal(activePrayers, appState.activeStamp), () => {
        const startEl = document.getElementById('bulk-p-start');
        const endEl = document.getElementById('bulk-p-end');
        const statusEl = document.getElementById('bulk-p-status');
        const prevEl = document.getElementById('bulk-p-preview');

        const updatePreview = () => {
          const days = getDateRangeISO(startEl.value, endEl.value, 120).length;
          const keys = [...modalBodyEl.querySelectorAll('.bulk-prayer-cb:checked')].map((c) => c.value);
          prevEl.textContent = `${days} Gün × ${keys.length} Vakit (${days * keys.length} vakit)`;
        };

        modalBodyEl.querySelectorAll('[data-bulk-range]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const today = getTodayStr();
            const r = btn.dataset.bulkRange;
            if (r === 'month') {
              startEl.value = `${today.slice(0, 8)}01`;
              endEl.value = today;
            } else {
              startEl.value = shiftDateISO(today, -(Number(r) - 1));
              endEl.value = today;
            }
            updatePreview();
          });
        });

        modalBodyEl.querySelectorAll('input').forEach((inp) => inp.addEventListener('change', updatePreview));
        updatePreview();

        document.getElementById('btn-apply-bulk-prayer').addEventListener('click', () => {
          const keys = [...modalBodyEl.querySelectorAll('.bulk-prayer-cb:checked')].map((c) => c.value);
          if (keys.length === 0) {
            showToast('En az bir vakit seçin.');
            return;
          }
          const changed = store.bulkStampPrayers({
            startDate: startEl.value,
            endDate: endEl.value,
            prayerKeys: keys,
            status: statusEl.value
          });
          triggerHaptic(haptics, 22);
          closeModal();
          showToast(`${changed} vakit toplu olarak güncellendi ✓`, true);
        });
      });
      break;
    }

    case 'set-fast-stamp':
      appState.activeFastStamp = target.dataset.stamp || 'kaza';
      triggerHaptic(haptics, 8);
      render();
      break;

    case 'stamp-fast-day': {
      const dateStr = target.dataset.date;
      const res = store.stampFastDate(dateStr, appState.activeFastStamp);
      triggerHaptic(haptics, 12);
      if (res && FAST_TYPES[res]) {
        showToast(`${FAST_TYPES[res].label} işaretlendi`, true);
      } else {
        showToast('Oruç işareti kaldırıldı', true);
      }
      break;
    }

    case 'open-bulk-fast':
      openModal('Toplu Oruç Tikleme', renderBulkFastModal(appState.activeFastStamp), () => {
        const startEl = document.getElementById('bulk-f-start');
        const endEl = document.getElementById('bulk-f-end');
        const statusEl = document.getElementById('bulk-f-status');
        const prevEl = document.getElementById('bulk-f-preview');

        const updatePreview = () => {
          const days = getDateRangeISO(startEl.value, endEl.value, 120).length;
          prevEl.textContent = `${days} Gün İşaretlenecek`;
        };

        modalBodyEl.querySelectorAll('[data-bulk-frange]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const today = getTodayStr();
            const r = btn.dataset.bulkFrange;
            if (r === 'month') {
              startEl.value = `${today.slice(0, 8)}01`;
              endEl.value = today;
            } else {
              startEl.value = shiftDateISO(today, -(Number(r) - 1));
              endEl.value = today;
            }
            updatePreview();
          });
        });

        startEl.addEventListener('change', updatePreview);
        endEl.addEventListener('change', updatePreview);
        updatePreview();

        document.getElementById('btn-apply-bulk-fast').addEventListener('click', () => {
          const changed = store.bulkStampFasts({
            startDate: startEl.value,
            endDate: endEl.value,
            status: statusEl.value
          });
          triggerHaptic(haptics, 22);
          closeModal();
          showToast(`${changed} gün toplu olarak güncellendi ✓`, true);
        });
      });
      break;

    case 'matrix-prev':
      appState.matrixEndDate = shiftDateISO(appState.matrixEndDate, -12);
      render();
      break;

    case 'matrix-next':
      appState.matrixEndDate = shiftDateISO(appState.matrixEndDate, 12);
      render();
      break;

    case 'matrix-today':
      appState.matrixEndDate = getTodayStr();
      render();
      break;

    case 'prayer-kaza-minus': {
      const key = target.dataset.key;
      const hadDebt = (store.state.prayers.debt[key] || 0) > 0;
      const added = store.completePrayerKaza(key, 1);
      if (added > 0) {
        triggerHaptic(haptics, 14);
        const info = PRAYER_LIST.find((p) => p.key === key);
        showToast(
          hadDebt
            ? `${info?.label || key} kaza kılındı (borçtan −1) ✓`
            : `${info?.label || key} kaza kılındı (toplam kazaya +1) ✓`,
          true
        );
      }
      break;
    }

    case 'prayer-debt-plus': {
      const key = target.dataset.key;
      store.addPrayerDebt(key, 1);
      triggerHaptic(haptics, 10);
      const info = PRAYER_LIST.find((p) => p.key === key);
      showToast(`${info?.label || key} borcuna +1 eklendi`, true);
      break;
    }

    case 'open-prayer-adjust':
      openPrayerAdjust(target.dataset.key);
      break;

    case 'full-day-kaza': {
      const hadDebt = store.getSummary().totalPrayerDebt > 0;
      const added = store.completeFullDayKaza(1);
      if (added > 0) {
        triggerHaptic(haptics, 22);
        showToast(
          hadDebt
            ? `1 tam gün kaza kaydedildi (${added} vakit borçtan düşüldü) ✓`
            : `1 tam gün kaza kaydedildi (+${added} vakit toplam kazaya eklendi) ✓`,
          true
        );
      }
      break;
    }

    case 'open-kaza-tab':
      appState.namazSubTab = 'kaza';
      setTab('namaz');
      break;

    case 'open-kaza-calc':
      openKazaCalc();
      break;

    case 'quick-fast-kaza': {
      const reduced = store.completeFastKazaQuick(1);
      if (reduced > 0) {
        triggerHaptic(haptics, 18);
        showToast('1 gün kaza orucu borçtan düşüldü. Allah kabul etsin!', true);
      }
      break;
    }

    case 'fast-debt-plus-one':
      store.addFastDebt(1, 'kaza');
      triggerHaptic(haptics, 10);
      showToast('+1 gün kaza orucu borcu eklendi.', true);
      break;

    case 'open-record-fast':
      openRecordFast(target.dataset.date || getTodayStr());
      break;

    case 'open-fast-debt':
      openFastDebt();
      break;

    case 'delete-fast-record': {
      const id = target.dataset.id;
      if (store.deleteFastRecord(id)) {
        triggerHaptic(haptics, 12);
        showToast('Oruç kaydı silindi.', true);
      }
      break;
    }

    case 'cal-prev':
      appState.calMonth--;
      if (appState.calMonth < 0) {
        appState.calMonth = 11;
        appState.calYear--;
      }
      render();
      break;

    case 'cal-next':
      appState.calMonth++;
      if (appState.calMonth > 11) {
        appState.calMonth = 0;
        appState.calYear++;
      }
      render();
      break;

    case 'set-kuran-subtab':
      appState.kuranSubTab = target.dataset.subtab;
      if (
        appState.kuranSubTab === 'ruh' &&
        appState.huzurSubTab === 'kuran' &&
        store.state.huzur?.kuranMode === 'cuz' &&
        !appState.juzReader.data &&
        !appState.juzReader.loading
      ) {
        loadJuzForReader(appState.juzReader.juzNum || store.state.huzur?.activeJuz || 1);
      } else if (
        appState.kuranSubTab === 'ruh' &&
        appState.huzurSubTab === 'ilahi' &&
        !appState.ilahi.tracks.length &&
        !appState.ilahi.loading
      ) {
        loadIlahiCollection(appState.ilahi.collectionId || 'muziksiz');
      } else {
        render();
      }
      break;

    case 'open-hatim-subtab':
      appState.kuranSubTab = target.dataset.subtab || 'hatim';
      if (target.dataset.huzurSub) appState.huzurSubTab = target.dataset.huzurSub;
      if (target.dataset.surah) {
        store.setHuzurSettings({ kuranMode: 'sure' });
        huzurAudio.selectSurah(target.dataset.surah, false);
      }
      setTab('zikir');
      if (
        appState.kuranSubTab === 'ruh' &&
        appState.huzurSubTab === 'kuran' &&
        store.state.huzur?.kuranMode === 'cuz' &&
        !appState.juzReader.data &&
        !appState.juzReader.loading
      ) {
        loadJuzForReader(appState.juzReader.juzNum || store.state.huzur?.activeJuz || 1);
      } else if (
        appState.kuranSubTab === 'ruh' &&
        appState.huzurSubTab === 'ilahi' &&
        !appState.ilahi.tracks.length &&
        !appState.ilahi.loading
      ) {
        loadIlahiCollection(appState.ilahi.collectionId || 'muziksiz');
      }
      break;

    case 'set-hatim-filter':
      appState.hatimFilter = target.dataset.filter || 'all';
      render();
      break;

    case 'select-hatim-group':
      store.setActiveHatimGroup(target.dataset.id);
      appState.hatimFilter = 'all';
      triggerHaptic(haptics, 8);
      break;

    case 'open-new-hatim-group':
    case 'open-edit-hatim-group': {
      const isEdit = action === 'open-edit-hatim-group';
      const activeGrp = isEdit ? store.getActiveHatimGroup() : null;
      const canDelete = store.state.hatim.groups.length > 1;
      let chosenMode = activeGrp?.mode || 'custom';
      const pickedSet = new Set(activeGrp?.mode === 'custom' ? activeGrp.targetJuz : []);

      openModal(isEdit ? 'Hatim Grubunu Düzenle' : 'Yeni Hatim Grubu Oluştur', renderHatimSettingsModal(activeGrp, canDelete), () => {
        const customWrap = document.getElementById('hatim-custom-juz-wrap');
        const countBadge = document.getElementById('hatim-picked-count');

        modalBodyEl.querySelectorAll('[data-hmode]').forEach((btn) => {
          btn.addEventListener('click', () => {
            chosenMode = btn.dataset.hmode;
            modalBodyEl.querySelectorAll('[data-hmode]').forEach((b) => b.classList.toggle('active', b === btn));
            customWrap.classList.toggle('hidden', chosenMode !== 'custom');
          });
        });

        modalBodyEl.querySelectorAll('[data-pick-juz]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const n = Number(btn.dataset.pickJuz);
            if (pickedSet.has(n)) {
              pickedSet.delete(n);
              btn.classList.remove('checked');
            } else {
              pickedSet.add(n);
              btn.classList.add('checked');
            }
            countBadge.textContent = `${pickedSet.size} cüz seçili`;
          });
        });

        document.getElementById('btn-save-hatim-group').addEventListener('click', () => {
          const name = document.getElementById('hatim-group-name').value;
          const dailyJuzGoal = document.getElementById('hatim-daily-goal').value;
          if (chosenMode === 'custom' && pickedSet.size === 0) {
            showToast('Lütfen en az 1 cüz seçin veya "Tüm Cüzler" seçin.');
            return;
          }
          if (isEdit && activeGrp) {
            store.updateHatimGroup(activeGrp.id, {
              name,
              mode: chosenMode,
              targetJuz: [...pickedSet],
              dailyJuzGoal
            });
            showToast('Hatim grubu güncellendi ✓');
          } else {
            store.createHatimGroup({
              name,
              mode: chosenMode,
              targetJuz: [...pickedSet],
              dailyJuzGoal
            });
            showToast('Yeni hatim grubu oluşturuldu ✓');
          }
          closeModal();
        });

        const delBtn = document.getElementById('btn-delete-hatim-group');
        if (delBtn && activeGrp) {
          delBtn.addEventListener('click', () => {
            if (window.confirm(`"${activeGrp.name}" grubu silinsin mi?`)) {
              store.deleteHatimGroup(activeGrp.id);
              closeModal();
              showToast('Hatim grubu silindi.', true);
            }
          });
        }
      });
      break;
    }

    case 'toggle-juz': {
      const juz = Number(target.dataset.juz);
      const checked = store.toggleJuz(juz);
      const grp = store.getActiveHatimGroup();
      triggerHaptic(haptics, checked ? 16 : 8);
      if (checked && grp) {
        const rem = Math.max(0, grp.targetJuz.length - grp.checkedJuz.length);
        showToast(rem === 0 ? '🎉 Gruptaki tüm cüzler tamamlandı! Allah kabul etsin!' : `${juz}. Cüz tiklendi (${rem} cüz kaldı)`, true);
      }
      break;
    }

    case 'check-next-juz': {
      const next = store.checkNextJuz();
      const grp = store.getActiveHatimGroup();
      if (next && grp) {
        triggerHaptic(haptics, 18);
        const rem = Math.max(0, grp.targetJuz.length - grp.checkedJuz.length);
        showToast(rem === 0 ? '🎉 Gruptaki tüm cüzler tamamlandı! Allah kabul etsin!' : `${next}. Cüz tiklendi (${rem} cüz kaldı)`, true);
      }
      break;
    }

    case 'complete-hatim':
      store.completeHatimAndRestart();
      triggerHaptic(haptics, 35);
      showToast('🎉 Hatim kaydedildi ve yeni tur başlatıldı!', true);
      break;

    case 'reset-hatim':
      if (window.confirm('Bu gruptaki cüz tikleri sıfırlansın mı?')) {
        store.resetHatimProgress();
        showToast('Grup ilerlemesi sıfırlandı.', true);
      }
      break;

    case 'set-yasin-preset': {
      const targetNum = Number(target.dataset.target);
      store.updateYasinConfig({ target: targetNum, title: `${targetNum} Yasin-i Şerif` });
      triggerHaptic(haptics, 10);
      showToast(`Yasin hedefi ${targetNum} olarak ayarlandı.`, true);
      break;
    }

    case 'toggle-yasin': {
      const num = Number(target.dataset.num);
      const checked = store.toggleYasinItem(num);
      triggerHaptic(haptics, checked ? 14 : 8);
      if (checked) {
        const rem = Math.max(0, store.state.yasin.target - store.state.yasin.checkedItems.length);
        showToast(rem === 0 ? '🎉 Tüm Yasin hedefi tamamlandı!' : `${num}. Yasin tiklendi (${rem} kaldı)`, true);
      }
      break;
    }

    case 'check-next-yasin': {
      const next = store.checkNextYasin();
      if (next) {
        triggerHaptic(haptics, 16);
        const rem = Math.max(0, store.state.yasin.target - store.state.yasin.checkedItems.length);
        showToast(rem === 0 ? '🎉 Tüm Yasin hedefi tamamlandı!' : `${next}. Yasin tiklendi (${rem} kaldı)`, true);
      }
      break;
    }

    case 'complete-yasin':
      store.completeYasinAndRestart();
      triggerHaptic(haptics, 35);
      showToast('🎉 Yasin hedefi kaydedildi, yeni niyet başlatıldı!', true);
      break;

    case 'reset-yasin':
      if (window.confirm('Mevcut Yasin tikleri sıfırlansın mı?')) {
        store.resetYasinProgress();
        showToast('Yasin ilerlemesi sıfırlandı.', true);
      }
      break;

    case 'open-yasin-settings':
      openModal('Yasin Hedef Ayarları', renderYasinSettingsModal(store.state.yasin), () => {
        document.getElementById('btn-save-yasin-settings').addEventListener('click', () => {
          store.updateYasinConfig({
            title: document.getElementById('yasin-title-input').value,
            target: document.getElementById('yasin-target-input').value,
            dailyGoal: document.getElementById('yasin-daily-input').value
          });
          closeModal();
          showToast('Yasin hedefi güncellendi.');
        });
      });
      break;

    case 'select-zikir':
      store.setActiveZikir(target.dataset.id);
      triggerHaptic(haptics, 8);
      break;

    case 'tap-zikir': {
      const id = target.dataset.id;
      const res = store.incrementZikir(id);
      if (res.completedRound || (id === 'tesbihat' && res.count % 33 === 0)) {
        triggerHaptic(haptics, 40);
        if (res.completedRound) {
          showToast('Hedef tamamlandı! Allah kabul etsin ✨');
        }
      } else {
        triggerHaptic(haptics, 10);
      }
      break;
    }

    case 'reset-zikir':
      store.resetZikir(target.dataset.id);
      triggerHaptic(haptics, 14);
      showToast('Zikir sayacı sıfırlandı.', true);
      break;

    case 'open-add-zikir':
      openAddZikir();
      break;

    case 'delete-zikir':
      if (store.deleteCustomZikir(target.dataset.id)) {
        showToast('Özel zikir silindi.');
      }
      break;

    case 'set-huzur-mood':
      store.setHuzurMood(target.dataset.id);
      triggerHaptic(haptics, 8);
      break;

    case 'set-huzur-subtab':
      appState.huzurSubTab = target.dataset.subtab || 'kesfet';
      if (target.dataset.surah) {
        store.setHuzurSettings({ kuranMode: 'sure' });
        huzurAudio.selectSurah(target.dataset.surah, false);
      } else if (
        appState.huzurSubTab === 'kuran' &&
        store.state.huzur?.kuranMode === 'cuz' &&
        !appState.juzReader.data &&
        !appState.juzReader.loading
      ) {
        loadJuzForReader(appState.juzReader.juzNum || store.state.huzur?.activeJuz || 1);
        break;
      } else if (
        appState.huzurSubTab === 'ilahi' &&
        appState.ilahi.collectionId !== 'downloaded' &&
        !appState.ilahi.tracks.length &&
        !appState.ilahi.loading
      ) {
        loadIlahiCollection(appState.ilahi.collectionId || 'muziksiz');
        break;
      }
      triggerHaptic(haptics, 6);
      render();
      break;

    case 'toggle-huzur-step': {
      const done = store.toggleHuzurDailyStep(target.dataset.step);
      triggerHaptic(haptics, done ? 16 : 8);
      if (done) showToast('Manevi adım tamamlandı ✓');
      break;
    }

    case 'toggle-huzur-bookmark': {
      const added = store.toggleHuzurBookmark({
        id: target.dataset.bmId,
        kind: target.dataset.bmKind || 'ayet',
        title: target.dataset.bmTitle || '',
        sub: target.dataset.bmSub || '',
        mood: target.dataset.bmMood || store.state.huzur?.selectedMood || 'sukunet'
      });
      triggerHaptic(haptics, 10);
      showToast(added ? 'Yer imlerine kaydedildi ⭐' : 'Yer imlerinden kaldırıldı.');
      break;
    }

    case 'open-mood-zikir':
      if (target.dataset.id) store.setActiveZikir(target.dataset.id);
      appState.kuranSubTab = 'zikir';
      setTab('zikir');
      triggerHaptic(haptics, 10);
      break;

    case 'huzur-select-surah':
      huzurAudio.selectSurah(target.dataset.id, huzurAudio.isPlaying);
      triggerHaptic(haptics, 8);
      break;

    case 'huzur-toggle-play':
      huzurAudio.togglePlay(target.dataset.id || store.state.huzur?.activeSurahId || 'insirah');
      triggerHaptic(haptics, 10);
      break;

    case 'huzur-prev-surah':
      huzurAudio.stepSurah(-1);
      triggerHaptic(haptics, 8);
      break;

    case 'huzur-next-surah':
      huzurAudio.stepSurah(1);
      triggerHaptic(haptics, 8);
      break;

    case 'huzur-seek-bar': {
      const rect = target.getBoundingClientRect();
      if (rect.width > 0) {
        huzurAudio.seekRatio((e.clientX - rect.left) / rect.width);
      }
      break;
    }

    case 'huzur-set-nature':
      huzurAudio.setNatureSound(target.dataset.id);
      triggerHaptic(haptics, 8);
      break;

    case 'huzur-font-size':
      store.setHuzurSettings({ fontSize: target.dataset.size || 'md' });
      triggerHaptic(haptics, 6);
      break;

    case 'huzur-toggle-translit':
      store.setHuzurSettings({ showTranslit: !store.state.huzur?.showTranslit });
      triggerHaptic(haptics, 6);
      break;

    case 'huzur-set-kuran-mode': {
      const mode = target.dataset.mode === 'cuz' ? 'cuz' : 'sure';
      store.setHuzurSettings({ kuranMode: mode });
      if (mode === 'cuz') {
        loadJuzForReader(appState.juzReader.juzNum || store.state.huzur?.activeJuz || 1);
      }
      triggerHaptic(haptics, 6);
      break;
    }

    case 'open-juz-reader': {
      const n = Math.max(1, Math.min(30, Number(target.dataset.juz) || 1));
      store.setHuzurSettings({ kuranMode: 'cuz', activeJuz: n });
      appState.kuranSubTab = 'ruh';
      appState.huzurSubTab = 'kuran';
      setTab('zikir');
      loadJuzForReader(n);
      triggerHaptic(haptics, 8);
      break;
    }

    case 'huzur-select-juz': {
      const n = Math.max(1, Math.min(30, Number(target.dataset.juz) || 1));
      loadJuzForReader(n);
      triggerHaptic(haptics, 6);
      break;
    }

    case 'huzur-step-juz': {
      const delta = Number(target.dataset.delta) || 1;
      const cur = appState.juzReader.juzNum || 1;
      const next = ((cur - 1 + delta + 30) % 30) + 1;
      loadJuzForReader(next);
      triggerHaptic(haptics, 6);
      break;
    }

    case 'huzur-juz-surah-filter':
      appState.juzReader.surahFilter = target.dataset.surah || 'all';
      appState.juzReader.page = 0;
      render();
      break;

    case 'huzur-juz-page':
      appState.juzReader.page = Math.max(0, Number(target.dataset.page) || 0);
      render();
      mainEl.querySelector('.huzur-player-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;

    case 'huzur-toggle-juz-play': {
      const n = appState.juzReader.juzNum || 1;
      const ayahs = appState.juzReader.data?.ayahs || [];
      if (ayahs.length) {
        huzurAudio.toggleJuzPlay(n, ayahs);
        triggerHaptic(haptics, 10);
      }
      break;
    }

    case 'huzur-play-juz-ayah': {
      const idx = Number(target.dataset.index) || 0;
      const n = appState.juzReader.juzNum || 1;
      const ayahs = appState.juzReader.data?.ayahs || [];
      if (ayahs.length) {
        huzurAudio.playJuzAyah(idx, ayahs, n);
        triggerHaptic(haptics, 8);
      }
      break;
    }

    case 'huzur-prev-juz-ayah':
      huzurAudio.stepJuzAyah(-1);
      triggerHaptic(haptics, 8);
      break;

    case 'huzur-next-juz-ayah':
      huzurAudio.stepJuzAyah(1);
      triggerHaptic(haptics, 8);
      break;

    case 'ilahi-select-collection':
      loadIlahiCollection(target.dataset.id || 'muziksiz');
      triggerHaptic(haptics, 6);
      break;

    case 'ilahi-search': {
      const inp = document.getElementById('ilahi-search-input');
      runIlahiSearch(inp ? inp.value : appState.ilahi.query);
      break;
    }

    case 'ilahi-play-track': {
      const tid = target.dataset.id;
      const pool =
        appState.ilahi.collectionId === 'downloaded'
          ? (store.state.huzur?.downloadedIlahis || [])
          : appState.ilahi.tracks;
      const tr = pool.find((t) => t.id === tid);
      if (tr) {
        huzurAudio.toggleIlahiPlay(tr, pool, getOfflineIlahiPlaybackUrl);
        triggerHaptic(haptics, 8);
      }
      break;
    }

    case 'ilahi-toggle-play': {
      const pool =
        appState.ilahi.collectionId === 'downloaded'
          ? (store.state.huzur?.downloadedIlahis || [])
          : appState.ilahi.tracks;
      huzurAudio.toggleIlahiPlay(null, pool, getOfflineIlahiPlaybackUrl);
      triggerHaptic(haptics, 10);
      break;
    }

    case 'ilahi-prev':
      huzurAudio.stepIlahi(-1, true, getOfflineIlahiPlaybackUrl);
      triggerHaptic(haptics, 8);
      break;

    case 'ilahi-next':
      huzurAudio.stepIlahi(1, true, getOfflineIlahiPlaybackUrl);
      triggerHaptic(haptics, 8);
      break;

    case 'ilahi-download-track': {
      const tid = target.dataset.id;
      const pool = [
        ...(appState.ilahi.tracks || []),
        ...(store.state.huzur?.downloadedIlahis || [])
      ];
      const tr = pool.find((t) => t.id === tid);
      if (!tr || appState.ilahi.downloadingIds[tid]) break;
      appState.ilahi.downloadingIds[tid] = true;
      render();
      downloadIlahiTrack(tr)
        .then((meta) => {
          delete appState.ilahi.downloadingIds[tid];
          store.saveDownloadedIlahi(meta);
          triggerHaptic(haptics, 16);
          showToast(`"${meta.title}" indirildi ve çevrimdışı eklendi ✓`);
        })
        .catch((err) => {
          delete appState.ilahi.downloadingIds[tid];
          render();
          showToast(err?.message || 'İndirme başarısız.');
        });
      break;
    }

    case 'ilahi-remove-download': {
      const tid = target.dataset.id;
      const existing = (store.state.huzur?.downloadedIlahis || []).find((d) => d.id === tid);
      if (existing?.url) removeOfflineIlahiCache(existing.url);
      store.removeDownloadedIlahi(tid);
      showToast('İndirilen ilahi kaldırıldı.');
      break;
    }

    case 'add-personal-dua': {
      const inputEl = document.getElementById('huzur-dua-input');
      const moodEl = document.getElementById('huzur-dua-mood');
      const val = inputEl?.value.trim() || '';
      if (!val) {
        showToast('Lütfen dua metni yazın.');
        break;
      }
      store.addPersonalDua(val, moodEl?.value || store.state.huzur?.selectedMood || 'sukunet');
      triggerHaptic(haptics, 14);
      showToast('Duan kişisel defterine eklendi 🤲');
      break;
    }

    case 'amin-personal-dua':
      store.incrementPersonalDuaAmin(target.dataset.id);
      triggerHaptic(haptics, 10);
      break;

    case 'toggle-dua-answered':
      store.togglePersonalDuaAnswered(target.dataset.id);
      triggerHaptic(haptics, 12);
      break;

    case 'delete-personal-dua':
      store.deletePersonalDua(target.dataset.id);
      showToast('Dua notu silindi.');
      break;

    case 'toggle-community-amin': {
      const amined = store.toggleCommunityAmin(target.dataset.id);
      triggerHaptic(haptics, 12);
      if (amined) showToast('Âmin! Dualarda buluştuk 🤲');
      break;
    }

    case 'open-auth-modal':
      openAuthModal(target.dataset.mode || 'login');
      break;

    case 'open-firebase-setup':
      openFirebaseSetup();
      break;

    case 'sync-cloud-now':
      auth.pushToCloud(store.state).then((ok) => {
        showToast(
          ok
            ? 'Verileriniz buluta kaydedildi ☁️'
            : `Bulut kaydı başarısız (${auth.cloudErrorCode || 'hata'}).`
        );
      });
      break;

    case 'auth-logout':
      auth.logout().then(() => showToast('Hesaptan çıkış yapıldı; verileriniz hesabınızda güvende.'));
      break;

    case 'set-theme':
      store.updateSettings({ theme: target.dataset.themeVal });
      triggerHaptic(haptics, 8);
      break;

    case 'export-json': {
      const blob = new Blob([store.exportJSON()], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ibadet-takip-yedek-${getTodayStr()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Yedek dosyası indirildi.');
      break;
    }

    case 'import-json':
      importInput.value = '';
      importInput.click();
      break;

    case 'reset-all':
      if (window.confirm('Tüm namaz, oruç ve zikir kayıtlarınız sıfırlanacak. Emin misiniz?')) {
        store.resetAllData();
        showToast('Tüm veriler sıfırlandı.', true);
      }
      break;
  }
});

// Başucu Uyandırma Modu Olayları
nightstandEl.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'test-teheccut-tone') {
    teheccutAlarm.testTone(store.state.settings.teheccutTone || 'cennet_davet', {
      spokenWake: store.state.settings.teheccutSpokenWake !== false,
      scriptIndex: appState.teheccut.spokenWakeOffset
    });
    showToast('🕊️ Uyandırma sesi ve manevi davet çalınıyor...');
  } else if (action === 'stop-teheccut-tone') {
    teheccutAlarm.stopRinging();
    showToast('⏹ Ses durduruldu.');
  } else if (action === 'pick-teheccut-audio') {
    if (teheccutAudioInput) {
      teheccutAudioInput.value = '';
      teheccutAudioInput.click();
    }
  } else if (action === 'next-nightstand-message') {
    appState.teheccut.heartMsgOffset = (appState.teheccut.heartMsgOffset || 0) + 1;
    triggerHaptic(haptics, 8);
    nightstandEl.innerHTML = renderTeheccutNightstand(store.state, appState.teheccut);
  } else if (action === 'stop-teheccut-ring') {
    appState.teheccut.alarmRinging = false;
    teheccutAlarm.stopRinging();
    render();
    showToast('🤍 Rabbim kabul etsin, şimdi abdest vakti!');
  } else if (action === 'complete-teheccut-nightstand') {
    appState.teheccut.alarmRinging = false;
    appState.teheccut.nightstandActive = false;
    teheccutAlarm.stopRinging();
    teheccutAlarm.releaseWakeLock();
    handleTeheccutLogged({ rakats: 2, note: 'Seher vakti' });
  } else if (action === 'exit-teheccut-nightstand') {
    appState.teheccut.alarmRinging = false;
    appState.teheccut.nightstandActive = false;
    teheccutAlarm.stopRinging();
    teheccutAlarm.releaseWakeLock();
    render();
  }
});

nightstandEl.addEventListener('change', (e) => {
  if (e.target?.id === 'nightstand-tone-select') {
    const tone = normalizeTeheccutTone(e.target.value);
    if (tone === 'custom' && !getCustomTeheccutAudioMeta()) {
      e.target.value = normalizeTeheccutTone(store.state.settings.teheccutTone);
      if (teheccutAudioInput) {
        teheccutAudioInput.value = '';
        teheccutAudioInput.click();
      }
      return;
    }
    store.updateSettings({ teheccutTone: tone });
    teheccutAlarm.testTone(tone, {
      spokenWake: store.state.settings.teheccutSpokenWake !== false,
      scriptIndex: appState.teheccut.spokenWakeOffset
    });
    triggerHaptic(haptics, 10);
    showToast('🔊 Alarm sesi değiştirildi ve önizleniyor.');
  }
});

// Tam Ekran Canlı Kilit Ekranı Çıkış Olayı
liveLockEl.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action="exit-live-lockscreen"]');
  if (!target) return;
  appState.widget.liveLockScreenActive = false;
  teheccutAlarm.releaseWakeLock();
  render();
});

// Stüdyo Kaydırıcılarını Anlık Önizleme ile Güncelle & Esma Arama
mainEl.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'esma-search-input') {
    appState.esmaQuery = el.value;
    const grid = document.getElementById('esma-grid-list');
    if (grid) {
      grid.innerHTML = renderEsmaGridHTML(appState.esmaQuery);
    }
    return;
  }
  const rangeKey = el.dataset?.widgetRange;
  if (!rangeKey) return;
  const val = Number(el.value);
  if (rangeKey === 'dockOffsetY') {
    const dock = document.getElementById('lock-dock-area');
    if (dock) dock.style.transform = `translateY(${Math.round(val * 0.45)}px)`;
    const lbl = document.getElementById('studio-dock-pos-label');
    if (lbl) lbl.textContent = val > 95 ? 'Alt Bölge' : (val >= 35 ? 'Orta Bölge' : 'Saat Altı');
  } else if (rangeKey === 'bgPosY') {
    const shell = document.getElementById('lock-phone-shell');
    if (shell) shell.style.backgroundPosition = `center ${val}%`;
    const lbl = document.getElementById('studio-bgpos-label');
    if (lbl) lbl.textContent = `%${val}`;
  } else if (rangeKey === 'glassOpacity') {
    const pct = Math.round(Math.max(35, Math.min(92, val)));
    const alpha = (pct / 100).toFixed(2);
    mainEl.querySelectorAll('#lock-phone-shell .lock-widget-box, #lock-phone-shell .lock-vakit-strip').forEach((node) => {
      node.style.background = `rgba(14, 28, 44, ${alpha})`;
    });
    const lbl = document.getElementById('studio-glass-label');
    if (lbl) lbl.textContent = `%${pct}`;
  }
});

mainEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target?.id === 'ilahi-search-input') {
    e.preventDefault();
    runIlahiSearch(e.target.value);
  }
});

// Kilit Ekranı Stüdyosu Sürükle-Bırak (Pointer Events: Dokunmatik & Fare Uyumlu)
let widgetDrag = null;

function clearDragVisuals() {
  if (widgetDrag?.ghostEl) widgetDrag.ghostEl.remove();
  document.querySelectorAll('.widget-drag-ghost').forEach((n) => n.remove());
  mainEl.querySelectorAll('.dragging, .drop-target').forEach((n) => n.classList.remove('dragging', 'drop-target'));
}

mainEl.addEventListener('pointerdown', (e) => {
  if (e.button !== undefined && e.button !== 0) return;

  // Özet Düzenleme Modu Kart Sürükle-Bırak (butonlara basılmadıysa tüm satır veya tutamak sürüklenebilir)
  const dashRowEl = !e.target.closest('button') ? e.target.closest('[data-dash-drag]') : null;
  if (dashRowEl) {
    const rect = dashRowEl.getBoundingClientRect();
    widgetDrag = {
      mode: 'dash_card',
      fromCardId: dashRowEl.dataset.dashDrag,
      sourceEl: dashRowEl,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      started: false,
      ghostEl: null
    };
    return;
  }

  const handleEl = e.target.closest('[data-block-handle]');
  const slotEl = !handleEl ? e.target.closest('[data-widget-slot]') : null;
  const paletteEl = !handleEl && !slotEl ? e.target.closest('[data-palette-widget]') : null;
  const sourceEl = handleEl ? handleEl.closest('[data-block-wrap]') : (slotEl || paletteEl);
  if (!sourceEl) return;

  const rect = sourceEl.getBoundingClientRect();
  widgetDrag = {
    mode: handleEl ? 'block' : (slotEl ? 'slot' : 'palette'),
    fromSlot: slotEl ? Number(slotEl.dataset.widgetSlot) : null,
    widgetId: paletteEl ? paletteEl.dataset.paletteWidget : null,
    fromBlock: handleEl ? handleEl.dataset.blockHandle : null,
    sourceEl,
    startX: e.clientX,
    startY: e.clientY,
    offsetX: e.clientX - rect.left,
    offsetY: e.clientY - rect.top,
    width: rect.width,
    started: false,
    ghostEl: null
  };
});

window.addEventListener('pointermove', (e) => {
  if (!widgetDrag) return;
  const dx = e.clientX - widgetDrag.startX;
  const dy = e.clientY - widgetDrag.startY;
  if (!widgetDrag.started) {
    if (Math.hypot(dx, dy) < 6) return;
    widgetDrag.started = true;
    widgetDrag.sourceEl.classList.add('dragging');
    const ghost = widgetDrag.sourceEl.cloneNode(true);
    ghost.classList.remove('dragging', 'selected-slot');
    ghost.classList.add('widget-drag-ghost');
    ghost.style.width = `${widgetDrag.width}px`;
    ghost.style.left = `${e.clientX - widgetDrag.offsetX}px`;
    ghost.style.top = `${e.clientY - widgetDrag.offsetY}px`;
    document.body.appendChild(ghost);
    widgetDrag.ghostEl = ghost;
  }

  widgetDrag.ghostEl.style.left = `${e.clientX - widgetDrag.offsetX}px`;
  widgetDrag.ghostEl.style.top = `${e.clientY - widgetDrag.offsetY}px`;

  mainEl.querySelectorAll('.drop-target').forEach((n) => n.classList.remove('drop-target'));
  const els = document.elementsFromPoint(e.clientX, e.clientY);
  if (widgetDrag.mode === 'dash_card') {
    const overDash = els.map((x) => x.closest?.('[data-dash-drag]')).find(Boolean);
    if (overDash && overDash.dataset.dashDrag !== widgetDrag.fromCardId) {
      overDash.classList.add('drop-target');
    }
  } else if (widgetDrag.mode === 'block') {
    const overBlock = els.map((x) => x.closest?.('[data-block-wrap]')).find(Boolean);
    if (overBlock && overBlock.dataset.blockWrap !== widgetDrag.fromBlock) {
      overBlock.classList.add('drop-target');
    }
  } else {
    const overSlot = els.map((x) => x.closest?.('[data-widget-slot]')).find(Boolean);
    if (overSlot && (widgetDrag.mode === 'palette' || Number(overSlot.dataset.widgetSlot) !== widgetDrag.fromSlot)) {
      overSlot.classList.add('drop-target');
    }
  }
});

function finishWidgetDrag(e) {
  if (!widgetDrag) return;
  const d = widgetDrag;
  clearDragVisuals();
  widgetDrag = null;
  if (!d.started) return;

  appState.widget._suppressClick = true;
  setTimeout(() => {
    appState.widget._suppressClick = false;
  }, 90);

  const els = document.elementsFromPoint(e.clientX, e.clientY);

  if (d.mode === 'dash_card') {
    const overDash = els.map((x) => x.closest?.('[data-dash-drag]')).find(Boolean);
    const toCardId = overDash?.dataset.dashDrag;
    if (toCardId && toCardId !== d.fromCardId && store.reorderDashboardCard(d.fromCardId, toCardId)) {
      triggerHaptic(store.state.settings.haptics, 14);
      showToast('Kart sırası güncellendi ✓');
    }
    return;
  }

  const cfg = mergeWidgetConfig(store.state.settings.widgetConfig);

  if (d.mode === 'block') {
    const overBlock = els.map((x) => x.closest?.('[data-block-wrap]')).find(Boolean);
    const toBlock = overBlock?.dataset.blockWrap;
    if (toBlock && toBlock !== d.fromBlock) {
      const nextOrder = [...cfg.blocksOrder];
      const fromIdx = nextOrder.indexOf(d.fromBlock);
      const toIdx = nextOrder.indexOf(toBlock);
      if (fromIdx !== -1 && toIdx !== -1) {
        [nextOrder[fromIdx], nextOrder[toIdx]] = [nextOrder[toIdx], nextOrder[fromIdx]];
        store.updateWidgetConfig({ blocksOrder: nextOrder });
        triggerHaptic(store.state.settings.haptics, 14);
        showToast('Blok sırası değiştirildi ✓');
      }
    }
    return;
  }

  const overSlot = els.map((x) => x.closest?.('[data-widget-slot]')).find(Boolean);
  if (!overSlot) return;
  const toSlot = Number(overSlot.dataset.widgetSlot);
  const nextSlots = [...cfg.slots];

  if (d.mode === 'slot' && d.fromSlot !== toSlot) {
    [nextSlots[d.fromSlot], nextSlots[toSlot]] = [nextSlots[toSlot], nextSlots[d.fromSlot]];
    appState.widget.selectedSlot = null;
    store.updateWidgetConfig({ slots: nextSlots });
    triggerHaptic(store.state.settings.haptics, 14);
    showToast('Araçların yeri değiştirildi ✓');
  } else if (d.mode === 'palette' && d.widgetId) {
    nextSlots[toSlot] = d.widgetId;
    appState.widget.selectedSlot = null;
    store.updateWidgetConfig({ slots: nextSlots });
    triggerHaptic(store.state.settings.haptics, 14);
    showToast('Araç sürüklenip yerleştirildi ✓');
  }
}

window.addEventListener('pointerup', finishWidgetDrag);
window.addEventListener('pointercancel', () => {
  widgetDrag = null;
  clearDragVisuals();
});

// Ayar Input Değişiklikleri & Çizelge Tarihe Git
mainEl.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'huzur-juz-select') {
    loadJuzForReader(Number(el.value) || 1);
    return;
  }
  if (el.id === 'guide-reciter-select') {
    appState.guide.reciterId = el.value || 'maher';
    store.updateSettings({ guideReciter: appState.guide.reciterId });
    showToast('İmam kıraati kaydedildi ✓');
    return;
  }
  if (el.id === 'guide-voice-select') {
    appState.guide.voiceURI = el.value || 'auto';
    return;
  }
  if (el.id === 'teheccut-voice-select') {
    const uri = el.value || 'auto';
    store.updateSettings({ teheccutVoiceURI: uri });
    teheccutAlarm.testTone(store.state.settings.teheccutTone || 'cennet_davet', {
      spokenWake: true,
      scriptIndex: appState.teheccut.spokenWakeOffset,
      voiceURI: uri,
      preferRecorded: false
    });
    showToast('Konuşma sesi güncellendi ✓');
    return;
  }
  if (el.id === 'matrix-jump-date' && el.value) {
    appState.matrixEndDate = el.value;
    render();
    return;
  }
  if (el.dataset?.widgetRange) {
    const key = el.dataset.widgetRange;
    const raw = Number(el.value);
    const val = key === 'glassOpacity' ? Math.max(0.35, Math.min(0.92, raw / 100)) : raw;
    store.updateWidgetConfig({ [key]: val });
    return;
  }
  if (el.dataset?.widgetCfg) {
    store.updateWidgetConfig({ [el.dataset.widgetCfg]: el.checked });
    return;
  }
  const setting = el.dataset?.setting;
  if (!setting) return;

  if (el.type === 'checkbox') {
    store.updateSettings({ [setting]: el.checked });
    if (setting === 'remindersEnabled') {
      if (el.checked) {
        requestReminderPermission().then((perm) => {
          if (perm === 'granted' || perm === 'unsupported') {
            showToast('🔔 Namaz hatırlatıcısı açıldı!');
          } else {
            store.updateSettings({ remindersEnabled: false });
            showToast('Bildirim için tarayıcı izni gerekiyor.');
          }
        });
      } else {
        showToast('🔕 Namaz hatırlatıcısı kapatıldı.');
      }
    } else if (setting === 'prayerSoundAlert') {
      if (el.checked) teheccutAlarm.playPhrase('mescid_can', 0.35);
      showToast(el.checked ? '🔔 Vakit girince yumuşak sesli uyarı çalacak.' : 'Vakit sesli uyarısı kapatıldı.');
    } else if (setting === 'teheccutEnabled') {
      if (el.checked) {
        requestReminderPermission().then((perm) => {
          showToast(
            perm === 'granted'
              ? '🌌 Teheccüt uyanış & teşvik bildirimleri açıldı!'
              : 'Teheccüt hatırlatıcıları uygulama içi olarak aktif.'
          );
        });
      } else {
        showToast('Teheccüt bildirimleri kapatıldı.');
      }
    } else if (setting === 'teheccutSpokenWake') {
      showToast(el.checked ? '🗣️ Sesli manevi uyandırma sözleri açıldı.' : 'Yalnızca melodi ile uyandırılacak.');
    } else if (setting === 'teheccutSleepReminder') {
      showToast(el.checked ? '🌙 Akşam niyet / erken uyku hatırlatması açıldı.' : 'Akşam niyet hatırlatması kapatıldı.');
    } else if (setting === 'kuslukEnabled') {
      if (el.checked) {
        requestReminderPermission().then((perm) => {
          showToast(
            perm === 'granted'
              ? '☀️ Kuşluk vakti bildirimleri açıldı!'
              : 'Kuşluk hatırlatıcıları uygulama içi olarak aktif.'
          );
        });
      } else {
        showToast('Kuşluk bildirimleri kapatıldı.');
      }
    } else if (setting === 'kuslukSpokenWake') {
      showToast(el.checked ? '🗣️ Sesli Kuşluk daveti sözleri açıldı.' : 'Yalnızca melodi ile hatırlatılacak.');
    } else if (setting === 'lockScreenBar') {
      if (el.checked) {
        requestReminderPermission().then(async (perm) => {
          if (perm === 'granted') {
            await updateLockScreenPrayerBar(store.state.settings, store.getSummary());
            showToast('📌 Kilit ekranı sabit vakit çubuğu açıldı!');
          } else {
            store.updateSettings({ lockScreenBar: false });
            showToast('Sabit çubuk için tarayıcı bildirim izni gerekir.');
          }
        });
      } else {
        clearLockScreenPrayerBar();
        showToast('Kilit ekranı vakit çubuğu kapatıldı.');
      }
    }
  } else if (el.tagName === 'SELECT') {
    const val = setting === 'reminderMinutes' ? Number(el.value) || 15 : el.value;
    store.updateSettings({ [setting]: val });
  } else if (el.type === 'number') {
    const val = Math.max(1, Math.min(60, Number(el.value) || 6));
    store.updateSettings({ [setting]: val });
  }
});

// Kilit Ekranı Duvar Kağıdı Arka Plan Seçimi
widgetBgInput.addEventListener('change', () => {
  const file = widgetBgInput.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      appState.widget.customImageUrl = reader.result;
      render();
      showToast('Arka plan fotoğrafı uygulandı ✓');
    }
  };
  reader.onerror = () => {
    showToast('Fotoğraf yüklenemedi.');
  };
  reader.readAsDataURL(file);
});

// JSON Yedek Geri Yükleme
importInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    store.importJSON(text);
    showToast('Yedek başarıyla geri yüklendi!', true);
  } catch (err) {
    showToast(err.message || 'Yedek dosyası okunamadı.');
  }
});

if (teheccutAudioInput) {
  teheccutAudioInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const meta = await saveCustomTeheccutAudio(file);
      store.updateSettings({ teheccutTone: 'custom' });
      await teheccutAlarm.testTone('custom');
      triggerHaptic(haptics, 14);
      showToast(`🎵 "${meta.name}" alarm sesi olarak ayarlandı!`);
    } catch (err) {
      showToast(err?.message || 'Ses dosyası kaydedilemedi.');
    }
  });
}

// Store güncellendiğinde yeniden çiz, kilit çubuğunu senkronize et ve bulut aktifse kaydet
store.subscribe((nextState, meta = {}) => {
  render();
  if (nextState.settings.lockScreenBar) {
    updateLockScreenPrayerBar(nextState.settings, store.getSummary(), nextState);
  }
  if (!meta.skipCloudSave) {
    auth.scheduleCloudSave(nextState);
  }
});

auth.subscribe(() => render());

window.addEventListener('pagehide', () => auth.flushCloudSave());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    auth.flushCloudSave();
  } else {
    lastReminderCheckMin = new Date().getMinutes();
    runMinuteReminderChecks();
  }
});
window.addEventListener('focus', () => {
  lastReminderCheckMin = new Date().getMinutes();
  runMinuteReminderChecks();
});

// Auth & Bulut Senkronizasyon başlat
auth.init({
  onCloudDataLoaded: (cloudData) => {
    try {
      store.replaceFromCloud(cloudData);
      showToast('Bulut verileriniz yüklendi ☁️');
    } catch {
      // sessiz geç
    }
  },
  onSessionChange: (user, opts) => {
    store.switchProfile(user?.uid || null, opts);
  }
});

// Service Worker Kaydı (Web PWA çevrimdışı çalışma; Capacitor paketinde yerel www kullanılır)
if ('serviceWorker' in navigator && !isCapacitorNative()) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// PWA Kısayol Bağlantısı (?tab=vakitler|hoca|widgets|hatim)
const urlTab = new URLSearchParams(window.location.search).get('tab');
if (urlTab === 'vakitler') {
  appState.tab = 'namaz';
  appState.namazSubTab = 'vakitler';
} else if (urlTab === 'teheccut') {
  appState.tab = 'namaz';
  appState.namazSubTab = 'teheccut';
} else if (urlTab === 'hoca') {
  appState.tab = 'namaz';
  appState.namazSubTab = 'guide';
} else if (urlTab === 'widgets') {
  appState.tab = 'more';
  appState.moreSubTab = 'widgets';
} else if (urlTab === 'hatim') {
  appState.tab = 'zikir';
  appState.kuranSubTab = 'hatim';
} else if (urlTab && TAB_TITLES[urlTab]) {
  appState.tab = urlTab;
}

// Canlı Kıble Pusulası Sensörü
function handleQiblaOrientation(event) {
  if (!appState.qibla.active) return;
  let heading = null;
  if (typeof event.webkitCompassHeading === 'number' && Number.isFinite(event.webkitCompassHeading)) {
    heading = event.webkitCompassHeading;
  } else if (typeof event.alpha === 'number' && Number.isFinite(event.alpha)) {
    heading = (360 - event.alpha) % 360;
  }
  if (!Number.isFinite(heading)) return;

  appState.qibla.heading = heading;
  const qibla = calculateQiblaBearing(store.state.settings.city, store.state.settings.customCoords);
  const needleDeg = qibla.bearing - heading;
  const normDiff = Math.abs(((needleDeg + 540) % 360) - 180);
  const aligned = normDiff <= 6;

  const ringEl = document.getElementById('qibla-ring');
  const statusEl = document.getElementById('qibla-status');
  if (ringEl) ringEl.style.transform = `rotate(${needleDeg.toFixed(1)}deg)`;
  if (statusEl) {
    statusEl.classList.toggle('aligned', aligned);
    statusEl.textContent = aligned
      ? '✨ Kıble Yönündesiniz!'
      : `Kâbe için ${Math.round(normDiff)}° çevirin`;
  }
  if (aligned && !appState.qibla.alignedNotified) {
    appState.qibla.alignedNotified = true;
    triggerHaptic(store.state.settings.haptics, 22);
  } else if (!aligned) {
    appState.qibla.alignedNotified = false;
  }
}

async function startQiblaCompass() {
  try {
    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      const perm = await DeviceOrientationEvent.requestPermission();
      if (perm !== 'granted') {
        showToast('Pusula için cihaz yönelim izni verilmedi.');
        return;
      }
    }
    if (typeof window.DeviceOrientationEvent === 'undefined') {
      showToast('Bu cihazda pusula sensörü bulunamadı; açı bilgisini kullanabilirsiniz.');
      return;
    }
    appState.qibla.active = true;
    appState.qibla.status = 'Telefonu düz tutup yavaşça çevirin...';
    window.addEventListener('deviceorientationabsolute', handleQiblaOrientation, true);
    window.addEventListener('deviceorientation', handleQiblaOrientation, true);
    render();
    showToast('🧭 Canlı Kıble pusulası başlatıldı.');
  } catch {
    showToast('Pusula sensörü başlatılamadı.');
  }
}

function stopQiblaCompass() {
  appState.qibla.active = false;
  appState.qibla.heading = null;
  appState.qibla.alignedNotified = false;
  window.removeEventListener('deviceorientationabsolute', handleQiblaOrientation, true);
  window.removeEventListener('deviceorientation', handleQiblaOrientation, true);
}

// Haftalık İbadet Karnesi Paylaşılabilir PNG Kartı
async function shareWeeklyReportPNG() {
  const report = store.getWeeklyReport();
  const summary = store.getSummary();
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, W * 0.4, H);
  grad.addColorStop(0, '#071324');
  grad.addColorStop(0.55, '#0f2744');
  grad.addColorStop(1, '#103b3e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(240, 195, 94, 0.52)';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5CE73';
  ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('İBADET TAKİP • HAFTALIK KARNE', W / 2, 120);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 54px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`${report.gradeEmoji} ${report.gradeLabel} (${report.weeklyScore} Puan)`, W / 2, 198);

  ctx.fillStyle = '#FDE68A';
  ctx.font = '800 84px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`%${report.prayerPct}`, W / 2, 330);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '600 26px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`Namaz İstikrarı (${report.totalPrayersDone}/${report.totalPrayersPossible} vakit • ${report.perfectDays7d} Tam Gün)`, W / 2, 382);

  // 7 günlük sütun grafik
  const baseX = 140;
  const colW = (W - 280) / 7;
  report.days.forEach((d, idx) => {
    const cx = baseX + idx * colW + colW / 2;
    const maxH = 210;
    const fillH = Math.max(18, Math.round((d.pct / 100) * maxH));
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(cx - 22, 435, 44, maxH);
    ctx.fillStyle = d.pct >= 100 ? '#F0C35E' : d.pct >= 80 ? '#10B981' : '#60A5FA';
    ctx.fillRect(cx - 22, 435 + (maxH - fillH), 44, fillH);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(d.shortLabel, cx, 685);
  });

  // 6 istatistik kartı (3x2)
  const boxes = [
    { lbl: 'TEHECCÜT', val: `${report.teheccutNights7d} Gece` },
    { lbl: 'KUŞLUK (DUHÂ)', val: `${report.kuslukDays7d} Gün` },
    { lbl: 'KILINAN KAZA', val: `${report.kazaPrayed7d} Vakit` },
    { lbl: 'TUTULAN ORUÇ', val: `${report.fasts7d} Gün` },
    { lbl: 'ÇEKİLEN ZİKİR', val: `${formatNumber(report.zikir7d)}` },
    { lbl: 'AKTİF GÜN', val: `${report.activeDays7d} / 7` }
  ];
  boxes.forEach((b, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const bx = 95 + col * 305;
    const by = 740 + row * 170;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(bx, by, 280, 140);
    ctx.strokeStyle = 'rgba(240,195,94,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, 280, 140);
    ctx.fillStyle = '#FDE68A';
    ctx.font = '800 38px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(b.val, bx + 140, by + 68);
    ctx.fillStyle = 'rgba(255,255,255,0.74)';
    ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(b.lbl, bx + 140, by + 110);
  });

  ctx.fillStyle = 'rgba(255,255,255,0.84)';
  ctx.font = 'italic 600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(report.encouragementMsg.slice(0, 76), W / 2, 1150);

  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`${store.state.settings.city} • ${getHijriDate(new Date()).formatted}`, W / 2, 1235);

  const blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
  if (!blob) return;
  const filename = `ibadet-takip-haftalik-karne-${getTodayStr()}.png`;
  if (canShareWallpaperFile(blob, filename)) {
    try {
      await navigator.share({
        title: 'Haftalık İbadet Karnem',
        files: [new File([blob], filename, { type: 'image/png' })]
      });
      return;
    } catch {
      // Paylaşım iptal edilirse indir
    }
  }
  triggerBlobDownload(blob, filename);
  showToast('📊 Haftalık ibadet karnesi PNG olarak indirildi ✓');
}

function openOnboardingModal() {
  localStorage.setItem('ibadet_takip_onboarded_v1', '1');
  openModal('Hızlı Kullanım Rehberi', renderOnboardingModal(), () => {
    document.getElementById('btn-onboarding-city')?.addEventListener('click', () => {
      closeModal();
      openCityPicker();
    });
    document.getElementById('btn-onboarding-start')?.addEventListener('click', () => {
      closeModal();
    });
  });
}

// İlk Başlatma
render();

if (store.state.settings.lockScreenBar) {
  updateLockScreenPrayerBar(store.state.settings, store.getSummary());
}

// İlk açılışta henüz şehir seçilmediyse otomatik konum algılamayı dene
if (!store.state.settings.cityAutoDetected) {
  detectUserCity(true);
}

// İlk kullanımda karşılama rehberini göster
if (!localStorage.getItem('ibadet_takip_onboarded_v1') && store.state.logs.length === 0) {
  openOnboardingModal();
}
