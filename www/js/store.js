// Yerel veri deposu (localStorage), Geri Al (Undo) yığını ve JSON yedekleme

import { getTodayStr, getActivePrayers, PRAYER_LIST, PRAYER_STATUSES, FAST_TYPES } from './utils.js';
import { DEFAULT_ZIKIR_LIST } from './islamic.js';

const STORAGE_KEY = 'ibadet_takip_data_v1';
const MAX_LOGS = 300;
const MAX_UNDO = 15;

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
    logs: [], // { id, category, action, detail, delta, timestamp }
    settings: {
      includeVitir: true,
      dailyKazaGoal: 6,
      city: 'İstanbul',
      theme: 'system', // 'system' | 'light' | 'dark'
      haptics: true
    }
  };
}

class IbadetStore {
  constructor() {
    this.state = this._load();
    this.undoStack = [];
    this.listeners = new Set();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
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
      logs: Array.isArray(data?.logs) ? data.logs.slice(0, MAX_LOGS) : [],
      settings: {
        ...def.settings,
        ...(data?.settings || {})
      }
    };
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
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

  _notify() {
    this._save();
    for (const fn of this.listeners) {
      fn(this.state);
    }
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
   * Kaza namazı kılındı olarak işaretler (borçtan düşer, kılınan kazaya ekler).
   */
  completePrayerKaza(key, amount = 1) {
    const count = Math.max(1, Math.round(Number(amount) || 0));
    const currentDebt = this.state.prayers.debt[key] || 0;
    const actual = Math.min(count, currentDebt);
    if (actual <= 0) return 0;

    const prayerInfo = PRAYER_LIST.find((p) => p.key === key);
    this._pushUndo(`${prayerInfo?.label || key} kaza (-${actual})`);

    this.state.prayers.debt[key] = Math.max(0, currentDebt - actual);
    this.state.prayers.completedKaza[key] = (this.state.prayers.completedKaza[key] || 0) + actual;
    this._addLog('namaz', 'Kaza Kılındı', `${prayerInfo?.label || key} namazı (${actual} vakit)`, -actual);
    this._notify();
    return actual;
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
   * 1 tam gün (veya N gün) kaza namazı kılındı olarak tüm aktif vakitlerden düşer.
   */
  completeFullDayKaza(days = 1) {
    const active = getActivePrayers(this.state.settings.includeVitir);
    let totalReduced = 0;
    for (const p of active) {
      totalReduced += Math.min(days, this.state.prayers.debt[p.key] || 0);
    }
    if (totalReduced <= 0) return 0;

    this._pushUndo(`${days} tam gün kaza`);
    for (const p of active) {
      const curr = this.state.prayers.debt[p.key] || 0;
      const actual = Math.min(days, curr);
      if (actual > 0) {
        this.state.prayers.debt[p.key] = curr - actual;
        this.state.prayers.completedKaza[p.key] = (this.state.prayers.completedKaza[p.key] || 0) + actual;
      }
    }
    this._addLog('namaz', 'Tam Gün Kaza', `${days} günlük kaza kılındı (${totalReduced} vakit)`, -totalReduced);
    this._notify();
    return totalReduced;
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

  addCustomZikir({ title, arabic = '', target = 33 }) {
    const cleanTitle = (title || '').trim();
    if (!cleanTitle) return null;
    const item = {
      id: `custom_${Date.now()}`,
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

  // --- AYARLAR & YEDEKLEME ---

  updateSettings(partial) {
    this.state.settings = { ...this.state.settings, ...partial };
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

    // Toplam tutulan tüm oruçlar (kaza + ramazan + nafile + adak + kefaret)
    const fastCountsByType = { kaza: 0, ramazan: 0, nafile: 0, adak: 0, kefaret: 0 };
    for (const r of this.state.fasts.records) {
      if (fastCountsByType[r.type] !== undefined) {
        fastCountsByType[r.type]++;
      }
    }

    // Bugün kılınan kaza vakit sayısı
    const todayKazaCount = this.state.logs
      .filter((l) => l.category === 'namaz' && l.delta < 0 && l.timestamp.startsWith(today))
      .reduce((acc, l) => acc + Math.abs(l.delta), 0);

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
      totalFastsLogged: this.state.fasts.records.length
    };
  }
}

export const store = new IbadetStore();
