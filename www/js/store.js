// Yerel veri deposu (localStorage), Geri Al (Undo) yığını ve JSON yedekleme

import { getTodayStr, shiftDateISO, getDateRangeISO, getActivePrayers, PRAYER_LIST, PRAYER_STATUSES, FAST_TYPES } from './utils.js';
import { DEFAULT_ZIKIR_LIST } from './islamic.js';

const STORAGE_KEY = 'ibadet_takip_data_v1';
const UPDATED_AT_KEY = 'ibadet_takip_updated_at_v1';
const ACTIVE_PROFILE_UID_KEY = 'ibadet_takip_active_uid_v1';
const PROFILE_STORAGE_PREFIX = 'ibadet_takip_user_v1_';
const MAX_LOGS = 300;
const MAX_UNDO = 15;

export const DASHBOARD_CARDS = [
  { id: 'vakit_banner', label: 'Namaz Vakti Sayacı', desc: 'Canlı vakit geri sayımı ve bildirim zili', icon: '🕰️' },
  { id: 'holy_day', label: 'Yaklaşan Mübarek Gün', desc: 'Sıradaki kandil ve mübarek gün sayacı', icon: '🗓️' },
  { id: 'quote', label: 'Günün Ayet & Hadisi', desc: 'Günlük ilham veren ayet veya hadis', icon: '✨' },
  { id: 'ruh_hali', label: 'Ruh Haline Göre Huzur', desc: 'Duyguna özel ayet, dua, kıssa ve dinleme', icon: '🌿' },
  { id: 'daily_prayers', label: 'Bugünün Vakitleri & Hoca', desc: 'Günlük vakit işaretleme ve Hoca rehberi', icon: '🕌' },
  { id: 'teheccut', label: 'Teheccüt Serisi & Takip', desc: 'Seher saati ve Pzt–Paz gece serisi', icon: '🌌' },
  { id: 'kusluk', label: 'Kuşluk (Duhâ) Serisi', desc: 'İşrak, Kuşluk ve günlük seri takibi', icon: '☀️' },
  { id: 'yasin', label: 'Yasin-i Şerif Takibi', desc: '41 Yasin okuma çizelgesi ve ilerleme', icon: '📖' },
  { id: 'hero_stats', label: 'Kaza Borcu & İlerleme Özeti', desc: 'Toplam borç, seri ve kaza yüzdesi', icon: '📊' },
  { id: 'kaza_goal', label: 'Günlük Kaza Hedefi', desc: 'Kılınan kazalar, hedef ve 1 gün kaza', icon: '✓' },
  { id: 'zikir_quick', label: 'Zikirmatik Hızlı Sayaç', desc: 'Tek dokunuşla tesbihat ve günlük zikir', icon: '📿' },
  { id: 'hatim_yasin', label: 'Hatim & Yasin Takibi', desc: 'Cüz ve Yasin gruplarına hızlı erişim', icon: '📿' },
  { id: 'fast_quick', label: 'Oruç Hızlı İşlemler', desc: 'Kalan oruç borcu ve hızlı kayıt', icon: '🌙' }
];

const DASHBOARD_LAYOUT_VERSION = 3;
const DEFAULT_DASHBOARD_ORDER = DASHBOARD_CARDS.map((c) => c.id);

export function mergeDashboardLayout(raw) {
  const validSet = new Set(DEFAULT_DASHBOARD_ORDER);
  const rawOrder = Array.isArray(raw?.order) ? raw.order.filter((id) => validSet.has(id)) : [];
  const seen = new Set(rawOrder);
  const order = [...rawOrder];
  const version = Number(raw?.layoutVersion || 1);

  if (version < 3 && rawOrder.length > 0 && !seen.has('ruh_hali')) {
    const dpIdx = order.indexOf('daily_prayers');
    const insertAt = dpIdx >= 0 ? dpIdx : Math.min(3, order.length);
    order.splice(insertAt, 0, 'ruh_hali');
    seen.add('ruh_hali');
  }

  for (const id of DEFAULT_DASHBOARD_ORDER) {
    if (!seen.has(id)) {
      order.push(id);
      seen.add(id);
    }
  }
  if (version < 2 && rawOrder.length > 0) {
    const filtered = order.filter((id) => id !== 'teheccut' && id !== 'kusluk');
    const dpIdx = filtered.indexOf('daily_prayers');
    const insertAt = dpIdx >= 0 ? dpIdx + 1 : filtered.length;
    filtered.splice(insertAt, 0, 'teheccut', 'kusluk');
    order.splice(0, order.length, ...filtered);
  }
  const hidden = Array.isArray(raw?.hidden)
    ? [...new Set(raw.hidden.filter((id) => validSet.has(id)))]
    : [];
  return { order, hidden, layoutVersion: DASHBOARD_LAYOUT_VERSION };
}

function createDefaultState() {
  return {
    version: 1,
    prayers: {
      debt: { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0, vitir: 0 },
      completedKaza: { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0, vitir: 0 },
      daily: {} // { "YYYY-MM-DD": { sabah: "done" | "missed" | null, ... } }
    },
    fasts: {
      debt: 0,
      completedKaza: 0,
      kefaretDebt: 0,
      kefaretCompleted: 0,
      records: [] // { id, date, type, note, createdAt }
    },
    zikir: {
      activeId: 'tesbihat',
      counts: {},
      totalAllTime: 0,
      dailyTotals: {},
      customList: []
    },
    hatim: {
      activeGroupId: 'personal',
      groups: [
        {
          id: 'personal',
          name: 'Kişisel Tam Hatim',
          mode: 'all', // 'all' | 'custom'
          targetJuz: Array.from({ length: 30 }, (_, i) => i + 1),
          checkedJuz: [],
          dailyJuzGoal: 1
        }
      ],
      completedCount: 0,
      history: [] // { id, title, totalJuz, completedAt }
    },
    yasin: {
      title: '41 Yasin-i Şerif',
      target: 41,
      checkedItems: [], // [1, 2, ..., target]
      dailyGoal: 1,
      totalAllTime: 0,
      completedRounds: 0,
      history: [] // { id, title, target, completedAt }
    },
    teheccut: {
      records: [], // [{ id, date, rakats, note, createdAt }]
      totalRakats: 0,
      weeklyGoal: 2,
      seriesTarget: 7, // 3 | 7 | 14 | 21 | 40
      bestStreak: 0,
      completedSeriesCount: 0,
      seriesHistory: [] // [{ id, targetDays, streak, rakats, badgeTitle, completedAt }]
    },
    kusluk: {
      records: [], // [{ id, date, rakats, note, createdAt }]
      totalRakats: 0,
      weeklyGoal: 3,
      seriesTarget: 7,
      bestStreak: 0,
      completedSeriesCount: 0,
      seriesHistory: []
    },
    huzur: {
      selectedMood: 'sukunet',
      activeSurahId: 'insirah',
      kuranMode: 'sure', // 'sure' | 'cuz'
      activeJuz: 1,
      fontSize: 'md', // 'sm' | 'md' | 'lg' | 'xl'
      showTranslit: false,
      dailySteps: {}, // { "YYYY-MM-DD": { ayet: true, dua: false, kissa: false } }
      bookmarks: [], // [{ id, kind, title, sub, mood, createdAt }]
      aminedIds: [], // ['cdua_1', ...]
      duaNotes: [], // [{ id, mood, text, status: 'waiting'|'answered', aminCount, createdAt }]
      downloadedIlahis: [] // [{ id, title, artist, durationSec, sizeBytes, url, downloadedAt }]
    },
    logs: [], // { id, category, action, detail, delta, timestamp }
    settings: {
      includeVitir: true,
      dailyKazaGoal: 6,
      city: 'İstanbul',
      district: '',
      customCoords: null,
      theme: 'system', // 'system' | 'light' | 'dark'
      haptics: true,
      guideGender: 'erkek',
      guideRate: 1.05,
      guideReciter: 'maher',
      guideMuted: false,
      remindersEnabled: false,
      reminderMinutes: 15,
      prayerSoundAlert: false,
      lockScreenBar: false,
      teheccutEnabled: true,
      teheccutWakeMode: 'last_third',
      teheccutTone: 'cennet_davet',
      teheccutSpokenWake: true,
      teheccutVoiceURI: 'auto',
      teheccutSleepReminder: true,
      kuslukEnabled: true,
      kuslukWakeMode: 'optimal',
      kuslukTone: 'cennet_davet',
      kuslukSpokenWake: true,
      widgetConfig: {
        themeId: 'navy',
        clockStyle: 'thin',
        inlineMode: 'prayer',
        glassOpacity: 0.72,
        bgPosY: 50,
        dockOffsetY: 0,
        embedClock: false,
        slots: ['next_prayer', 'ring_prayer', 'ring_kaza'],
        blocksOrder: ['widget_row', 'vakit_strip', 'footer_bar'],
        showVakitStrip: true,
        showFooter: true
      },
      dashboardLayout: {
        order: [...DEFAULT_DASHBOARD_ORDER],
        hidden: [],
        layoutVersion: DASHBOARD_LAYOUT_VERSION
      }
    }
  };
}

class IbadetStore {
  constructor() {
    let savedUid = null;
    try {
      savedUid = localStorage.getItem(ACTIVE_PROFILE_UID_KEY) || null;
    } catch {
      savedUid = null;
    }
    this.activeUid = savedUid;
    this.state = this._load(savedUid);
    this.undoStack = [];
    this.listeners = new Set();
  }

  _profileKey(uid = this.activeUid) {
    return uid ? `${PROFILE_STORAGE_PREFIX}${uid}` : STORAGE_KEY;
  }

  _hasProfileData(uid) {
    try {
      return Boolean(localStorage.getItem(this._profileKey(uid)));
    } catch {
      return false;
    }
  }

  _load(uid = this.activeUid) {
    try {
      const raw = localStorage.getItem(this._profileKey(uid));
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return this._mergeDefaults(parsed);
    } catch {
      return createDefaultState();
    }
  }

  _mergeDefaults(data) {
    const def = createDefaultState();
    return {
      version: 1,
      prayers: {
        debt: { ...def.prayers.debt, ...(data?.prayers?.debt || {}) },
        completedKaza: { ...def.prayers.completedKaza, ...(data?.prayers?.completedKaza || {}) },
        daily: data?.prayers?.daily && typeof data.prayers.daily === 'object' ? data.prayers.daily : {}
      },
      fasts: {
        debt: Math.max(0, Number(data?.fasts?.debt) || 0),
        completedKaza: Math.max(0, Number(data?.fasts?.completedKaza) || 0),
        kefaretDebt: Math.max(0, Number(data?.fasts?.kefaretDebt) || 0),
        kefaretCompleted: Math.max(0, Number(data?.fasts?.kefaretCompleted) || 0),
        records: Array.isArray(data?.fasts?.records) ? data.fasts.records : []
      },
      zikir: {
        activeId: data?.zikir?.activeId || 'tesbihat',
        counts: data?.zikir?.counts && typeof data.zikir.counts === 'object' ? data.zikir.counts : {},
        totalAllTime: Math.max(0, Number(data?.zikir?.totalAllTime) || 0),
        dailyTotals: data?.zikir?.dailyTotals && typeof data.zikir.dailyTotals === 'object' ? data.zikir.dailyTotals : {},
        customList: Array.isArray(data?.zikir?.customList) ? data.zikir.customList : []
      },
      hatim: (() => {
        const rawH = data?.hatim || {};
        const all30 = Array.from({ length: 30 }, (_, i) => i + 1);
        let groups = Array.isArray(rawH.groups) && rawH.groups.length > 0
          ? rawH.groups.map((g) => ({
              id: g.id || `grp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              name: g.name || 'Hatim Grubu',
              mode: g.mode === 'custom' ? 'custom' : 'all',
              targetJuz: g.mode === 'custom' && Array.isArray(g.targetJuz) && g.targetJuz.length > 0
                ? [...new Set(g.targetJuz.map(Number).filter((n) => n >= 1 && n <= 30))].sort((a, b) => a - b)
                : all30,
              checkedJuz: Array.isArray(g.checkedJuz) ? g.checkedJuz.map(Number).filter((n) => n >= 1 && n <= 30) : [],
              dailyJuzGoal: Math.max(1, Number(g.dailyJuzGoal) || 1)
            }))
          : [
              {
                id: 'personal',
                name: rawH.title || 'Kişisel Tam Hatim',
                mode: 'all',
                targetJuz: all30,
                checkedJuz: Array.isArray(rawH.checkedJuz) ? rawH.checkedJuz : [],
                dailyJuzGoal: Math.max(1, Number(rawH.dailyJuzGoal) || 1)
              }
            ];
        const activeGroupId = groups.some((g) => g.id === rawH.activeGroupId) ? rawH.activeGroupId : groups[0].id;
        return {
          activeGroupId,
          groups,
          completedCount: Math.max(0, Number(rawH.completedCount) || 0),
          history: Array.isArray(rawH.history) ? rawH.history : []
        };
      })(),
      yasin: {
        title: data?.yasin?.title || '41 Yasin-i Şerif',
        target: Math.max(1, Math.min(500, Number(data?.yasin?.target) || 41)),
        checkedItems: Array.isArray(data?.yasin?.checkedItems) ? data.yasin.checkedItems : [],
        dailyGoal: Math.max(1, Number(data?.yasin?.dailyGoal) || 1),
        totalAllTime: Math.max(0, Number(data?.yasin?.totalAllTime) || 0),
        completedRounds: Math.max(0, Number(data?.yasin?.completedRounds) || 0),
        history: Array.isArray(data?.yasin?.history) ? data.yasin.history : []
      },
      teheccut: {
        records: Array.isArray(data?.teheccut?.records) ? data.teheccut.records : [],
        totalRakats: Math.max(0, Number(data?.teheccut?.totalRakats) || 0),
        weeklyGoal: Math.max(1, Math.min(7, Number(data?.teheccut?.weeklyGoal) || 2)),
        seriesTarget: Math.max(3, Math.min(90, Number(data?.teheccut?.seriesTarget) || 7)),
        bestStreak: Math.max(0, Number(data?.teheccut?.bestStreak) || 0),
        completedSeriesCount: Math.max(0, Number(data?.teheccut?.completedSeriesCount) || 0),
        seriesHistory: Array.isArray(data?.teheccut?.seriesHistory) ? data.teheccut.seriesHistory : []
      },
      kusluk: {
        records: Array.isArray(data?.kusluk?.records) ? data.kusluk.records : [],
        totalRakats: Math.max(0, Number(data?.kusluk?.totalRakats) || 0),
        weeklyGoal: Math.max(1, Math.min(7, Number(data?.kusluk?.weeklyGoal) || 3)),
        seriesTarget: Math.max(3, Math.min(90, Number(data?.kusluk?.seriesTarget) || 7)),
        bestStreak: Math.max(0, Number(data?.kusluk?.bestStreak) || 0),
        completedSeriesCount: Math.max(0, Number(data?.kusluk?.completedSeriesCount) || 0),
        seriesHistory: Array.isArray(data?.kusluk?.seriesHistory) ? data.kusluk.seriesHistory : []
      },
      huzur: {
        selectedMood: data?.huzur?.selectedMood || 'sukunet',
        activeSurahId: data?.huzur?.activeSurahId || 'insirah',
        kuranMode: ['sure', 'cuz'].includes(data?.huzur?.kuranMode) ? data.huzur.kuranMode : 'sure',
        activeJuz: Math.max(1, Math.min(30, Number(data?.huzur?.activeJuz) || 1)),
        fontSize: ['sm', 'md', 'lg', 'xl'].includes(data?.huzur?.fontSize) ? data.huzur.fontSize : 'md',
        showTranslit: Boolean(data?.huzur?.showTranslit),
        dailySteps: data?.huzur?.dailySteps && typeof data.huzur.dailySteps === 'object' ? data.huzur.dailySteps : {},
        bookmarks: Array.isArray(data?.huzur?.bookmarks) ? data.huzur.bookmarks : [],
        aminedIds: Array.isArray(data?.huzur?.aminedIds) ? data.huzur.aminedIds : [],
        duaNotes: Array.isArray(data?.huzur?.duaNotes) ? data.huzur.duaNotes : [],
        downloadedIlahis: Array.isArray(data?.huzur?.downloadedIlahis) ? data.huzur.downloadedIlahis : []
      },
      logs: Array.isArray(data?.logs) ? data.logs.slice(0, MAX_LOGS) : [],
      settings: {
        ...def.settings,
        ...(data?.settings || {}),
        widgetConfig: {
          ...def.settings.widgetConfig,
          ...(data?.settings?.widgetConfig || {})
        },
        dashboardLayout: mergeDashboardLayout(data?.settings?.dashboardLayout)
      }
    };
  }

  _save() {
    try {
      const nowIso = new Date().toISOString();
      localStorage.setItem(this._profileKey(this.activeUid), JSON.stringify(this.state));
      localStorage.setItem(UPDATED_AT_KEY, nowIso);
      if (this.activeUid) {
        localStorage.setItem(`ibadet_takip_updated_at_${this.activeUid}`, nowIso);
      }
    } catch (e) {
      console.error('Veri kaydedilemedi:', e);
    }
  }

  _pushUndo(label) {
    this.undoStack.push({
      label,
      snapshot: JSON.stringify(this.state)
    });
    if (this.undoStack.length > MAX_UNDO) {
      this.undoStack.shift();
    }
  }

  _addLog(category, action, detail, delta = 0) {
    const entry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      category,
      action,
      detail,
      delta,
      timestamp: new Date().toISOString()
    };
    this.state.logs.unshift(entry);
    if (this.state.logs.length > MAX_LOGS) {
      this.state.logs.length = MAX_LOGS;
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify(meta = {}) {
    this._save();
    for (const fn of this.listeners) {
      fn(this.state, meta);
    }
  }

  hasMeaningfulRecords(st = this.state) {
    if (!st) return false;
    if (Array.isArray(st.logs) && st.logs.length > 0) return true;
    if (st.prayers?.daily && Object.keys(st.prayers.daily).length > 0) return true;
    if (Object.values(st.prayers?.debt || {}).some((v) => Number(v) > 0)) return true;
    if (Object.values(st.prayers?.completedKaza || {}).some((v) => Number(v) > 0)) return true;
    if ((st.fasts?.debt || 0) > 0 || (st.fasts?.completedKaza || 0) > 0 || (st.fasts?.records?.length || 0) > 0) return true;
    if ((st.zikir?.totalAllTime || 0) > 0) return true;
    if (st.hatim?.groups?.some((g) => (g.checkedJuz?.length || 0) > 0)) return true;
    if ((st.yasin?.checkedItems?.length || 0) > 0) return true;
    if ((st.teheccut?.records?.length || 0) > 0) return true;
    if ((st.kusluk?.records?.length || 0) > 0) return true;
    return false;
  }

  _preservedDeviceSettings() {
    const s = this.state?.settings || {};
    return {
      city: s.city || 'İstanbul',
      district: s.district || '',
      customCoords: s.customCoords || null,
      cityAutoDetected: Boolean(s.cityAutoDetected),
      theme: s.theme || 'system'
    };
  }

  /**
   * Hesap girişi / çıkışı sırasında yerel veriyi ilgili profile izole eder.
   * Çıkışta hesap verisi cihazdan temizlenir (bulut/hesap önbelleğinde saklı kalır).
   */
  switchProfile(uid, { carryGuestOnFirstRegister = false, isLogout = false } = {}) {
    const targetUid = uid || null;
    if (targetUid === this.activeUid && !isLogout) return;

    // Önce mevcut oturumun verisini kendi alanına güvenle yaz
    this._save();
    const deviceSettings = this._preservedDeviceSettings();

    if (targetUid) {
      if (this._hasProfileData(targetUid)) {
        this.state = this._load(targetUid);
      } else if (carryGuestOnFirstRegister && this.activeUid === null && this.hasMeaningfulRecords(this.state)) {
        // Misafir olarak girilmiş kayıtlar yeni açılan hesaba aktarılır, misafir alanı temizlenir
        this.state = this._mergeDefaults(JSON.parse(JSON.stringify(this.state)));
        const cleanGuest = createDefaultState();
        cleanGuest.settings = { ...cleanGuest.settings, ...deviceSettings };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanGuest));
        } catch {
          // sessiz
        }
      } else {
        const fresh = createDefaultState();
        fresh.settings = { ...fresh.settings, ...deviceSettings };
        this.state = fresh;
      }
      try {
        localStorage.setItem(ACTIVE_PROFILE_UID_KEY, targetUid);
      } catch {
        // sessiz
      }
    } else {
      try {
        localStorage.removeItem(ACTIVE_PROFILE_UID_KEY);
      } catch {
        // sessiz
      }
      const cleanGuest = createDefaultState();
      cleanGuest.settings = { ...cleanGuest.settings, ...deviceSettings };
      this.state = cleanGuest;
    }

    this.activeUid = targetUid;
    this.undoStack = [];
    this._notify({ skipCloudSave: true });
  }

  replaceFromCloud(payload) {
    if (!payload || !payload.prayers || !payload.fasts) return;
    this.state = this._mergeDefaults(payload);
    this.undoStack = [];
    this._notify({ skipCloudSave: true });
  }

  canUndo() {
    return this.undoStack.length > 0;
  }

  undo() {
    if (this.undoStack.length === 0) return null;
    const prev = this.undoStack.pop();
    this.state = this._mergeDefaults(JSON.parse(prev.snapshot));
    this._notify();
    return prev.label;
  }

  // --- NAMAZ İŞLEMLERİ ---

  /**
   * Kaza namazı kılındı olarak işaretler (borç varsa düşer, her durumda kılınan kazaya ekler).
   */
  completePrayerKaza(key, amount = 1) {
    const count = Math.max(1, Math.round(Number(amount) || 0));
    const currentDebt = this.state.prayers.debt[key] || 0;
    const reduced = Math.min(count, currentDebt);

    const prayerInfo = PRAYER_LIST.find((p) => p.key === key);
    this._pushUndo(`${prayerInfo?.label || key} kaza (+${count})`);

    this.state.prayers.debt[key] = Math.max(0, currentDebt - reduced);
    this.state.prayers.completedKaza[key] = (this.state.prayers.completedKaza[key] || 0) + count;
    this._addLog('namaz', 'Kaza Kılındı', `${prayerInfo?.label || key} namazı (${count} vakit)`, -count);
    this._notify();
    return count;
  }

  /**
   * Kaza namazı borcu ekler.
   */
  addPrayerDebt(key, amount = 1, note = '') {
    const count = Math.max(1, Math.round(Number(amount) || 0));
    const prayerInfo = PRAYER_LIST.find((p) => p.key === key);
    this._pushUndo(`${prayerInfo?.label || key} borç (+${count})`);

    this.state.prayers.debt[key] = (this.state.prayers.debt[key] || 0) + count;
    this._addLog(
      'namaz',
      'Borç Eklendi',
      `${prayerInfo?.label || key} namazı (+${count})${note ? ' — ' + note : ''}`,
      count
    );
    this._notify();
    return count;
  }

  /**
   * 1 tam gün (veya N gün) kaza namazı kılındı olarak tüm aktif vakitlere ekler (borç varsa düşer).
   */
  completeFullDayKaza(days = 1) {
    const d = Math.max(1, Math.round(Number(days) || 1));
    const active = getActivePrayers(this.state.settings.includeVitir);
    let totalAdded = 0;

    this._pushUndo(`${d} tam gün kaza`);
    for (const p of active) {
      const curr = this.state.prayers.debt[p.key] || 0;
      const reduced = Math.min(d, curr);
      if (reduced > 0) {
        this.state.prayers.debt[p.key] = curr - reduced;
      }
      this.state.prayers.completedKaza[p.key] = (this.state.prayers.completedKaza[p.key] || 0) + d;
      totalAdded += d;
    }
    this._addLog('namaz', 'Tam Gün Kaza', `${d} günlük kaza kılındı (${totalAdded} vakit)`, -totalAdded);
    this._notify();
    return totalAdded;
  }

  /**
   * Toplu kaza borcu ekler (hesaplayıcıdan).
   */
  addBulkPrayerDebt(days, mode = 'add') {
    const count = Math.max(0, Math.round(Number(days) || 0));
    if (count <= 0 && mode === 'add') return 0;
    const active = getActivePrayers(this.state.settings.includeVitir);

    this._pushUndo(mode === 'replace' ? 'Toplu borç güncelleme' : `+${count} gün borç`);
    for (const p of active) {
      if (mode === 'replace') {
        this.state.prayers.debt[p.key] = count;
      } else {
        this.state.prayers.debt[p.key] = (this.state.prayers.debt[p.key] || 0) + count;
      }
    }
    const label = mode === 'replace' ? 'Borç Yenilendi' : 'Toplu Borç Eklendi';
    this._addLog('namaz', label, `Tüm aktif vakitlere ${count} gün (${count * active.length} vakit)`, count * active.length);
    this._notify();
    return count;
  }

  /**
   * Günlük namaz durumunu değiştirir: null | done | kaza_done | missed | mosque | sunnah | exempt
   * missed seçildiğinde borca otomatik +1 ekler; missed'den kaza_done'a geçince borçtan -1 düşer ve kılınan kazaya +1 ekler.
   */
  setDailyPrayerStatus(dateStr, key, newStatus) {
    const date = dateStr || getTodayStr();
    if (!this.state.prayers.daily[date]) {
      this.state.prayers.daily[date] = {};
    }
    const prevStatus = this.state.prayers.daily[date][key] || null;
    if (prevStatus === newStatus) return;

    const prayerInfo = PRAYER_LIST.find((p) => p.key === key);
    this._pushUndo(`${prayerInfo?.label || key} (${date})`);

    // Önceki durumun kaza borcu etkisini geri al
    if (prevStatus === 'missed') {
      this.state.prayers.debt[key] = Math.max(0, (this.state.prayers.debt[key] || 0) - 1);
    } else if (prevStatus === 'kaza_done') {
      this.state.prayers.completedKaza[key] = Math.max(0, (this.state.prayers.completedKaza[key] || 0) - 1);
    }

    if (!newStatus) {
      delete this.state.prayers.daily[date][key];
    } else {
      this.state.prayers.daily[date][key] = newStatus;
    }

    // Yeni durumun etkisini uygula
    if (newStatus === 'missed') {
      this.state.prayers.debt[key] = (this.state.prayers.debt[key] || 0) + 1;
      this._addLog('namaz', 'Kaza Gereken', `${prayerInfo?.label || key} (${date}) borca eklendi`, 1);
    } else if (newStatus === 'kaza_done') {
      this.state.prayers.completedKaza[key] = (this.state.prayers.completedKaza[key] || 0) + 1;
      this._addLog('namaz', 'Kazası Kılındı', `${prayerInfo?.label || key} (${date})`, -1);
    } else if (newStatus && PRAYER_STATUSES[newStatus]) {
      this._addLog('namaz', PRAYER_STATUSES[newStatus].label, `${prayerInfo?.label || key} (${date})`, 0);
    }

    this._notify();
  }

  /**
   * Belirli bir günün tüm aktif vakitlerini tek seferde aynı duruma ayarlar.
   */
  setFullDayStatus(dateStr, newStatus) {
    const date = dateStr || getTodayStr();
    const active = getActivePrayers(this.state.settings.includeVitir);
    if (!this.state.prayers.daily[date]) {
      this.state.prayers.daily[date] = {};
    }
    this._pushUndo(`Tüm gün (${date})`);

    for (const p of active) {
      const prevStatus = this.state.prayers.daily[date][p.key] || null;
      if (prevStatus === newStatus) continue;

      if (prevStatus === 'missed') {
        this.state.prayers.debt[p.key] = Math.max(0, (this.state.prayers.debt[p.key] || 0) - 1);
      } else if (prevStatus === 'kaza_done') {
        this.state.prayers.completedKaza[p.key] = Math.max(0, (this.state.prayers.completedKaza[p.key] || 0) - 1);
      }

      if (!newStatus) {
        delete this.state.prayers.daily[date][p.key];
      } else {
        this.state.prayers.daily[date][p.key] = newStatus;
      }

      if (newStatus === 'missed') {
        this.state.prayers.debt[p.key] = (this.state.prayers.debt[p.key] || 0) + 1;
      } else if (newStatus === 'kaza_done') {
        this.state.prayers.completedKaza[p.key] = (this.state.prayers.completedKaza[p.key] || 0) + 1;
      }
    }

    const lbl = newStatus ? (PRAYER_STATUSES[newStatus]?.label || newStatus) : 'Temizlendi';
    this._addLog('namaz', `Tam Gün: ${lbl}`, `${date} (${active.length} vakit)`, 0);
    this._notify();
  }

  /**
   * Tarih aralığındaki seçili vakitleri toplu olarak işaretler (borçlarla otomatik senkronize).
   */
  bulkStampPrayers({ startDate, endDate, prayerKeys, status }) {
    const dates = getDateRangeISO(startDate, endDate, 120);
    if (dates.length === 0 || !Array.isArray(prayerKeys) || prayerKeys.length === 0) return 0;

    const newStatus = status === 'clear' ? null : status;
    this._pushUndo(`Toplu namaz (${dates.length} gün)`);

    let changed = 0;
    for (const date of dates) {
      if (!this.state.prayers.daily[date]) this.state.prayers.daily[date] = {};
      for (const key of prayerKeys) {
        const prevStatus = this.state.prayers.daily[date][key] || null;
        if (prevStatus === newStatus) continue;

        if (prevStatus === 'missed') {
          this.state.prayers.debt[key] = Math.max(0, (this.state.prayers.debt[key] || 0) - 1);
        } else if (prevStatus === 'kaza_done') {
          this.state.prayers.completedKaza[key] = Math.max(0, (this.state.prayers.completedKaza[key] || 0) - 1);
        }

        if (!newStatus) {
          delete this.state.prayers.daily[date][key];
        } else {
          this.state.prayers.daily[date][key] = newStatus;
        }

        if (newStatus === 'missed') {
          this.state.prayers.debt[key] = (this.state.prayers.debt[key] || 0) + 1;
        } else if (newStatus === 'kaza_done') {
          this.state.prayers.completedKaza[key] = (this.state.prayers.completedKaza[key] || 0) + 1;
        }
        changed++;
      }
    }

    const lbl = newStatus ? (PRAYER_STATUSES[newStatus]?.label || newStatus) : 'Temizlendi';
    this._addLog('namaz', `Toplu İşlem: ${lbl}`, `${startDate} → ${endDate} (${changed} vakit)`, 0);
    this._notify();
    return changed;
  }

  // --- ORUÇ İŞLEMLERİ ---

  addFastDebt(days = 1, kind = 'kaza', note = '') {
    const count = Math.max(1, Math.round(Number(days) || 0));
    this._pushUndo(`Oruç borcu (+${count})`);
    if (kind === 'kefaret') {
      this.state.fasts.kefaretDebt += count;
      this._addLog('oruc', 'Kefaret/Adak Borcu', `+${count} gün${note ? ' — ' + note : ''}`, count);
    } else {
      this.state.fasts.debt += count;
      this._addLog('oruc', 'Oruç Borcu Eklendi', `+${count} gün kaza orucu${note ? ' — ' + note : ''}`, count);
    }
    this._notify();
    return count;
  }

  /**
   * Oruç tutuldu kaydı ekler. Tür kaza ise borçtan 1 düşer; kefaret ise kefaret borcundan 1 düşer.
   */
  recordFast({ date, type = 'kaza', note = '' }) {
    const fastDate = date || getTodayStr();
    const typeInfo = FAST_TYPES[type] || FAST_TYPES.kaza;
    this._pushUndo(`${typeInfo.label} kaydı`);

    const rec = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      date: fastDate,
      type,
      note: (note || '').trim(),
      createdAt: new Date().toISOString()
    };
    this.state.fasts.records.unshift(rec);

    if (type === 'kaza') {
      if (this.state.fasts.debt > 0) {
        this.state.fasts.debt -= 1;
      }
      this.state.fasts.completedKaza += 1;
      this._addLog('oruc', 'Kaza Orucu Tutuldu', `${fastDate}${rec.note ? ' — ' + rec.note : ''}`, -1);
    } else if (type === 'kefaret') {
      if (this.state.fasts.kefaretDebt > 0) {
        this.state.fasts.kefaretDebt -= 1;
      }
      this.state.fasts.kefaretCompleted += 1;
      this._addLog('oruc', 'Kefaret Orucu Tutuldu', `${fastDate}${rec.note ? ' — ' + rec.note : ''}`, -1);
    } else {
      this._addLog('oruc', `${typeInfo.label} Tutuldu`, `${fastDate}${rec.note ? ' — ' + rec.note : ''}`, 0);
    }

    this._notify();
    return rec;
  }

  /**
   * Hızlı kaza orucu düşme (toplu veya 1 gün).
   */
  completeFastKazaQuick(count = 1) {
    const n = Math.max(1, Math.round(Number(count) || 0));
    const actual = Math.min(n, this.state.fasts.debt);
    if (actual <= 0) return 0;

    this._pushUndo(`Kaza orucu (-${actual})`);
    this.state.fasts.debt -= actual;
    this.state.fasts.completedKaza += actual;

    if (actual === 1) {
      this.state.fasts.records.unshift({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        date: getTodayStr(),
        type: 'kaza',
        note: 'Hızlı kayıt',
        createdAt: new Date().toISOString()
      });
    }
    this._addLog('oruc', 'Kaza Orucu Tutuldu', `${actual} gün kaza orucu düşüldü`, -actual);
    this._notify();
    return actual;
  }

  deleteFastRecord(id) {
    const idx = this.state.fasts.records.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    const rec = this.state.fasts.records[idx];
    this._pushUndo('Oruç kaydı silme');

    this.state.fasts.records.splice(idx, 1);
    if (rec.type === 'kaza') {
      this.state.fasts.debt += 1;
      this.state.fasts.completedKaza = Math.max(0, this.state.fasts.completedKaza - 1);
    } else if (rec.type === 'kefaret') {
      this.state.fasts.kefaretDebt += 1;
      this.state.fasts.kefaretCompleted = Math.max(0, this.state.fasts.kefaretCompleted - 1);
    }
    this._addLog('oruc', 'Kayıt Silindi', `${rec.date} (${FAST_TYPES[rec.type]?.short || rec.type})`, 0);
    this._notify();
    return true;
  }

  /**
   * Oruç takviminde tek bir günü doğrudan işaretler/değiştirir (borçlarla otomatik senkronize).
   */
  stampFastDate(dateStr, status) {
    const date = dateStr || getTodayStr();
    const desired = status === 'clear' ? null : status;
    const existingIdx = this.state.fasts.records.findIndex((r) => r.date === date);
    const existing = existingIdx !== -1 ? this.state.fasts.records[existingIdx] : null;
    const nextType = existing && existing.type === desired ? null : desired;

    if (!existing && !nextType) return null;
    this._pushUndo(`Oruç (${date})`);

    // Eski kaydın etkisini geri al
    if (existing) {
      this.state.fasts.records.splice(existingIdx, 1);
      if (existing.type === 'kaza') {
        this.state.fasts.debt += 1;
        this.state.fasts.completedKaza = Math.max(0, this.state.fasts.completedKaza - 1);
      } else if (existing.type === 'debt') {
        this.state.fasts.debt = Math.max(0, this.state.fasts.debt - 1);
      } else if (existing.type === 'kefaret') {
        this.state.fasts.kefaretDebt += 1;
        this.state.fasts.kefaretCompleted = Math.max(0, this.state.fasts.kefaretCompleted - 1);
      }
    }

    // Yeni kaydı uygula
    if (nextType) {
      this.state.fasts.records.unshift({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        date,
        type: nextType,
        note: '',
        createdAt: new Date().toISOString()
      });

      if (nextType === 'kaza') {
        if (this.state.fasts.debt > 0) this.state.fasts.debt -= 1;
        this.state.fasts.completedKaza += 1;
        this._addLog('oruc', 'Kaza Orucu Tutuldu', date, -1);
      } else if (nextType === 'debt') {
        this.state.fasts.debt += 1;
        this._addLog('oruc', 'Oruç Borcu İşaretlendi', date, 1);
      } else if (nextType === 'kefaret') {
        if (this.state.fasts.kefaretDebt > 0) this.state.fasts.kefaretDebt -= 1;
        this.state.fasts.kefaretCompleted += 1;
        this._addLog('oruc', 'Kefaret Orucu Tutuldu', date, -1);
      } else {
        this._addLog('oruc', `${FAST_TYPES[nextType]?.label || nextType}`, date, 0);
      }
    }

    this._notify();
    return nextType;
  }

  /**
   * Tarih aralığındaki tüm günleri toplu olarak oruç durumuyla işaretler.
   */
  bulkStampFasts({ startDate, endDate, status }) {
    const dates = getDateRangeISO(startDate, endDate, 120);
    if (dates.length === 0) return 0;

    const desired = status === 'clear' ? null : status;
    this._pushUndo(`Toplu oruç (${dates.length} gün)`);

    let changed = 0;
    for (const date of dates) {
      const existingIdx = this.state.fasts.records.findIndex((r) => r.date === date);
      const existing = existingIdx !== -1 ? this.state.fasts.records[existingIdx] : null;
      if ((existing?.type || null) === desired) continue;

      if (existing) {
        this.state.fasts.records.splice(existingIdx, 1);
        if (existing.type === 'kaza') {
          this.state.fasts.debt += 1;
          this.state.fasts.completedKaza = Math.max(0, this.state.fasts.completedKaza - 1);
        } else if (existing.type === 'debt') {
          this.state.fasts.debt = Math.max(0, this.state.fasts.debt - 1);
        } else if (existing.type === 'kefaret') {
          this.state.fasts.kefaretDebt += 1;
          this.state.fasts.kefaretCompleted = Math.max(0, this.state.fasts.kefaretCompleted - 1);
        }
      }

      if (desired) {
        this.state.fasts.records.unshift({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          date,
          type: desired,
          note: 'Toplu kayıt',
          createdAt: new Date().toISOString()
        });
        if (desired === 'kaza') {
          if (this.state.fasts.debt > 0) this.state.fasts.debt -= 1;
          this.state.fasts.completedKaza += 1;
        } else if (desired === 'debt') {
          this.state.fasts.debt += 1;
        } else if (desired === 'kefaret') {
          if (this.state.fasts.kefaretDebt > 0) this.state.fasts.kefaretDebt -= 1;
          this.state.fasts.kefaretCompleted += 1;
        }
      }
      changed++;
    }

    const lbl = desired ? (FAST_TYPES[desired]?.label || desired) : 'Temizlendi';
    this._addLog('oruc', `Toplu Oruç: ${lbl}`, `${startDate} → ${endDate} (${changed} gün)`, 0);
    this._notify();
    return changed;
  }

  // --- ZİKİRMATİK İŞLEMLERİ ---

  getAllZikirs() {
    return [...DEFAULT_ZIKIR_LIST, ...(this.state.zikir.customList || [])];
  }

  setActiveZikir(id) {
    this.state.zikir.activeId = id;
    this._notify();
  }

  incrementZikir(id) {
    const key = id || this.state.zikir.activeId || 'tesbihat';
    const curr = this.state.zikir.counts[key] || 0;
    const item = this.getAllZikirs().find((z) => z.id === key);
    const target = item?.target || 33;
    const next = curr + 1;
    this.state.zikir.counts[key] = next;
    this.state.zikir.totalAllTime = (this.state.zikir.totalAllTime || 0) + 1;
    const today = getTodayStr();
    this.state.zikir.dailyTotals[today] = (this.state.zikir.dailyTotals[today] || 0) + 1;
    this._notify();
    return { count: next, target, completedRound: next > 0 && next % target === 0 };
  }

  resetZikir(id) {
    const key = id || this.state.zikir.activeId || 'tesbihat';
    if ((this.state.zikir.counts[key] || 0) === 0) return;
    this._pushUndo('Zikir sayacını sıfırla');
    this.state.zikir.counts[key] = 0;
    this._notify();
  }

  addCustomZikir({ title, arabic = '', target = 33, id = '' }) {
    const cleanTitle = (title || '').trim();
    if (!cleanTitle) return null;
    const itemId = id || `custom_${Date.now()}`;
    const existing = this.state.zikir.customList.find((z) => z.id === itemId);
    if (existing) {
      this.state.zikir.activeId = existing.id;
      this._notify();
      return existing;
    }
    const item = {
      id: itemId,
      title: cleanTitle,
      arabic: (arabic || '').trim(),
      target: Math.max(1, Math.min(10000, Number(target) || 33)),
      custom: true
    };
    this.state.zikir.customList.push(item);
    this.state.zikir.activeId = item.id;
    this._notify();
    return item;
  }

  deleteCustomZikir(id) {
    const idx = this.state.zikir.customList.findIndex((z) => z.id === id);
    if (idx === -1) return false;
    this.state.zikir.customList.splice(idx, 1);
    delete this.state.zikir.counts[id];
    if (this.state.zikir.activeId === id) {
      this.state.zikir.activeId = 'tesbihat';
    }
    this._notify();
    return true;
  }

  // --- HATİM (ÇOKLU GRUP & 30 CÜZ) İŞLEMLERİ ---

  getActiveHatimGroup() {
    const groups = this.state.hatim.groups || [];
    return groups.find((g) => g.id === this.state.hatim.activeGroupId) || groups[0];
  }

  setActiveHatimGroup(id) {
    if (this.state.hatim.groups.some((g) => g.id === id)) {
      this.state.hatim.activeGroupId = id;
      this._notify();
    }
  }

  createHatimGroup({ name, mode = 'all', targetJuz = [], dailyJuzGoal = 1 }) {
    const all30 = Array.from({ length: 30 }, (_, i) => i + 1);
    const cleanMode = mode === 'custom' ? 'custom' : 'all';
    const cleanTarget = cleanMode === 'custom'
      ? [...new Set(targetJuz.map(Number).filter((n) => n >= 1 && n <= 30))].sort((a, b) => a - b)
      : all30;
    if (cleanTarget.length === 0) return null;

    this._pushUndo('Yeni hatim grubu');
    const grp = {
      id: `grp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      name: (name || '').trim() || (cleanMode === 'custom' ? 'Hatim Grubu' : 'Tam Hatim'),
      mode: cleanMode,
      targetJuz: cleanTarget,
      checkedJuz: [],
      dailyJuzGoal: Math.max(1, Math.min(30, Number(dailyJuzGoal) || 1))
    };
    this.state.hatim.groups.push(grp);
    this.state.hatim.activeGroupId = grp.id;
    this._addLog('hatim', 'Yeni Grup Oluşturuldu', `${grp.name} (${grp.targetJuz.length} cüz)`, 0);
    this._notify();
    return grp;
  }

  updateHatimGroup(id, { name, mode, targetJuz, dailyJuzGoal }) {
    const grp = this.state.hatim.groups.find((g) => g.id === id);
    if (!grp) return false;
    const all30 = Array.from({ length: 30 }, (_, i) => i + 1);

    this._pushUndo('Hatim grubu düzenle');
    if (typeof name === 'string' && name.trim()) grp.name = name.trim();
    if (mode === 'all' || mode === 'custom') grp.mode = mode;
    if (grp.mode === 'all') {
      grp.targetJuz = all30;
    } else if (Array.isArray(targetJuz) && targetJuz.length > 0) {
      grp.targetJuz = [...new Set(targetJuz.map(Number).filter((n) => n >= 1 && n <= 30))].sort((a, b) => a - b);
      grp.checkedJuz = grp.checkedJuz.filter((n) => grp.targetJuz.includes(n));
    }
    if (dailyJuzGoal !== undefined) {
      grp.dailyJuzGoal = Math.max(1, Math.min(30, Number(dailyJuzGoal) || 1));
    }
    this._notify();
    return true;
  }

  deleteHatimGroup(id) {
    if (this.state.hatim.groups.length <= 1) return false;
    const idx = this.state.hatim.groups.findIndex((g) => g.id === id);
    if (idx === -1) return false;
    this._pushUndo('Hatim grubu sil');
    this.state.hatim.groups.splice(idx, 1);
    if (this.state.hatim.activeGroupId === id) {
      this.state.hatim.activeGroupId = this.state.hatim.groups[0].id;
    }
    this._notify();
    return true;
  }

  toggleJuz(juzNum) {
    const grp = this.getActiveHatimGroup();
    if (!grp) return false;
    const n = Number(juzNum);
    if (!grp.targetJuz.includes(n)) return false;
    const idx = grp.checkedJuz.indexOf(n);
    this._pushUndo(`${grp.name} — ${n}. Cüz`);
    let checked = false;
    if (idx === -1) {
      grp.checkedJuz.push(n);
      grp.checkedJuz.sort((a, b) => a - b);
      checked = true;
      this._addLog('hatim', 'Cüz Okundu', `${grp.name}: ${n}. Cüz (${grp.checkedJuz.length}/${grp.targetJuz.length})`, 0);
    } else {
      grp.checkedJuz.splice(idx, 1);
      checked = false;
    }
    this._notify();
    return checked;
  }

  checkNextJuz() {
    const grp = this.getActiveHatimGroup();
    if (!grp) return null;
    const set = new Set(grp.checkedJuz);
    for (const n of grp.targetJuz) {
      if (!set.has(n)) {
        this.toggleJuz(n);
        return n;
      }
    }
    return null;
  }

  completeHatimAndRestart() {
    const grp = this.getActiveHatimGroup();
    if (!grp) return;
    this._pushUndo('Hatim tamamla');
    this.state.hatim.completedCount += 1;
    this.state.hatim.history.unshift({
      id: `${Date.now()}`,
      title: grp.name,
      totalJuz: grp.targetJuz.length,
      completedAt: new Date().toISOString()
    });
    grp.checkedJuz = [];
    this._addLog('hatim', 'Hatim Tamamlandı', `${grp.name} (${grp.targetJuz.length} cüz)`, 0);
    this._notify();
  }

  resetHatimProgress() {
    const grp = this.getActiveHatimGroup();
    if (!grp || grp.checkedJuz.length === 0) return;
    this._pushUndo('Hatim sıfırla');
    grp.checkedJuz = [];
    this._notify();
  }

  // --- YASİN-İ ŞERİF İŞLEMLERİ ---

  toggleYasinItem(num) {
    const n = Number(num);
    const target = this.state.yasin.target || 41;
    if (n < 1 || n > target) return false;
    const arr = this.state.yasin.checkedItems;
    const idx = arr.indexOf(n);
    this._pushUndo(`${n}. Yasin`);
    let checked = false;
    if (idx === -1) {
      arr.push(n);
      arr.sort((a, b) => a - b);
      this.state.yasin.totalAllTime = (this.state.yasin.totalAllTime || 0) + 1;
      checked = true;
      this._addLog('hatim', 'Yasin Okundu', `${n}. Yasin tamamlandı (${arr.length}/${target})`, 0);
    } else {
      arr.splice(idx, 1);
      this.state.yasin.totalAllTime = Math.max(0, (this.state.yasin.totalAllTime || 0) - 1);
      checked = false;
    }
    this._notify();
    return checked;
  }

  checkNextYasin() {
    const target = this.state.yasin.target || 41;
    const set = new Set(this.state.yasin.checkedItems);
    for (let i = 1; i <= target; i++) {
      if (!set.has(i)) {
        this.toggleYasinItem(i);
        return i;
      }
    }
    return null;
  }

  updateYasinConfig({ title, target, dailyGoal }) {
    this._pushUndo('Yasin hedef güncelle');
    if (typeof title === 'string') {
      this.state.yasin.title = title.trim() || 'Yasin-i Şerif Takibi';
    }
    if (target !== undefined) {
      const cleanTarget = Math.max(1, Math.min(500, Math.round(Number(target) || 41)));
      this.state.yasin.target = cleanTarget;
      this.state.yasin.checkedItems = this.state.yasin.checkedItems.filter((n) => n <= cleanTarget);
    }
    if (dailyGoal !== undefined) {
      this.state.yasin.dailyGoal = Math.max(1, Math.min(100, Math.round(Number(dailyGoal) || 1)));
    }
    this._notify();
  }

  completeYasinAndRestart() {
    this._pushUndo('Yasin hedefi tamamla');
    this.state.yasin.completedRounds += 1;
    this.state.yasin.history.unshift({
      id: `${Date.now()}`,
      title: this.state.yasin.title || 'Yasin-i Şerif',
      target: this.state.yasin.target,
      completedAt: new Date().toISOString()
    });
    this.state.yasin.checkedItems = [];
    this._addLog('hatim', 'Yasin Hedefi Tamamlandı', `${this.state.yasin.title} (${this.state.yasin.target} Yasin)`, 0);
    this._notify();
  }

  resetYasinProgress() {
    if (this.state.yasin.checkedItems.length === 0) return;
    this._pushUndo('Yasin sıfırla');
    this.state.yasin.checkedItems = [];
    this._notify();
  }

  // --- TEHECCÜT & KUŞLUK (DUHÂ) ORTAK SERİ MOTORU ---

  _computeSeriesStats(slice, today, tiers, defaultGoal = 2) {
    const records = slice?.records || [];
    const datesSet = new Set(records.map((r) => r.date));
    const rakatsByDate = {};
    for (const r of records) {
      rakatsByDate[r.date] = (rakatsByDate[r.date] || 0) + (Number(r.rakats) || 2);
    }
    const doneToday = datesSet.has(today);
    const totalDays = datesSet.size;
    const totalRakats = records.reduce((acc, r) => acc + (Number(r.rakats) || 2), 0);

    const nowD = new Date();
    const monOffset = (nowD.getDay() + 6) % 7;
    const monIso = shiftDateISO(today, -monOffset);
    const weekShort = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const weekDays = [];
    let thisWeek = 0;
    let thisWeekRakats = 0;
    for (let i = 0; i < 7; i++) {
      const iso = shiftDateISO(monIso, i);
      const rk = rakatsByDate[iso] || 0;
      const done = Boolean(rk);
      if (done) {
        thisWeek++;
        thisWeekRakats += rk;
      }
      weekDays.push({
        iso,
        shortLabel: weekShort[i],
        dayNum: Number(iso.slice(8, 10)),
        done,
        isToday: iso === today,
        isFuture: iso > today,
        rakats: rk
      });
    }

    let streak = 0;
    let cursor = doneToday ? today : shiftDateISO(today, -1);
    while (datesSet.has(cursor) && streak < 365) {
      streak++;
      cursor = shiftDateISO(cursor, -1);
    }

    const seriesTarget = slice?.seriesTarget || 7;
    const isRoundComplete = streak > 0 && streak % seriesTarget === 0;
    const seriesProgress = streak === 0
      ? 0
      : (isRoundComplete ? (doneToday ? seriesTarget : 0) : streak % seriesTarget);
    const seriesPct = Math.min(100, Math.round((seriesProgress / Math.max(1, seriesTarget)) * 100));
    const bestStreak = Math.max(slice?.bestStreak || 0, streak);
    const sunIso = shiftDateISO(monIso, 6);
    const completedThisWeek = (slice?.seriesHistory || []).filter((h) => {
      const d = (h.completedAt || '').slice(0, 10);
      return d >= monIso && d <= sunIso;
    }).length;

    let tier = tiers[0];
    if (totalDays >= 30) tier = tiers[5];
    else if (totalDays >= 15) tier = tiers[4];
    else if (totalDays >= 7) tier = tiers[3];
    else if (totalDays >= 3) tier = tiers[2];
    else if (totalDays >= 1) tier = tiers[1];

    return {
      doneToday,
      totalDays,
      totalRakats,
      thisWeek,
      thisWeekRakats,
      weekKey: monIso,
      completedThisWeek,
      weeklyGoal: slice?.weeklyGoal || defaultGoal,
      weekDays,
      streak,
      bestStreak,
      seriesTarget,
      seriesProgress,
      seriesPct,
      completedSeriesCount: slice?.completedSeriesCount || 0,
      seriesHistory: slice?.seriesHistory || [],
      tier
    };
  }

  _recordSunnahPrayer(sliceKey, meta, { date = getTodayStr(), rakats = 2, note = '' } = {}) {
    const cleanRakats = Math.max(2, Math.min(20, Math.round(Number(rakats) || 2)));
    const slice = this.state[sliceKey];
    this._pushUndo(`${meta.title} (+${cleanRakats} rekat)`);
    const entry = {
      id: `${meta.idPrefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: date || getTodayStr(),
      rakats: cleanRakats,
      note: (note || '').trim(),
      createdAt: new Date().toISOString()
    };
    slice.records.unshift(entry);
    slice.totalRakats = (slice.totalRakats || 0) + cleanRakats;
    this._addLog(sliceKey, `${meta.title} Kılındı`, `${cleanRakats} rekat ${meta.desc}`, 0);

    const today = getTodayStr();
    const statsAfter = this._computeSeriesStats(slice, today, meta.tiers, meta.defaultGoal);
    slice.bestStreak = Math.max(slice.bestStreak || 0, statsAfter.streak);

    const target = slice.seriesTarget || 7;
    let seriesCompleted = null;
    const streakNow = statsAfter.streak;
    const roundNumber = Math.max(1, Math.floor(streakNow / Math.max(1, target)));
    const isCycleHit = streakNow > 0 && streakNow % target === 0;
    const alreadyAwarded = (slice.seriesHistory || []).some(
      (h) => h.targetDays === target && h.streak === streakNow
    );
    const fullWeekJustHit =
      statsAfter.thisWeek === 7 &&
      !(slice.seriesHistory || []).some((h) => h.weekKey === statsAfter.weekKey);

    if (isCycleHit && !alreadyAwarded) {
      seriesCompleted = {
        id: `${meta.idPrefix}_ser_${Date.now()}`,
        targetDays: target,
        roundNumber,
        streak: streakNow,
        totalRakats: slice.totalRakats,
        weekDone: statsAfter.thisWeek,
        weekRakats: statsAfter.thisWeekRakats,
        ...(statsAfter.thisWeek === 7 ? { weekKey: statsAfter.weekKey } : {}),
        badgeTitle: meta.badgeMap[target] || `🏅 ${target} ${meta.unitLabel} ${meta.title} Nişanı`,
        completedAt: new Date().toISOString()
      };
    } else if (fullWeekJustHit) {
      seriesCompleted = {
        id: `${meta.idPrefix}_wk_${Date.now()}`,
        targetDays: 7,
        roundNumber: 1,
        streak: streakNow,
        totalRakats: slice.totalRakats,
        weekDone: 7,
        weekRakats: statsAfter.thisWeekRakats,
        weekKey: statsAfter.weekKey,
        badgeTitle: `👑 Tam Hafta (Pzt–Paz 7/7) ${meta.title} İhyası`,
        completedAt: new Date().toISOString()
      };
    }

    if (seriesCompleted) {
      if (!Array.isArray(slice.seriesHistory)) slice.seriesHistory = [];
      slice.seriesHistory.unshift(seriesCompleted);
      slice.completedSeriesCount = (slice.completedSeriesCount || 0) + 1;
      this._addLog(sliceKey, 'Seri Tamamlandı', `${seriesCompleted.badgeTitle}`, 0);
    }

    this._notify();
    return { entry, summary: this.getSummary(), seriesCompleted };
  }

  _toggleSunnahDate(sliceKey, meta, dateStr = getTodayStr(), rakats = 2) {
    const cleanDate = dateStr || getTodayStr();
    const slice = this.state[sliceKey];
    const matching = (slice.records || []).filter((r) => r.date === cleanDate);
    if (matching.length > 0) {
      this._pushUndo(`${meta.title} gününü kaldır`);
      const removedRakats = matching.reduce((acc, r) => acc + (Number(r.rakats) || 2), 0);
      slice.records = (slice.records || []).filter((r) => r.date !== cleanDate);
      slice.totalRakats = Math.max(0, (slice.totalRakats || 0) - removedRakats);
      this._notify();
      return { added: false, date: cleanDate };
    }
    const res = this._recordSunnahPrayer(sliceKey, meta, { date: cleanDate, rakats, note: meta.defaultNote });
    return { added: true, date: cleanDate, ...res };
  }

  _deleteSunnahRecord(sliceKey, title, id) {
    const slice = this.state[sliceKey];
    const idx = slice.records.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    const rec = slice.records[idx];
    this._pushUndo(`${title} kaydı sil`);
    slice.records.splice(idx, 1);
    slice.totalRakats = Math.max(0, (slice.totalRakats || 0) - (Number(rec.rakats) || 2));
    this._notify();
    return true;
  }

  _teheccutMeta() {
    return {
      idPrefix: 'teh',
      title: 'Teheccüt',
      desc: 'seher namazı',
      unitLabel: 'Gece',
      defaultNote: 'Seher vakti',
      defaultGoal: 2,
      tiers: ['Niyet Aşamasında', 'İlk Adım', 'Seher Yolcusu', 'Gece Gönüllüsü', 'Seher Yıldızı', 'Teheccüt Ehli'],
      badgeMap: {
        3: '🌱 İlk Kıvılcım (3 Gece)',
        7: '🌟 Seher Muhafızı (7 Gece)',
        14: '🌙 Nur Halkası (14 Gece)',
        21: '✨ Kalp Dirilişi (21 Gece)',
        40: '👑 Erbaîn-i Seher Mührü (40 Gece)'
      }
    };
  }

  _kuslukMeta() {
    return {
      idPrefix: 'kus',
      title: 'Kuşluk',
      desc: 'kuşluk (duhâ) namazı',
      unitLabel: 'Gün',
      defaultNote: 'Kuşluk vakti',
      defaultGoal: 3,
      tiers: ['Niyet Aşamasında', 'İlk Adım', 'İşrak Yolcusu', 'Kuşluk Gönüllüsü', 'Duhâ Yıldızı', 'Evvâbîn Ehli'],
      badgeMap: {
        3: '🌱 İşrak Kıvılcımı (3 Gün)',
        7: '☀️ Duhâ Muhafızı (7 Gün)',
        14: '✨ Gündüz Nuru (14 Gün)',
        21: '🌤️ Evvâbîn Yolu (21 Gün)',
        40: '👑 Erbaîn-i Duhâ Mührü (40 Gün)'
      }
    };
  }

  recordTeheccut(opts = {}) {
    return this._recordSunnahPrayer('teheccut', this._teheccutMeta(), opts);
  }

  toggleTeheccutDate(dateStr = getTodayStr(), rakats = 2) {
    return this._toggleSunnahDate('teheccut', this._teheccutMeta(), dateStr, rakats);
  }

  setTeheccutSeriesTarget(days) {
    this.state.teheccut.seriesTarget = Math.max(3, Math.min(90, Math.round(Number(days) || 7)));
    this._notify();
  }

  deleteTeheccutRecord(id) {
    return this._deleteSunnahRecord('teheccut', 'Teheccüt', id);
  }

  setTeheccutWeeklyGoal(goal) {
    this.state.teheccut.weeklyGoal = Math.max(1, Math.min(7, Math.round(Number(goal) || 2)));
    this._notify();
  }

  recordKusluk(opts = {}) {
    return this._recordSunnahPrayer('kusluk', this._kuslukMeta(), opts);
  }

  toggleKuslukDate(dateStr = getTodayStr(), rakats = 2) {
    return this._toggleSunnahDate('kusluk', this._kuslukMeta(), dateStr, rakats);
  }

  setKuslukSeriesTarget(days) {
    this.state.kusluk.seriesTarget = Math.max(3, Math.min(90, Math.round(Number(days) || 7)));
    this._notify();
  }

  deleteKuslukRecord(id) {
    return this._deleteSunnahRecord('kusluk', 'Kuşluk', id);
  }

  // --- AYARLAR & YEDEKLEME ---

  updateSettings(partial) {
    this.state.settings = { ...this.state.settings, ...partial };
    this._notify();
  }

  updateWidgetConfig(partial) {
    const prev = this.state.settings.widgetConfig || {};
    this.state.settings = {
      ...this.state.settings,
      widgetConfig: { ...prev, ...partial }
    };
    this._notify();
  }

  getDashboardLayout() {
    return mergeDashboardLayout(this.state.settings?.dashboardLayout);
  }

  moveDashboardCard(cardId, delta = 0) {
    const layout = this.getDashboardLayout();
    const idx = layout.order.indexOf(cardId);
    const nextIdx = idx + (delta > 0 ? 1 : -1);
    if (idx === -1 || nextIdx < 0 || nextIdx >= layout.order.length) return false;
    const nextOrder = [...layout.order];
    [nextOrder[idx], nextOrder[nextIdx]] = [nextOrder[nextIdx], nextOrder[idx]];
    this.updateSettings({
      dashboardLayout: { order: nextOrder, hidden: layout.hidden, layoutVersion: DASHBOARD_LAYOUT_VERSION }
    });
    return true;
  }

  reorderDashboardCard(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return false;
    const layout = this.getDashboardLayout();
    const fromIdx = layout.order.indexOf(fromId);
    const toIdx = layout.order.indexOf(toId);
    if (fromIdx === -1 || toIdx === -1) return false;
    const nextOrder = [...layout.order];
    const [moved] = nextOrder.splice(fromIdx, 1);
    nextOrder.splice(toIdx, 0, moved);
    this.updateSettings({
      dashboardLayout: { order: nextOrder, hidden: layout.hidden, layoutVersion: DASHBOARD_LAYOUT_VERSION }
    });
    return true;
  }

  toggleDashboardCardVisibility(cardId) {
    const layout = this.getDashboardLayout();
    if (!DEFAULT_DASHBOARD_ORDER.includes(cardId)) return false;
    const isHidden = layout.hidden.includes(cardId);
    const nextHidden = isHidden
      ? layout.hidden.filter((id) => id !== cardId)
      : [...layout.hidden, cardId];
    this.updateSettings({
      dashboardLayout: { order: layout.order, hidden: nextHidden, layoutVersion: DASHBOARD_LAYOUT_VERSION }
    });
    return !isHidden; // nowHidden
  }

  resetDashboardLayout() {
    this.updateSettings({
      dashboardLayout: { order: [...DEFAULT_DASHBOARD_ORDER], hidden: [], layoutVersion: DASHBOARD_LAYOUT_VERSION }
    });
  }

  // --- RUH HALİ, HUZUR & DUAHANE ---
  setHuzurMood(moodId) {
    if (!moodId) return;
    this.state.huzur.selectedMood = moodId;
    this._save();
    this._notify();
  }

  setHuzurSurah(surahId) {
    if (!surahId) return;
    this.state.huzur.activeSurahId = surahId;
    this._save();
    this._notify();
  }

  setHuzurJuz(juzNum) {
    const n = Math.max(1, Math.min(30, Number(juzNum) || 1));
    this.state.huzur.activeJuz = n;
    this._save();
    this._notify();
  }

  setHuzurSettings(partial = {}) {
    this.state.huzur = {
      ...this.state.huzur,
      ...partial
    };
    this._save();
    this._notify();
  }

  toggleHuzurDailyStep(stepKey, dateStr = getTodayStr()) {
    if (!['ayet', 'dua', 'kissa'].includes(stepKey)) return false;
    const prev = this.state.huzur.dailySteps[dateStr] || {};
    const nextVal = !prev[stepKey];
    this.state.huzur.dailySteps[dateStr] = {
      ...prev,
      [stepKey]: nextVal
    };
    this._save();
    this._notify();
    return nextVal;
  }

  toggleHuzurBookmark(item) {
    if (!item?.id) return false;
    const list = this.state.huzur.bookmarks || [];
    const exists = list.some((b) => b.id === item.id);
    if (exists) {
      this.state.huzur.bookmarks = list.filter((b) => b.id !== item.id);
    } else {
      this.state.huzur.bookmarks = [
        {
          id: item.id,
          kind: item.kind || 'ayet',
          title: item.title || '',
          sub: item.sub || '',
          mood: item.mood || this.state.huzur.selectedMood,
          createdAt: new Date().toISOString()
        },
        ...list
      ].slice(0, 80);
    }
    this._save();
    this._notify();
    return !exists;
  }

  toggleCommunityAmin(duaId) {
    if (!duaId) return false;
    const list = this.state.huzur.aminedIds || [];
    const exists = list.includes(duaId);
    this.state.huzur.aminedIds = exists
      ? list.filter((id) => id !== duaId)
      : [...list, duaId];
    this._save();
    this._notify();
    return !exists;
  }

  addPersonalDua(text, mood = 'sukunet') {
    const clean = String(text || '').trim();
    if (!clean) return null;
    const entry = {
      id: `pdua_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      mood: mood || 'sukunet',
      text: clean.slice(0, 400),
      status: 'waiting',
      aminCount: 1,
      createdAt: new Date().toISOString()
    };
    this.state.huzur.duaNotes = [entry, ...(this.state.huzur.duaNotes || [])].slice(0, 100);
    this._save();
    this._notify();
    return entry;
  }

  incrementPersonalDuaAmin(id) {
    const note = (this.state.huzur.duaNotes || []).find((n) => n.id === id);
    if (!note) return;
    note.aminCount = (Number(note.aminCount) || 0) + 1;
    this._save();
    this._notify();
  }

  togglePersonalDuaAnswered(id) {
    const note = (this.state.huzur.duaNotes || []).find((n) => n.id === id);
    if (!note) return;
    note.status = note.status === 'answered' ? 'waiting' : 'answered';
    this._save();
    this._notify();
  }

  deletePersonalDua(id) {
    this.state.huzur.duaNotes = (this.state.huzur.duaNotes || []).filter((n) => n.id !== id);
    this._save();
    this._notify();
  }

  saveDownloadedIlahi(meta) {
    if (!meta?.id) return;
    const list = (this.state.huzur.downloadedIlahis || []).filter((d) => d.id !== meta.id);
    this.state.huzur.downloadedIlahis = [meta, ...list].slice(0, 120);
    this._save();
    this._notify();
  }

  removeDownloadedIlahi(id) {
    if (!id) return;
    this.state.huzur.downloadedIlahis = (this.state.huzur.downloadedIlahis || []).filter((d) => d.id !== id);
    this._save();
    this._notify();
  }

  exportJSON() {
    return JSON.stringify(
      {
        app: 'IbadetTakip',
        exportedAt: new Date().toISOString(),
        data: this.state
      },
      null,
      2
    );
  }

  importJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    const payload = parsed?.data || parsed;
    if (!payload || !payload.prayers || !payload.fasts) {
      throw new Error('Geçersiz yedek dosyası formatı.');
    }
    this._pushUndo('Yedek geri yükleme');
    this.state = this._mergeDefaults(payload);
    this._notify();
  }

  resetAllData() {
    this._pushUndo('Tüm verileri sıfırlama');
    const keepSettings = { ...this.state.settings };
    this.state = createDefaultState();
    this.state.settings = keepSettings;
    this._notify();
  }

  // --- ÖZET HESAPLAMALAR ---

  getSummary() {
    const active = getActivePrayers(this.state.settings.includeVitir);
    let totalPrayerDebt = 0;
    let totalPrayerKazaDone = 0;
    for (const p of active) {
      totalPrayerDebt += this.state.prayers.debt[p.key] || 0;
      totalPrayerKazaDone += this.state.prayers.completedKaza[p.key] || 0;
    }

    const totalPrayerPool = totalPrayerDebt + totalPrayerKazaDone;
    const prayerProgressPct = totalPrayerPool > 0 ? Math.round((totalPrayerKazaDone / totalPrayerPool) * 100) : (totalPrayerDebt === 0 ? 100 : 0);

    const today = getTodayStr();
    const todayDaily = this.state.prayers.daily[today] || {};
    const todayDoneCount = active.filter((p) => PRAYER_STATUSES[todayDaily[p.key]]?.countsAsDone).length;

    const statusCounts = { done: 0, kaza_done: 0, missed: 0, mosque: 0, sunnah: 0, exempt: 0 };
    let totalDailyPrayersDone = 0;
    for (const dayObj of Object.values(this.state.prayers.daily)) {
      if (!dayObj) continue;
      for (const val of Object.values(dayObj)) {
        if (statusCounts[val] !== undefined) statusCounts[val]++;
        if (PRAYER_STATUSES[val]?.countsAsDone) totalDailyPrayersDone++;
      }
    }

    const totalFastDebt = this.state.fasts.debt;
    const totalFastKazaDone = this.state.fasts.completedKaza;
    const totalFastPool = totalFastDebt + totalFastKazaDone;
    const fastProgressPct = totalFastPool > 0 ? Math.round((totalFastKazaDone / totalFastPool) * 100) : (totalFastDebt === 0 ? 100 : 0);

    // Toplam tutulan tüm oruçlar (kaza + ramazan + debt + nafile + adak + kefaret)
    const fastCountsByType = { kaza: 0, ramazan: 0, debt: 0, nafile: 0, adak: 0, kefaret: 0 };
    for (const r of this.state.fasts.records) {
      if (fastCountsByType[r.type] !== undefined) {
        fastCountsByType[r.type]++;
      }
    }

    // Bugün kılınan kaza vakit sayısı
    const todayKazaCount = this.state.logs
      .filter((l) => l.category === 'namaz' && l.delta < 0 && l.timestamp.startsWith(today))
      .reduce((acc, l) => acc + Math.abs(l.delta), 0);

    // Teheccüt & Kuşluk özetleri, haftalık takvimler (Pzt-Paz) ve seri istatistikleri
    const teh = this._computeSeriesStats(this.state.teheccut, today, this._teheccutMeta().tiers, 2);
    const kus = this._computeSeriesStats(this.state.kusluk, today, this._kuslukMeta().tiers, 3);

    return {
      activeCount: active.length,
      totalPrayerDebt,
      totalPrayerKazaDone,
      totalPrayerDebtDays: Math.ceil(totalPrayerDebt / active.length),
      prayerProgressPct,
      todayDoneCount,
      todayKazaCount,
      totalDailyPrayersDone,
      statusCounts,
      totalFastDebt,
      totalFastKazaDone,
      fastProgressPct,
      fastCountsByType,
      totalFastsLogged: this.state.fasts.records.length,
      teheccutDoneTonight: teh.doneToday,
      teheccutTotalNights: teh.totalDays,
      teheccutTotalRakats: teh.totalRakats,
      teheccutThisWeek: teh.thisWeek,
      teheccutThisWeekRakats: teh.thisWeekRakats,
      teheccutWeekKey: teh.weekKey,
      teheccutCompletedThisWeek: teh.completedThisWeek,
      teheccutWeeklyGoal: teh.weeklyGoal,
      teheccutWeekDays: teh.weekDays,
      teheccutStreak: teh.streak,
      teheccutBestStreak: teh.bestStreak,
      teheccutSeriesTarget: teh.seriesTarget,
      teheccutSeriesProgress: teh.seriesProgress,
      teheccutSeriesPct: teh.seriesPct,
      teheccutCompletedSeriesCount: teh.completedSeriesCount,
      teheccutSeriesHistory: teh.seriesHistory,
      teheccutTier: teh.tier,
      kuslukDoneToday: kus.doneToday,
      kuslukTotalDays: kus.totalDays,
      kuslukTotalRakats: kus.totalRakats,
      kuslukThisWeek: kus.thisWeek,
      kuslukThisWeekRakats: kus.thisWeekRakats,
      kuslukWeekKey: kus.weekKey,
      kuslukCompletedThisWeek: kus.completedThisWeek,
      kuslukWeeklyGoal: kus.weeklyGoal,
      kuslukWeekDays: kus.weekDays,
      kuslukStreak: kus.streak,
      kuslukBestStreak: kus.bestStreak,
      kuslukSeriesTarget: kus.seriesTarget,
      kuslukSeriesProgress: kus.seriesProgress,
      kuslukSeriesPct: kus.seriesPct,
      kuslukCompletedSeriesCount: kus.completedSeriesCount,
      kuslukSeriesHistory: kus.seriesHistory,
      kuslukTier: kus.tier
    };
  }

  getWeeklyReport() {
    const active = getActivePrayers(this.state.settings.includeVitir);
    const activeCount = active.length;
    const today = getTodayStr();
    const dates = getDateRangeISO(shiftDateISO(today, -6), today);
    const prevDates = getDateRangeISO(shiftDateISO(today, -13), shiftDateISO(today, -7));
    const shortDaysTR = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

    const tehRakatsByDate = {};
    for (const r of this.state.teheccut?.records || []) {
      tehRakatsByDate[r.date] = (tehRakatsByDate[r.date] || 0) + (Number(r.rakats) || 2);
    }
    const kusRakatsByDate = {};
    for (const r of this.state.kusluk?.records || []) {
      kusRakatsByDate[r.date] = (kusRakatsByDate[r.date] || 0) + (Number(r.rakats) || 2);
    }
    const fastSet = new Set((this.state.fasts?.records || []).map((r) => r.date));

    const kazaByDate = {};
    for (const l of this.state.logs || []) {
      if (l.category === 'namaz' && l.delta < 0) {
        const dKey = (l.timestamp || '').slice(0, 10);
        kazaByDate[dKey] = (kazaByDate[dKey] || 0) + Math.abs(l.delta);
      }
    }

    let prevPrayersDone = 0;
    for (const iso of prevDates) {
      const dayObj = this.state.prayers.daily[iso] || {};
      prevPrayersDone += active.filter((p) => PRAYER_STATUSES[dayObj[p.key]]?.countsAsDone).length;
    }

    let totalPrayersDone = 0;
    const totalPrayersPossible = dates.length * activeCount;
    let perfectDays7d = 0;
    let mosque7d = 0;
    let teheccutNights7d = 0;
    let teheccutRakats7d = 0;
    let kuslukDays7d = 0;
    let kuslukRakats7d = 0;
    let fasts7d = 0;
    let zikir7d = 0;
    let kazaPrayed7d = 0;
    let activeDays7d = 0;
    let bestDay = null;

    const days = dates.map((iso) => {
      const dayObj = this.state.prayers.daily[iso] || {};
      const done = active.filter((p) => PRAYER_STATUSES[dayObj[p.key]]?.countsAsDone).length;
      const mosqueCnt = active.filter((p) => dayObj[p.key] === 'mosque').length;
      const pct = Math.round((done / Math.max(1, activeCount)) * 100);
      const tehRk = tehRakatsByDate[iso] || 0;
      const kusRk = kusRakatsByDate[iso] || 0;
      const teheccutDone = tehRk > 0;
      const kuslukDone = kusRk > 0;
      const fastDone = fastSet.has(iso);
      const zikirCount = Number(this.state.zikir?.dailyTotals?.[iso]) || 0;
      const kazaCount = kazaByDate[iso] || 0;

      totalPrayersDone += done;
      mosque7d += mosqueCnt;
      if (done >= activeCount && activeCount > 0) perfectDays7d++;
      if (teheccutDone) {
        teheccutNights7d++;
        teheccutRakats7d += tehRk;
      }
      if (kuslukDone) {
        kuslukDays7d++;
        kuslukRakats7d += kusRk;
      }
      if (fastDone) fasts7d++;
      zikir7d += zikirCount;
      kazaPrayed7d += kazaCount;
      if (done > 0 || teheccutDone || kuslukDone || fastDone || zikirCount > 0 || kazaCount > 0) {
        activeDays7d++;
      }

      const dayScore = done * 10 + (teheccutDone ? 12 : 0) + (kuslukDone ? 10 : 0) + (fastDone ? 10 : 0) + Math.min(8, kazaCount);
      const d = new Date(`${iso}T12:00:00`);
      const entry = {
        date: iso,
        shortLabel: shortDaysTR[d.getDay()],
        isToday: iso === today,
        done,
        total: activeCount,
        pct,
        mosqueCnt,
        teheccutDone,
        kuslukDone,
        fastDone,
        zikirCount,
        kazaCount,
        dayScore
      };
      if (!bestDay || entry.dayScore > bestDay.dayScore) {
        bestDay = entry;
      }
      return entry;
    });

    const prayerPct = Math.round((totalPrayersDone / Math.max(1, totalPrayersPossible)) * 100);
    const prevPrayerPct = Math.round((prevPrayersDone / Math.max(1, totalPrayersPossible)) * 100);
    const trendPct = prayerPct - prevPrayerPct;

    // Dengeli Manevi Hafta Puanı (0 - 100)
    const prayerPart = (prayerPct / 100) * 55;
    const sunnahPart = Math.min(18, (teheccutNights7d + kuslukDays7d) * 3.5);
    const kazaPart = Math.min(15, kazaPrayed7d * 1.25);
    const extraPart = Math.min(12, (zikir7d > 0 ? Math.min(8, zikir7d / 35) : 0) + fasts7d * 4);
    const weeklyScore = Math.min(100, Math.round(prayerPart + sunnahPart + kazaPart + extraPart));

    let gradeEmoji = '🌱';
    let gradeLabel = 'Yeni Başlangıç';
    let encouragementMsg = 'Az da olsa devamlı amel Allah katında en sevimlisidir. Bugün bir vakit veya kısa bir zikirle ivme yakala!';
    if (weeklyScore >= 85) {
      gradeEmoji = '👑';
      gradeLabel = 'Haftanın Yıldızı';
      encouragementMsg = 'Maşallah! Bu hafta ibadetlerinde örnek bir istikrar yakaladın. Rabbim niyetini ve devamlılığını daim eylesin.';
    } else if (weeklyScore >= 60) {
      gradeEmoji = '🌟';
      gradeLabel = 'İstikrar Yolcusu';
      encouragementMsg = 'Harika ilerliyorsun! Güçlü bir ibadet ritmi kurdun; birkaç adım daha ile haftayı zirvede tamamlayabilirsin.';
    } else if (weeklyScore >= 30) {
      gradeEmoji = '✨';
      gradeLabel = 'Bereketli Adımlar';
      encouragementMsg = 'Güzel bir hafta örüyorsun. Her kılınan vakit ve çekilen zikir kalbine ferahlık olarak geri döner.';
    }

    let smartTip = 'Bu hafta dengeli bir ibadet temposu kurdun; aynı aşkla devam et!';
    if (prayerPct < 70) {
      smartTip = 'Tavsiye: Bugünün vakitlerini tamamlayarak haftalık namaz istikrarını hızlıca %80 üzerine taşıyabilirsin.';
    } else if (teheccutNights7d === 0 && kuslukDays7d === 0) {
      smartTip = 'Tavsiye: Haftana 2 rekât Kuşluk veya Teheccüt ekleyerek manevi puanını ve bereketini artır.';
    } else if (zikir7d < 33) {
      smartTip = 'Tavsiye: Zikirmatik üzerinden günde 33 tesbih çekerek haftalık zikir halkasını canlı tut.';
    }

    return {
      startDate: dates[0],
      endDate: dates[dates.length - 1],
      days,
      totalPrayersDone,
      totalPrayersPossible,
      prayerPct,
      prevPrayerPct,
      trendPct,
      perfectDays7d,
      mosque7d,
      kazaPrayed7d,
      teheccutNights7d,
      teheccutRakats7d,
      kuslukDays7d,
      kuslukRakats7d,
      fasts7d,
      zikir7d,
      activeDays7d,
      bestDay: bestDay && bestDay.dayScore > 0 ? bestDay : null,
      weeklyScore,
      gradeEmoji,
      gradeLabel,
      encouragementMsg,
      smartTip
    };
  }
}

export const store = new IbadetStore();
