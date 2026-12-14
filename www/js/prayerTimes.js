// Çevrimdışı (Offline) Namaz Vakitleri Hesaplayıcı (Diyanet / Türkiye Standartları)
// 81 İl koordinatları + astronomik güneş açısı hesabı (İmsak: 18°, Yatsı: 17°)

export const TURKEY_CITIES = [
  { name: 'Adana', lat: 37.0000, lng: 35.3213 },
  { name: 'Adıyaman', lat: 37.7648, lng: 38.2786 },
  { name: 'Afyonkarahisar', lat: 38.7507, lng: 30.5567 },
  { name: 'Ağrı', lat: 39.7191, lng: 43.0503 },
  { name: 'Aksaray', lat: 38.3687, lng: 34.0370 },
  { name: 'Amasya', lat: 40.6499, lng: 35.8353 },
  { name: 'Ankara', lat: 39.9334, lng: 32.8597 },
  { name: 'Antalya', lat: 36.8969, lng: 30.7133 },
  { name: 'Ardahan', lat: 41.1105, lng: 42.7022 },
  { name: 'Artvin', lat: 41.1828, lng: 41.8183 },
  { name: 'Aydın', lat: 37.8560, lng: 27.8416 },
  { name: 'Balıkesir', lat: 39.6484, lng: 27.8826 },
  { name: 'Bartın', lat: 41.6344, lng: 32.3375 },
  { name: 'Batman', lat: 37.8812, lng: 41.1351 },
  { name: 'Bayburt', lat: 40.2552, lng: 40.2249 },
  { name: 'Bilecik', lat: 40.1451, lng: 29.9799 },
  { name: 'Bingöl', lat: 38.8855, lng: 40.4966 },
  { name: 'Bitlis', lat: 38.4006, lng: 42.1095 },
  { name: 'Bolu', lat: 40.7392, lng: 31.6089 },
  { name: 'Burdur', lat: 37.7203, lng: 30.2908 },
  { name: 'Bursa', lat: 40.1885, lng: 29.0610 },
  { name: 'Çanakkale', lat: 40.1553, lng: 26.4142 },
  { name: 'Çankırı', lat: 40.6013, lng: 33.6134 },
  { name: 'Çorum', lat: 40.5506, lng: 34.9556 },
  { name: 'Denizli', lat: 37.7765, lng: 29.0864 },
  { name: 'Diyarbakır', lat: 37.9144, lng: 40.2306 },
  { name: 'Düzce', lat: 40.8438, lng: 31.1565 },
  { name: 'Edirne', lat: 41.6818, lng: 26.5623 },
  { name: 'Elazığ', lat: 38.6810, lng: 39.2264 },
  { name: 'Erzincan', lat: 39.7500, lng: 39.5000 },
  { name: 'Erzurum', lat: 39.9043, lng: 41.2679 },
  { name: 'Eskişehir', lat: 39.7767, lng: 30.5206 },
  { name: 'Gaziantep', lat: 37.0662, lng: 37.3833 },
  { name: 'Giresun', lat: 40.9128, lng: 38.3895 },
  { name: 'Gümüşhane', lat: 40.4386, lng: 39.5086 },
  { name: 'Hakkari', lat: 37.5833, lng: 43.7333 },
  { name: 'Hatay', lat: 36.2023, lng: 36.1613 },
  { name: 'Iğdır', lat: 39.9237, lng: 44.0450 },
  { name: 'Isparta', lat: 37.7648, lng: 30.5566 },
  { name: 'İstanbul', lat: 41.0082, lng: 28.9784 },
  { name: 'İzmir', lat: 38.4237, lng: 27.1428 },
  { name: 'Kahramanmaraş', lat: 37.5858, lng: 36.9371 },
  { name: 'Karabük', lat: 41.2061, lng: 32.6204 },
  { name: 'Karaman', lat: 37.1759, lng: 33.2287 },
  { name: 'Kars', lat: 40.6013, lng: 43.0975 },
  { name: 'Kastamonu', lat: 41.3887, lng: 33.7827 },
  { name: 'Kayseri', lat: 38.7312, lng: 35.4787 },
  { name: 'Kırıkkale', lat: 39.8468, lng: 33.5153 },
  { name: 'Kırklareli', lat: 41.7333, lng: 27.2167 },
  { name: 'Kırşehir', lat: 39.1425, lng: 34.1709 },
  { name: 'Kilis', lat: 36.7184, lng: 37.1212 },
  { name: 'Kocaeli', lat: 40.8533, lng: 29.8815 },
  { name: 'Konya', lat: 37.8746, lng: 32.4932 },
  { name: 'Kütahya', lat: 39.4167, lng: 29.9833 },
  { name: 'Malatya', lat: 38.3552, lng: 38.3095 },
  { name: 'Manisa', lat: 38.6191, lng: 27.4289 },
  { name: 'Mardin', lat: 37.3212, lng: 40.7245 },
  { name: 'Mersin', lat: 36.8121, lng: 34.6415 },
  { name: 'Muğla', lat: 37.2153, lng: 28.3636 },
  { name: 'Muş', lat: 38.7432, lng: 41.5064 },
  { name: 'Nevşehir', lat: 38.6244, lng: 34.7239 },
  { name: 'Niğde', lat: 37.9667, lng: 34.6833 },
  { name: 'Ordu', lat: 40.9839, lng: 37.8764 },
  { name: 'Osmaniye', lat: 37.0742, lng: 36.2478 },
  { name: 'Rize', lat: 41.0201, lng: 40.5234 },
  { name: 'Sakarya', lat: 40.7569, lng: 30.3783 },
  { name: 'Samsun', lat: 41.2867, lng: 36.3300 },
  { name: 'Siirt', lat: 37.9333, lng: 41.9500 },
  { name: 'Sinop', lat: 42.0231, lng: 35.1531 },
  { name: 'Sivas', lat: 39.7477, lng: 37.0179 },
  { name: 'Şanlıurfa', lat: 37.1674, lng: 38.7955 },
  { name: 'Şırnak', lat: 37.5164, lng: 42.4611 },
  { name: 'Tekirdağ', lat: 40.9833, lng: 27.5167 },
  { name: 'Tokat', lat: 40.3167, lng: 36.5500 },
  { name: 'Trabzon', lat: 41.0015, lng: 39.7178 },
  { name: 'Tunceli', lat: 39.1079, lng: 39.5401 },
  { name: 'Uşak', lat: 38.6823, lng: 29.4082 },
  { name: 'Van', lat: 38.4891, lng: 43.4089 },
  { name: 'Yalova', lat: 40.6500, lng: 29.2667 },
  { name: 'Yozgat', lat: 39.8181, lng: 34.8147 },
  { name: 'Zonguldak', lat: 41.4564, lng: 31.7987 }
];

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

function fixAngle(a) {
  return a - 360 * Math.floor(a / 360);
}

function fixHour(h) {
  return h - 24 * Math.floor(h / 24);
}

function julianDate(year, month, day) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(g * D2R) + 0.020 * Math.sin(2 * g * D2R));
  const e = 23.439 - 0.00000036 * D;
  const RA = Math.atan2(Math.cos(e * D2R) * Math.sin(L * D2R), Math.cos(L * D2R)) * R2D / 15;
  const eqt = q / 15 - fixHour(RA);
  const decl = Math.asin(Math.sin(e * D2R) * Math.sin(L * D2R)) * R2D;
  return { decl, eqt };
}

function sunAngleTime(angle, jd, lat, direction) {
  const { decl } = sunPosition(jd);
  const noon = midDay(jd);
  const numerator = -Math.sin(angle * D2R) - Math.sin(decl * D2R) * Math.sin(lat * D2R);
  const denom = Math.cos(decl * D2R) * Math.cos(lat * D2R);
  const ratio = Math.max(-1, Math.min(1, numerator / denom));
  const t = (Math.acos(ratio) * R2D) / 15;
  return noon + (direction === 'ccw' ? -t : t);
}

function midDay(jd) {
  const { eqt } = sunPosition(jd);
  return fixHour(12 - eqt);
}

function asrTime(factor, jd, lat) {
  const { decl } = sunPosition(jd);
  const angle = -Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * D2R))) * R2D;
  return sunAngleTime(angle, jd, lat, 'cw');
}

function formatHourMin(floatHour) {
  const h = fixHour(floatHour + 0.5 / 60);
  const hrs = Math.floor(h);
  const mins = Math.floor((h - hrs) * 60);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function getCityByName(name) {
  return TURKEY_CITIES.find((c) => c.name === name) || TURKEY_CITIES.find((c) => c.name === 'İstanbul');
}

/**
 * Verilen enlem/boylam koordinatına en yakın Türkiye ilini bulur (Haversine, %100 çevrimdışı).
 */
export function findNearestCity(lat, lng) {
  let nearest = TURKEY_CITIES[0];
  let bestDist = Infinity;
  for (const c of TURKEY_CITIES) {
    const dLat = (c.lat - lat) * D2R;
    const dLng = (c.lng - lng) * D2R;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat * D2R) * Math.cos(c.lat * D2R) * Math.sin(dLng / 2) ** 2;
    const dist = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (dist < bestDist) {
      bestDist = dist;
      nearest = c;
    }
  }
  return nearest;
}

/**
 * Belirtilen tarih ve şehir için 6 namaz vaktini (İmsak, Güneş, Öğle, İkindi, Akşam, Yatsı) hesaplar.
 * Diyanet açıları: Fecr 18°, Yatsı 17°, İkindi standart (1x gölge), Türkiye UTC+3.
 */
export function calculatePrayerTimes(date, cityName = 'İstanbul', customCoords = null) {
  const city = getCityByName(cityName);
  const lat = customCoords?.lat ?? city.lat;
  const lng = customCoords?.lng ?? city.lng;
  const tz = 3; // Türkiye sabit UTC+3
  const jd = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);

  const imsakRaw = sunAngleTime(18, jd + 5 / 24, lat, 'ccw');
  const gunesRaw = sunAngleTime(0.833, jd + 6 / 24, lat, 'ccw');
  const ogleRaw = midDay(jd + 12 / 24);
  const ikindiRaw = asrTime(1, jd + 13 / 24, lat);
  const aksamRaw = sunAngleTime(0.833, jd + 18 / 24, lat, 'cw');
  const yatsiRaw = sunAngleTime(17, jd + 18 / 24, lat, 'cw');

  const shift = tz - lng / 15;
  // Diyanet temkin (ihtiyat) dakikalari: Öğle +5dk, Akşam +7dk, Güneş -7dk
  const times = [
    { key: 'imsak', label: 'İmsak', icon: '🌅', floatHour: fixHour(imsakRaw + shift) },
    { key: 'gunes', label: 'Güneş', icon: '🌄', floatHour: fixHour(gunesRaw + shift - 7 / 60) },
    { key: 'ogle', label: 'Öğle', icon: '☀️', floatHour: fixHour(ogleRaw + shift + 5 / 60) },
    { key: 'ikindi', label: 'İkindi', icon: '🌤️', floatHour: fixHour(ikindiRaw + shift + 4 / 60) },
    { key: 'aksam', label: 'Akşam', icon: '🌇', floatHour: fixHour(aksamRaw + shift + 7 / 60) },
    { key: 'yatsi', label: 'Yatsı', icon: '🌙', floatHour: fixHour(yatsiRaw + shift + 2 / 60) }
  ];

  return times.map((t) => ({
    ...t,
    timeStr: formatHourMin(t.floatHour),
    totalMinutes: Math.round(t.floatHour * 60)
  }));
}

/**
 * Şu anki vakti, sıradaki vakti ve kalan süreyi (ss:dd:sn) döndürür.
 */
export function getNextPrayerCountdown(now, cityName = 'İstanbul', districtName = '', customCoords = null) {
  const todayTimes = calculatePrayerTimes(now, cityName, customCoords);
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  let current = todayTimes[todayTimes.length - 1];
  let next = null;
  let diffSec = 0;

  for (let i = 0; i < todayTimes.length; i++) {
    const tSec = Math.round(todayTimes[i].floatHour * 3600);
    if (nowSec < tSec) {
      next = todayTimes[i];
      current = i > 0 ? todayTimes[i - 1] : todayTimes[todayTimes.length - 1];
      diffSec = tSec - nowSec;
      break;
    }
  }

  if (!next) {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = calculatePrayerTimes(tomorrow, cityName, customCoords);
    next = tomorrowTimes[0];
    current = todayTimes[todayTimes.length - 1];
    diffSec = 86400 - nowSec + Math.round(next.floatHour * 3600);
  }

  const hh = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const ss = String(diffSec % 60).padStart(2, '0');
  const baseCity = getCityByName(cityName).name;
  const cleanDist = (districtName || '').trim();
  const displayLocation = cleanDist && cleanDist.toLowerCase() !== baseCity.toLowerCase()
    ? `${baseCity} / ${cleanDist}`
    : baseCity;

  return {
    city: baseCity,
    district: cleanDist,
    locationLabel: displayLocation,
    times: todayTimes,
    current,
    next,
    countdownStr: `${hh}:${mm}:${ss}`
  };
}

function dayFloatToMs(baseDate, floatHour) {
  const midnight = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate()).getTime();
  return midnight + Math.round(floatHour * 3600000);
}

function formatMsHHMM(ms) {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatSecHMS(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

/**
 * Akşam -> İmsak arası geceyi hesaplayarak Sülüs-i Ahir (Gecenin Son Üçte Biri / Teheccüt Vakti),
 * Gece Yarısı, Hedef Uyanış ve Önerilen Erken Uyku saatlerini döndürür.
 */
export function getTahajjudInfo(
  now = new Date(),
  cityName = 'İstanbul',
  districtName = '',
  customCoords = null,
  wakeMode = 'last_third'
) {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const yTimes = calculatePrayerTimes(yesterday, cityName, customCoords);
  const tTimes = calculatePrayerTimes(now, cityName, customCoords);
  const mTimes = calculatePrayerTimes(tomorrow, cityName, customCoords);

  const todayImsakMs = dayFloatToMs(now, tTimes[0].floatHour);
  const todayAksamMs = dayFloatToMs(now, tTimes[4].floatHour);
  const nowMs = now.getTime();

  let nightStartMs;
  let yatsiMs;
  let nightEndMs;

  if (nowMs < todayImsakMs) {
    // Gece yarısı sonrası / seherdeyiz: dün Akşam -> bugün İmsak
    nightStartMs = dayFloatToMs(yesterday, yTimes[4].floatHour);
    yatsiMs = dayFloatToMs(yesterday, yTimes[5].floatHour);
    nightEndMs = todayImsakMs;
  } else {
    // Gündüz veya akşamüstü: bugün Akşam -> yarın İmsak
    nightStartMs = todayAksamMs;
    yatsiMs = dayFloatToMs(now, tTimes[5].floatHour);
    nightEndMs = dayFloatToMs(tomorrow, mTimes[0].floatHour);
  }

  const totalNightMs = Math.max(3600000, nightEndMs - nightStartMs);
  const midnightMs = nightStartMs + totalNightMs / 2;
  const lastThirdStartMs = nightEndMs - totalNightMs / 3;

  let targetWakeMs = lastThirdStartMs;
  const customMin = Number(wakeMode);
  if (wakeMode !== 'last_third' && Number.isFinite(customMin) && customMin > 0) {
    targetWakeMs = Math.max(midnightMs, nightEndMs - customMin * 60000);
  }

  // Yatsıdan en az 25 dk sonra veya uyanıştan 6.5 saat önce (hangisi daha geçse, ama son 3'te birden en az 2 saat önce)
  const rawSleep = Math.max(yatsiMs + 25 * 60000, targetWakeMs - 6.5 * 3600000);
  const suggestedSleepMs = Math.min(rawSleep, lastThirdStartMs - 120 * 60000);

  const isInNight = nowMs >= nightStartMs && nowMs < nightEndMs;
  const isInLastThird = nowMs >= lastThirdStartMs && nowMs < nightEndMs;
  const isWakeWindow = nowMs >= targetWakeMs && nowMs < nightEndMs;

  const diffToWakeSec = Math.max(0, Math.round((targetWakeMs - nowMs) / 1000));
  const diffToImsakSec = Math.max(0, Math.round((nightEndMs - nowMs) / 1000));

  const baseCity = getCityByName(cityName).name;
  const cleanDist = (districtName || '').trim();
  const displayLocation = cleanDist && cleanDist.toLowerCase() !== baseCity.toLowerCase()
    ? `${baseCity} / ${cleanDist}`
    : baseCity;

  return {
    locationLabel: displayLocation,
    wakeMode,
    nightStartMs,
    nightStartStr: formatMsHHMM(nightStartMs),
    yatsiMs,
    yatsiStr: formatMsHHMM(yatsiMs),
    midnightMs,
    midnightStr: formatMsHHMM(midnightMs),
    lastThirdStartMs,
    lastThirdStartStr: formatMsHHMM(lastThirdStartMs),
    nightEndMs,
    nightEndStr: formatMsHHMM(nightEndMs),
    targetWakeMs,
    targetWakeStr: formatMsHHMM(targetWakeMs),
    targetWakeDate: new Date(targetWakeMs),
    suggestedSleepMs,
    suggestedSleepStr: formatMsHHMM(suggestedSleepMs),
    lastThirdDurationMin: Math.max(1, Math.round((nightEndMs - lastThirdStartMs) / 60000)),
    isInNight,
    isInLastThird,
    isWakeWindow,
    diffToWakeSec,
    diffToImsakSec,
    minutesToWake: Math.ceil(diffToWakeSec / 60),
    minutesToImsak: Math.ceil(diffToImsakSec / 60),
    countdownToWakeStr: formatSecHMS(diffToWakeSec),
    countdownToImsakStr: formatSecHMS(diffToImsakSec)
  };
}

/**
 * Kuşluk (Duhâ) ve İşrak vakitlerini (Güneş doğuşundan ~45 dk sonrası -> Öğle keraheti öncesi) hesaplar.
 */
export function getKuslukInfo(
  now = new Date(),
  cityName = 'İstanbul',
  districtName = '',
  customCoords = null,
  wakeMode = 'optimal'
) {
  const nowMs = now.getTime();
  const computeDay = (refDate) => {
    const times = calculatePrayerTimes(refDate, cityName, customCoords);
    const sunriseMs = dayFloatToMs(refDate, times[1].floatHour);
    const ogleMs = dayFloatToMs(refDate, times[2].floatHour);
    const israkStartMs = sunriseMs + 45 * 60000;
    const kuslukEndMs = Math.max(israkStartMs + 30 * 60000, ogleMs - 45 * 60000);
    const bestKuslukMs = Math.round(israkStartMs + (kuslukEndMs - israkStartMs) * 0.42);
    return { sunriseMs, ogleMs, israkStartMs, kuslukEndMs, bestKuslukMs };
  };

  let dayData = computeDay(now);
  if (nowMs >= dayData.kuslukEndMs) {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    dayData = computeDay(tomorrow);
  }

  const { sunriseMs, ogleMs, israkStartMs, kuslukEndMs, bestKuslukMs } = dayData;

  let targetWakeMs = bestKuslukMs;
  if (wakeMode === 'israk') {
    targetWakeMs = israkStartMs;
  } else if (wakeMode === '30') {
    targetWakeMs = Math.min(kuslukEndMs - 15 * 60000, israkStartMs + 30 * 60000);
  } else if (wakeMode === '60') {
    targetWakeMs = Math.max(israkStartMs, ogleMs - 60 * 60000);
  }

  const isInKusluk = nowMs >= israkStartMs && nowMs < kuslukEndMs;
  const isWakeWindow = nowMs >= targetWakeMs && nowMs < kuslukEndMs;

  const diffToWakeSec = Math.max(0, Math.round((targetWakeMs - nowMs) / 1000));
  const diffToEndSec = Math.max(0, Math.round((kuslukEndMs - nowMs) / 1000));

  const baseCity = getCityByName(cityName).name;
  const cleanDist = (districtName || '').trim();
  const displayLocation = cleanDist && cleanDist.toLowerCase() !== baseCity.toLowerCase()
    ? `${baseCity} / ${cleanDist}`
    : baseCity;

  return {
    locationLabel: displayLocation,
    wakeMode,
    sunriseMs,
    sunriseStr: formatMsHHMM(sunriseMs),
    israkStartMs,
    israkStartStr: formatMsHHMM(israkStartMs),
    bestKuslukMs,
    bestKuslukStr: formatMsHHMM(bestKuslukMs),
    kuslukEndMs,
    kuslukEndStr: formatMsHHMM(kuslukEndMs),
    ogleMs,
    ogleStr: formatMsHHMM(ogleMs),
    targetWakeMs,
    targetWakeStr: formatMsHHMM(targetWakeMs),
    targetWakeDate: new Date(targetWakeMs),
    kuslukDurationMin: Math.max(1, Math.round((kuslukEndMs - israkStartMs) / 60000)),
    isInKusluk,
    isWakeWindow,
    diffToWakeSec,
    diffToEndSec,
    minutesToWake: Math.ceil(diffToWakeSec / 60),
    minutesToEnd: Math.ceil(diffToEndSec / 60),
    countdownToWakeStr: formatSecHMS(diffToWakeSec),
    countdownToEndStr: formatSecHMS(diffToEndSec)
  };
}

/**
 * Seçili şehir veya GPS koordinatına göre Kâbe (Kıble) yön açısını (0-360° saat yönünde kuzeyden) hesaplar.
 */
export function calculateQiblaBearing(cityName = 'İstanbul', customCoords = null) {
  const base = getCityByName(cityName);
  const latDeg = Number.isFinite(customCoords?.lat) ? customCoords.lat : base.lat;
  const lngDeg = Number.isFinite(customCoords?.lng) ? customCoords.lng : base.lng;

  const kaabaLat = 21.422487 * D2R;
  const kaabaLng = 39.826206 * D2R;
  const phi = latDeg * D2R;
  const dLambda = kaabaLng - lngDeg * D2R;

  const y = Math.sin(dLambda) * Math.cos(kaabaLat);
  const x = Math.cos(phi) * Math.sin(kaabaLat) - Math.sin(phi) * Math.cos(kaabaLat) * Math.cos(dLambda);
  const deg = ((Math.atan2(y, x) * R2D) % 360 + 360) % 360;
  const bearing = Math.round(deg);

  const dirs = ['Kuzey', 'Kuzeydoğu', 'Doğu', 'Güneydoğu', 'Güney', 'Güneybatı', 'Batı', 'Kuzeybatı'];
  const cardinalTR = dirs[Math.round(deg / 45) % 8];

  return {
    bearing,
    exactBearing: deg,
    cardinalTR,
    lat: latDeg,
    lng: lngDeg,
    cityLabel: base.name
  };
}
