// Ana uygulama denetleyicisi: Gezinme, olay yönetimi, PWA kurulumu, tema ve bildirimler

import { store } from './store.js';
import {
  PRAYER_LIST,
  getTodayStr,
  getTodayHeaderTR,
  formatNumber,
  calculateKazaDays,
  calculateKazaDaysByDates,
  triggerHaptic,
  isIOSDevice,
  isStandaloneMode
} from './utils.js';
import {
  renderDashboard,
  renderNamaz,
  renderOruc,
  renderStats,
  renderSettings,
  renderKazaCalcModal,
  renderPrayerAdjustModal,
  renderRecordFastModal,
  renderFastDebtModal,
  renderInstallGuideModal
} from './ui.js';

const TAB_TITLES = {
  dashboard: 'İbadet Takip',
  namaz: 'Namaz Borçları',
  oruc: 'Oruç Takibi',
  stats: 'İstatistik & Geçmiş',
  settings: 'Ayarlar'
};

const appState = {
  tab: 'dashboard',
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  deferredPrompt: null,
  toastTimer: null
};

// DOM Referansları
const mainEl = document.getElementById('main-content');
const headerTitleEl = document.getElementById('header-title');
const headerSubtitleEl = document.getElementById('header-subtitle');
const undoHeaderBtn = document.getElementById('btn-undo-header');
const installHeaderBtn = document.getElementById('btn-install-header');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitleEl = document.getElementById('modal-title');
const modalBodyEl = document.getElementById('modal-body');
const modalCloseBtn = document.getElementById('modal-close');
const toastEl = document.getElementById('toast');
const toastTextEl = document.getElementById('toast-text');
const toastUndoBtn = document.getElementById('toast-undo');
const importInput = document.getElementById('import-file-input');

// Tema Uygulama
function applyTheme(theme) {
  let effective = theme;
  if (theme === 'system') {
    effective = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', effective);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', effective === 'dark' ? '#0B1511' : '#0D5C3E');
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

  applyTheme(state.settings.theme);
  headerTitleEl.textContent = TAB_TITLES[appState.tab] || 'İbadet Takip';
  headerSubtitleEl.textContent = getTodayHeaderTR();
  undoHeaderBtn.disabled = !store.canUndo();

  const canInstall = Boolean(appState.deferredPrompt) || (isIOSDevice() && !isStandaloneMode());
  installHeaderBtn.classList.toggle('hidden', !canInstall);

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === appState.tab);
  });

  switch (appState.tab) {
    case 'dashboard':
      mainEl.innerHTML = renderDashboard(state, summary, { showInstallBanner: canInstall });
      break;
    case 'namaz':
      mainEl.innerHTML = renderNamaz(state, summary);
      break;
    case 'oruc':
      mainEl.innerHTML = renderOruc(state, summary, {
        calYear: appState.calYear,
        calMonth: appState.calMonth
      });
      break;
    case 'stats':
      mainEl.innerHTML = renderStats(state, summary);
      break;
    case 'settings':
      mainEl.innerHTML = renderSettings(state);
      break;
  }
}

function setTab(tab) {
  if (!TAB_TITLES[tab]) return;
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

    case 'trigger-install':
      triggerInstallFlow();
      break;

    case 'open-install-guide':
      openModal('Telefona Kurulum', renderInstallGuideModal(Boolean(appState.deferredPrompt)), () => {
        const btn = document.getElementById('btn-modal-direct-install');
        if (btn) btn.addEventListener('click', () => { closeModal(); triggerInstallFlow(); });
      });
      break;

    case 'cycle-daily': {
      const key = target.dataset.key;
      const today = getTodayStr();
      const curr = store.state.prayers.daily[today]?.[key] || null;
      const next = curr === null ? 'done' : curr === 'done' ? 'missed' : null;
      store.setDailyPrayerStatus(today, key, next);
      triggerHaptic(haptics, 10);
      if (next === 'done') showToast('Vakit kılındı olarak işaretlendi ✓', true);
      else if (next === 'missed') showToast('Vakit kazaya eklendi (+1 borç)', true);
      break;
    }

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
      if (window.confirm('Tüm namaz ve oruç kayıtlarınız sıfırlanacak. Emin misiniz?')) {
        store.resetAllData();
        showToast('Tüm veriler sıfırlandı.', true);
      }
      break;
  }
});

// Ayar Input Değişiklikleri
mainEl.addEventListener('change', (e) => {
  const el = e.target;
  const setting = el.dataset?.setting;
  if (!setting) return;

  if (el.type === 'checkbox') {
    store.updateSettings({ [setting]: el.checked });
  } else if (el.type === 'number') {
    const val = Math.max(1, Math.min(60, Number(el.value) || 6));
    store.updateSettings({ [setting]: val });
  }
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

// Store güncellendiğinde yeniden çiz
store.subscribe(() => render());

// Service Worker Kaydı (Çevrimdışı Çalışma)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// İlk Başlatma
render();
