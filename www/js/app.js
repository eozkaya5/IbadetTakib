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
  isStandaloneMode
} from './utils.js';
import { getNextPrayerCountdown, findNearestCity, getTahajjudInfo } from './prayerTimes.js';
import { GUIDE_PRAYERS, getSurahAudioUrl, buildPrayerSteps, hocaVoice } from './prayerGuide.js';
import {
  requestReminderPermission,
  sendSweetNotification,
  checkAndFirePrayerReminder,
  checkAndFireTeheccutReminder,
  sendTeheccutNotification,
  buildSampleSweetReminder,
  updateLockScreenPrayerBar,
  clearLockScreenPrayerBar
} from './reminders.js';
import {
  TEHECCUT_SERIES_TARGETS,
  buildTeheccutNotification,
  downloadTeheccutICS,
  teheccutAlarm,
  getNextTeheccutBlessing,
  buildWeeklySeriesMotivation,
  generateTeheccutCertificatePNG
} from './teheccut.js';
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
import { getHijriDate } from './islamic.js';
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
  renderInstallGuideModal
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
  kuranSubTab: 'hatim', // 'hatim' | 'yasin' | 'zikir'
  hatimFilter: 'all', // 'all' | 'remaining' | 'done'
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
    blessingSeed: 0,
    previewKind: 'wake_call',
    nightstandActive: false,
    alarmRinging: false,
    lastTriggeredWakeMs: 0
  },
  calYear: nowInit.getFullYear(),
  calMonth: nowInit.getMonth(),
  dashboardDate: getTodayStr(),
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
const widgetBgInput = document.createElement('input');
widgetBgInput.type = 'file';
widgetBgInput.accept = 'image/*';
widgetBgInput.className = 'hidden';
document.body.appendChild(widgetBgInput);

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
        activeStamp: appState.activeStamp
      });
      break;
    case 'namaz':
      mainEl.innerHTML = renderNamaz(state, summary, {
        namazSubTab: appState.namazSubTab,
        matrixEndDate: appState.matrixEndDate,
        activeStamp: appState.activeStamp,
        guideState: appState.guide,
        teheccutState: appState.teheccut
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
        hatimFilter: appState.hatimFilter
      });
      break;
    case 'more':
      mainEl.innerHTML = renderMore(state, summary, {
        moreSubTab: appState.moreSubTab,
        authState: auth,
        widgetState: appState.widget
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
setInterval(() => {
  const now = new Date();
  const s = store.state.settings;
  const minuteChanged = now.getMinutes() !== lastReminderCheckMin;
  if (minuteChanged) {
    lastReminderCheckMin = now.getMinutes();
    checkAndFirePrayerReminder(s);
    checkAndFireTeheccutReminder(s, store.getSummary());
    if (s.lockScreenBar) {
      updateLockScreenPrayerBar(s, store.getSummary(), store.state);
    }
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
      if (
        diffFromWakeMs >= 0 &&
        diffFromWakeMs <= 60000 &&
        !appState.teheccut.alarmRinging &&
        appState.teheccut.lastTriggeredWakeMs !== tInfo.targetWakeMs
      ) {
        appState.teheccut.alarmRinging = true;
        appState.teheccut.lastTriggeredWakeMs = tInfo.targetWakeMs;
        teheccutAlarm.startRinging(s.teheccutTone || 'ney_chime');
        const n = buildTeheccutNotification('wake_call', s, store.getSummary());
        sendTeheccutNotification(n.title, n.body, true);
      }
      nightstandEl.innerHTML = renderTeheccutNightstand(store.state, appState.teheccut);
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
        await auth.init((cloudData) => {
          store.importJSON(JSON.stringify({ data: cloudData }));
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
          if (auth.user?.isCloud) await auth.pullFromCloud();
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
        showToast(ok ? 'Verileriniz buluta senkronize edildi ☁️' : 'Senkronizasyon başarısız oldu.');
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
      showToast('Hesaptan çıkış yapıldı.');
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

    case 'set-namaz-subtab':
      if (target.dataset.subtab !== 'guide') stopGuideVoice();
      appState.namazSubTab = target.dataset.subtab;
      render();
      break;

    case 'enable-reminders': {
      const alreadyActive =
        store.state.settings.remindersEnabled &&
        'Notification' in window &&
        Notification.permission === 'granted';

      if (alreadyActive) {
        store.updateSettings({ remindersEnabled: false });
        triggerHaptic(haptics, 10);
        showToast('🔕 Namaz hatırlatıcısı kapatıldı.');
        break;
      }

      requestReminderPermission().then(async (perm) => {
        if (perm === 'granted') {
          store.updateSettings({ remindersEnabled: true });
          const sample = buildSampleSweetReminder(store.state.settings.city);
          await sendSweetNotification(sample.title, sample.body);
          showToast('🔔 Namaz hatırlatıcısı açıldı!');
        } else if (perm === 'denied') {
          showToast('Tarayıcı bildirim izni kapalı; tarayıcı ayarlarından açabilirsiniz.');
        } else {
          store.updateSettings({ remindersEnabled: true });
          showToast('Namaz hatırlatıcısı uygulama içi kart olarak açıldı.');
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

    case 'set-teheccut-wake-mode':
      store.updateSettings({ teheccutWakeMode: target.dataset.mode || 'last_third' });
      triggerHaptic(haptics, 8);
      showToast('Teheccüt uyanış saati güncellendi ✓');
      break;

    case 'set-teheccut-tone': {
      const tone = target.dataset.tone || 'ney_chime';
      store.updateSettings({ teheccutTone: tone });
      teheccutAlarm.testTone(tone);
      triggerHaptic(haptics, 10);
      break;
    }

    case 'test-teheccut-tone':
      teheccutAlarm.testTone(store.state.settings.teheccutTone || 'ney_chime');
      showToast('🔊 Teheccüt uyandırma sesi çalınıyor...');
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

    case 'log-teheccut': {
      const rk = Number(target.dataset.rakats) || 2;
      handleTeheccutLogged({ rakats: rk });
      break;
    }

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
                    showToast('Kilit ekranı çubuğu için tarayıcı bildirim izni gerekir.');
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
      const reduced = store.completePrayerKaza(key, 1);
      if (reduced > 0) {
        triggerHaptic(haptics, 14);
        const info = PRAYER_LIST.find((p) => p.key === key);
        showToast(`${info?.label || key} kaza kılındı (−1)`, true);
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
      const reduced = store.completeFullDayKaza(1);
      if (reduced > 0) {
        triggerHaptic(haptics, 22);
        showToast(`1 tam gün kaza düşüldü (${reduced} vakit) ✓`, true);
      }
      break;
    }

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
      render();
      break;

    case 'open-hatim-subtab':
      appState.kuranSubTab = target.dataset.subtab || 'hatim';
      setTab('zikir');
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

    case 'open-auth-modal':
      openAuthModal(target.dataset.mode || 'login');
      break;

    case 'open-firebase-setup':
      openFirebaseSetup();
      break;

    case 'sync-cloud-now':
      auth.pushToCloud(store.state).then((ok) => {
        showToast(ok ? 'Verileriniz buluta kaydedildi ☁️' : 'Bulut kaydı başarısız.');
      });
      break;

    case 'auth-logout':
      auth.logout().then(() => showToast('Hesaptan çıkış yapıldı.'));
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
    teheccutAlarm.testTone(store.state.settings.teheccutTone || 'ney_chime');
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

// Tam Ekran Canlı Kilit Ekranı Çıkış Olayı
liveLockEl.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action="exit-live-lockscreen"]');
  if (!target) return;
  appState.widget.liveLockScreenActive = false;
  teheccutAlarm.releaseWakeLock();
  render();
});

// Stüdyo Kaydırıcılarını Anlık Önizleme ile Güncelle
mainEl.addEventListener('input', (e) => {
  const el = e.target;
  const rangeKey = el.dataset?.widgetRange;
  if (!rangeKey) return;
  const val = Number(el.value);
  if (rangeKey === 'dockOffsetY') {
    const dock = document.getElementById('lock-dock-area');
    if (dock) dock.style.transform = `translateY(${Math.round(val * 0.45)}px)`;
  } else if (rangeKey === 'bgPosY') {
    const shell = document.getElementById('lock-phone-shell');
    if (shell) shell.style.backgroundPosition = `center ${val}%`;
  } else if (rangeKey === 'glassOpacity') {
    const alpha = Math.max(0.35, Math.min(0.92, val / 100)).toFixed(2);
    mainEl.querySelectorAll('#lock-phone-shell .lock-widget-box, #lock-phone-shell .lock-vakit-strip').forEach((node) => {
      node.style.background = `rgba(14, 28, 44, ${alpha})`;
    });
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
    if (Math.hypot(dx, dy) < 8) return;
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
  if (widgetDrag.mode === 'block') {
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
      showToast(el.checked ? '🔔 Namaz hatırlatıcısı açıldı!' : '🔕 Namaz hatırlatıcısı kapatıldı.');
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
    } else if (setting === 'teheccutSleepReminder') {
      showToast(el.checked ? '🌙 Akşam niyet / erken uyku hatırlatması açıldı.' : 'Akşam niyet hatırlatması kapatıldı.');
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

// Store güncellendiğinde yeniden çiz, kilit çubuğunu senkronize et ve bulut aktifse kaydet
store.subscribe((nextState) => {
  render();
  if (nextState.settings.lockScreenBar) {
    updateLockScreenPrayerBar(nextState.settings, store.getSummary(), nextState);
  }
  auth.scheduleCloudSave(nextState);
});

auth.subscribe(() => render());

// Auth & Bulut Senkronizasyon başlat
auth.init((cloudData) => {
  try {
    store.importJSON(JSON.stringify({ data: cloudData }));
    showToast('Bulut verileriniz yüklendi ☁️');
  } catch {
    // sessiz geç
  }
});

// Service Worker Kaydı (Çevrimdışı Çalışma)
if ('serviceWorker' in navigator) {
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

// İlk Başlatma
render();

if (store.state.settings.lockScreenBar) {
  updateLockScreenPrayerBar(store.state.settings, store.getSummary());
}

// İlk açılışta henüz şehir seçilmediyse otomatik konum algılamayı dene
if (!store.state.settings.cityAutoDetected) {
  detectUserCity(true);
}
