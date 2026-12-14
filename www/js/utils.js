// Yardımcı fonksiyonlar: Tarih, Kaza Hesaplama, Tahmini Bitiş, Haptik

export const PRAYER_LIST = [
  { key: 'sabah', label: 'Sabah', short: 'Sabah', rekat: '2 Rekat Farz', icon: '🌅', color: '#0EA5E9' },
  { key: 'ogle', label: 'Öğle', short: 'Öğle', rekat: '4 Rekat Farz', icon: '☀️', color: '#F59E0B' },
  { key: 'ikindi', label: 'İkindi', short: 'İkindi', rekat: '4 Rekat Farz', icon: '🌤️', color: '#EA580C' },
  { key: 'aksam', label: 'Akşam', short: 'Akşam', rekat: '3 Rekat Farz', icon: '🌇', color: '#E11D48' },
  { key: 'yatsi', label: 'Yatsı', short: 'Yatsı', rekat: '4 Rekat Farz', icon: '🌙', color: '#6366F1' },
  { key: 'vitir', label: 'Vitir', short: 'Vitir', rekat: '3 Rekat Vacip', icon: '✨', color: '#8B5CF6' }
];

// 6 Zengin Namaz Durumu (Kılındı, Kazası Kılındı, Kaza Gereken, Özel Gün, Camide, Sünnet+Farz)
export const PRAYER_STATUSES = {
  done: {
    key: 'done',
    label: 'Kılındı',
    short: 'Kılındı ✓',
    symbol: '✓',
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.16)',
    cellBg: '#10B981',
    cellText: '#FFFFFF',
    countsAsDone: true
  },
  sunnah: {
    key: 'sunnah',
    label: 'Sünnet & Farz',
    short: 'Sünnet+Farz',
    symbol: '✓✓',
    color: '#34D399',
    bg: 'rgba(52, 211, 153, 0.16)',
    cellBg: '#059669',
    cellText: '#FFFFFF',
    countsAsDone: true
  },
  mosque: {
    key: 'mosque',
    label: 'Camide / Cemaat',
    short: 'Camide 🕌',
    symbol: '🕌',
    color: '#0EA5E9',
    bg: 'rgba(14, 165, 233, 0.16)',
    cellBg: '#0284C7',
    cellText: '#FFFFFF',
    countsAsDone: true
  },
  kaza_done: {
    key: 'kaza_done',
    label: 'Kazası Kılındı',
    short: 'Kazası Kılındı',
    symbol: '✓',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.18)',
    cellBg: '#F59E0B',
    cellText: '#09131E',
    countsAsDone: true
  },
  missed: {
    key: 'missed',
    label: 'Kaza Gereken',
    short: 'Kaza ✕',
    symbol: '✕',
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.16)',
    cellBg: '#DC2626',
    cellText: '#FFFFFF',
    countsAsDone: false
  },
  exempt: {
    key: 'exempt',
    label: 'Muaf / Özel Gün',
    short: 'Özel Gün',
    symbol: '✦',
    color: '#8B5CF6',
    bg: 'rgba(139, 92, 246, 0.16)',
    cellBg: '#7C3AED',
    cellText: '#FFFFFF',
    countsAsDone: false
  }
};

export const PRAYER_STATUS_ORDER = ['done', 'kaza_done', 'missed', 'mosque', 'sunnah', 'exempt'];

export function shiftDateISO(isoStr, deltaDays) {
  const [y, m, d] = (isoStr || getTodayStr()).split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateISO(dt);
}

export function formatShortDateTR(isoStr) {
  if (!isoStr) return '';
  if (isoStr === getTodayStr()) return 'Bugün';
  if (isoStr === shiftDateISO(getTodayStr(), -1)) return 'Dün';
  const [y, m, d] = isoStr.split('-').map(Number);
  return `${d} ${MONTHS_TR[m - 1].slice(0, 3)}`;
}

export function formatTableDateTR(isoStr) {
  if (!isoStr) return '';
  const [y, m, d] = isoStr.split('-').map(Number);
  return `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}`;
}

export const FAST_TYPES = {
  kaza: { label: 'Kaza Orucu', short: 'Kaza', color: '#F59E0B', badgeBg: 'rgba(245, 158, 11, 0.16)', cellBg: '#F59E0B', cellText: '#09131E', symbol: '✓' },
  ramazan: { label: 'Ramazan Orucu', short: 'Ramazan', color: '#10B981', badgeBg: 'rgba(16, 185, 129, 0.16)', cellBg: '#10B981', cellText: '#FFFFFF', symbol: '✓' },
  debt: { label: 'Oruç Borcu', short: 'Borç ✕', color: '#EF4444', badgeBg: 'rgba(239, 68, 68, 0.16)', cellBg: '#DC2626', cellText: '#FFFFFF', symbol: '✕' },
  nafile: { label: 'Nafile Oruç', short: 'Nafile', color: '#3B82F6', badgeBg: 'rgba(59, 130, 246, 0.16)', cellBg: '#2563EB', cellText: '#FFFFFF', symbol: '🌙' },
  adak: { label: 'Adak Orucu', short: 'Adak', color: '#EA580C', badgeBg: 'rgba(234, 88, 12, 0.16)', cellBg: '#EA580C', cellText: '#FFFFFF', symbol: '✦' },
  kefaret: { label: 'Kefaret Orucu', short: 'Kefaret', color: '#8B5CF6', badgeBg: 'rgba(139, 92, 246, 0.16)', cellBg: '#7C3AED', cellText: '#FFFFFF', symbol: '✦' }
};

export const FAST_STAMP_ORDER = ['ramazan', 'kaza', 'debt', 'nafile', 'adak', 'kefaret'];

export function getDateRangeISO(startIso, endIso, maxDays = 120) {
  if (!startIso || !endIso) return [];
  let s = startIso <= endIso ? startIso : endIso;
  const e = startIso <= endIso ? endIso : startIso;
  const result = [];
  let cur = s;
  while (cur <= e && result.length < maxDays) {
    result.push(cur);
    cur = shiftDateISO(cur, 1);
  }
  return result;
}

export const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

export const DAYS_SHORT_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export function getTodayStr() {
  const now = new Date();
  return formatDateISO(now);
}

export function formatDateISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateTR(isoStr) {
  if (!isoStr) return '';
  const [y, m, d] = isoStr.split('-').map(Number);
  if (!y || !m || !d) return isoStr;
  return `${d} ${MONTHS_TR[m - 1]} ${y}`;
}

export function formatDateTimeTR(isoTimestamp) {
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return '';
  const day = d.getDate();
  const month = MONTHS_TR[d.getMonth()];
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${month}, ${hh}:${mm}`;
}

export function getTodayHeaderTR() {
  const d = new Date();
  const days = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  return `${d.getDate()} ${MONTHS_TR[d.getMonth()]} ${d.getFullYear()}, ${days[d.getDay()]}`;
}

export function formatNumber(num) {
  return new Intl.NumberFormat('tr-TR').format(Math.max(0, Math.round(num || 0)));
}

export function getActivePrayers(includeVitir) {
  return includeVitir ? PRAYER_LIST : PRAYER_LIST.filter((p) => p.key !== 'vitir');
}

/**
 * Yıl, ay, gün ve opsiyonel aylık muafiyet gününe göre toplam namaz günü hesaplar.
 */
export function calculateKazaDays({ years = 0, months = 0, days = 0, exemptDaysPerMonth = 0 }) {
  const totalMonths = (Number(years) || 0) * 12 + (Number(months) || 0);
  const rawDays = Math.round((Number(years) || 0) * 365.25 + (Number(months) || 0) * 30.4375 + (Number(days) || 0));
  const exemptTotal = Math.round(totalMonths * (Number(exemptDaysPerMonth) || 0));
  return Math.max(0, rawDays - exemptTotal);
}

/**
 * Doğum tarihi, buluğ yaşı ve başlangıç tarihine göre kaza günü hesaplar.
 */
export function calculateKazaDaysByDates({ birthDateStr, pubertyAge = 12, startDateStr, exemptDaysPerMonth = 0 }) {
  if (!birthDateStr || !startDateStr) return 0;
  const birth = new Date(birthDateStr);
  const start = new Date(startDateStr);
  if (Number.isNaN(birth.getTime()) || Number.isNaN(start.getTime())) return 0;

  const pubertyDate = new Date(birth);
  pubertyDate.setFullYear(pubertyDate.getFullYear() + Number(pubertyAge || 12));

  if (start <= pubertyDate) return 0;
  const diffMs = start.getTime() - pubertyDate.getTime();
  const rawDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const approxMonths = rawDays / 30.4375;
  const exemptTotal = Math.round(approxMonths * (Number(exemptDaysPerMonth) || 0));
  return Math.max(0, rawDays - exemptTotal);
}

/**
 * Kalan toplam vakit borcuna ve günlük kaza hedefine göre tahmini bitiş tarihini hesaplar.
 */
export function estimateFinishDate(totalRemainingPrayers, dailyGoal) {
  if (!totalRemainingPrayers || totalRemainingPrayers <= 0) {
    return { finished: true, daysLeft: 0, text: 'Borcunuz tamamlandı!' };
  }
  const goal = Math.max(1, Number(dailyGoal) || 1);
  const daysLeft = Math.ceil(totalRemainingPrayers / goal);
  const target = new Date();
  target.setDate(target.getDate() + daysLeft);
  return {
    finished: false,
    daysLeft,
    dateStr: formatDateTR(formatDateISO(target)),
    text: `${formatDateTR(formatDateISO(target))} (${formatNumber(daysLeft)} gün)`
  };
}

/**
 * Üst üste aktif olunan gün sayısını (seri / streak) hesaplar.
 */
export function computeStreak(logs, dailyMap) {
  const activeDates = new Set();
  for (const log of logs || []) {
    if (log.timestamp) {
      activeDates.add(log.timestamp.slice(0, 10));
    }
  }
  for (const [dateKey, dayObj] of Object.entries(dailyMap || {})) {
    if (dayObj && Object.values(dayObj).some((v) => v === 'done')) {
      activeDates.add(dateKey);
    }
  }
  if (activeDates.size === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  // Bugün henüz giriş yoksa dünden başlatmayı dene
  if (!activeDates.has(formatDateISO(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeDates.has(formatDateISO(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function triggerHaptic(enabled = true, duration = 12) {
  if (!enabled) return;
  try {
    if (navigator.vibrate) {
      navigator.vibrate(duration);
    }
  } catch {
    // Desteklemeyen cihazlarda sessizce geç
  }
}

export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isIOSDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
}

export function isCapacitorNative() {
  try {
    return Boolean(window.Capacitor?.isNativePlatform?.());
  } catch {
    return false;
  }
}

export function isStandaloneMode() {
  return (
    isCapacitorNative() ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}
