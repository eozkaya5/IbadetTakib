// Hicri Takvim, Mübarek Günler, Nafile Oruç Günleri, Zikir Presets ve Günlük Ayet/Hadisler

export const HIJRI_MONTHS_TR = [
  'Muharrem', 'Safer', 'Rebiülevvel', 'Rebiülahir',
  'Cemaziyelevvel', 'Cemaziyelahir', 'Recep', 'Şaban',
  'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'
];

/**
 * Verilen Miladi tarihin Hicri karşılığını (yıl, ay, gün ve Türkçe metin) döndürür.
 */
export function getHijriDate(date = new Date()) {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric'
    });
    const parts = fmt.formatToParts(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value || 1);
    const month = Number(parts.find((p) => p.type === 'month')?.value || 1);
    const year = Number(parts.find((p) => p.type === 'year')?.value || 1448);
    const monthName = HIJRI_MONTHS_TR[Math.max(0, Math.min(11, month - 1))];
    return {
      day,
      month,
      year,
      monthName,
      formatted: `${day} ${monthName} ${year}`
    };
  } catch {
    return {
      day: 1,
      month: 1,
      year: 1448,
      monthName: 'Muharrem',
      formatted: ''
    };
  }
}

/**
 * Belirli bir günde nafile oruç tavsiyesi olup olmadığını kontrol eder
 * (Pazartesi/Perşembe sünneti veya Eyyam-ı Biyd Hicri 13-14-15).
 */
export function getSunnahFastBadge(date = new Date()) {
  const dow = date.getDay(); // 1=Pzt, 4=Prş
  const hijri = getHijriDate(date);
  const reasons = [];
  if (dow === 1) reasons.push('Pazartesi Sünneti');
  if (dow === 4) reasons.push('Perşembe Sünneti');
  if (hijri.day >= 13 && hijri.day <= 15 && hijri.month !== 9) {
    reasons.push(`Eyyam-ı Biyd (Hicri ${hijri.day})`);
  }
  return reasons;
}

// Hicri ay/gün bazlı mübarek günler
const HOLY_DAYS_DEF = [
  { month: 1, day: 1, name: 'Hicri Yılbaşı', desc: 'Yeni Hicri yılın ilk günü' },
  { month: 1, day: 10, name: 'Aşure Günü', desc: 'Muharrem ayının 10. günü — oruç tutulması sünnettir' },
  { month: 3, day: 12, name: 'Mevlid Kandili', desc: 'Peygamber Efendimizin (s.a.v.) doğum gecesi' },
  { month: 7, day: 1, name: 'Üç Ayların Başlangıcı', desc: 'Recep ayının ilk günü' },
  { month: 7, day: 27, name: 'Miraç Kandili', desc: 'İsra ve Miraç gecesi' },
  { month: 8, day: 15, name: 'Berat Kandili', desc: 'Şaban ayının 15. gecesi' },
  { month: 9, day: 1, name: 'Ramazan Başlangıcı', desc: 'On bir ayın sultanı Ramazan-ı Şerif' },
  { month: 9, day: 27, name: 'Kadir Gecesi', desc: 'Bin aydan daha hayırlı gece' },
  { month: 10, day: 1, name: 'Ramazan Bayramı (1. Gün)', desc: 'Şevval ayının ilk günü' },
  { month: 12, day: 9, name: 'Arefe Günü', desc: 'Kurban Bayramı arefesi — oruç tutmak çok faziletlidir' },
  { month: 12, day: 10, name: 'Kurban Bayramı (1. Gün)', desc: 'Zilhicce ayının 10. günü' }
];

/**
 * Önümüzdeki 365 gün içindeki mübarek günleri tarayıp kalan gün sayısıyla sıralı döndürür.
 */
export function getUpcomingHolyDays(fromDate = new Date()) {
  const start = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const results = [];
  const seen = new Set();

  for (let offset = 0; offset <= 360; offset++) {
    const d = new Date(start);
    d.setDate(start.getDate() + offset);
    const h = getHijriDate(d);
    for (const def of HOLY_DAYS_DEF) {
      const key = `${def.month}-${def.day}`;
      if (!seen.has(key) && h.month === def.month && h.day === def.day) {
        seen.add(key);
        results.push({
          ...def,
          daysLeft: offset,
          gregorianDate: d,
          hijriStr: h.formatted
        });
      }
    }
    if (seen.size === HOLY_DAYS_DEF.length) break;
  }

  return results.sort((a, b) => a.daysLeft - b.daysLeft);
}

// Varsayılan Zikirler ve Namaz Sonrası Tesbihat
export const DEFAULT_ZIKIR_LIST = [
  {
    id: 'tesbihat',
    title: 'Namaz Tesbihatı (33×3)',
    arabic: 'سُبْحَانَ اللّٰهِ • اَلْحَمْدُ لِلّٰهِ • اَللّٰهُ اَكْبَرُ',
    target: 99,
    isTesbihat: true
  },
  {
    id: 'subhanallah',
    title: 'Sübhanallah',
    arabic: 'سُبْحَانَ اللّٰهِ',
    target: 33
  },
  {
    id: 'elhamdulillah',
    title: 'Elhamdülillah',
    arabic: 'اَلْحَمْدُ لِلّٰهِ',
    target: 33
  },
  {
    id: 'allahuekber',
    title: 'Allahu Ekber',
    arabic: 'اَللّٰهُ اَكْبَرُ',
    target: 33
  },
  {
    id: 'estagfirullah',
    title: 'Estağfirullah el-Azîm',
    arabic: 'أَسْتَغْفِرُ اللّٰهَ الْعَظِيمَ',
    target: 100
  },
  {
    id: 'salavat',
    title: 'Salavat-ı Şerife',
    arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ',
    target: 100
  },
  {
    id: 'lailaheillallah',
    title: 'Lâ ilâhe illallah',
    arabic: 'لَا إِلٰهَ إِلَّا اللّٰهُ',
    target: 100
  }
];

// Günlük Ayet ve Hadis Koleksiyonu
export const DAILY_QUOTES = [
  {
    text: 'Muhakkak ki namaz, müminler üzerine vakitleri belirlenmiş bir farzdır.',
    source: 'Nisâ Suresi, 103'
  },
  {
    text: 'Sabır ve namaz ile Allah’tan yardım dileyin. Şüphesiz namaz, Allah’a derinden saygı duyanlardan başkasına ağır gelir.',
    source: 'Bakara Suresi, 45'
  },
  {
    text: 'Kim bir namazı unutur veya uyuyakalırsa, onun kefareti hatırladığı zaman o namazı kılmaktır.',
    source: 'Buhârî, Mevâkît 37'
  },
  {
    text: 'Amellerin Allah’a en sevimli olanı, az da olsa devamlı yapılanıdır.',
    source: 'Buhârî, Rikâk 18'
  },
  {
    text: 'Oruç bir kalkandır; kötülüklerden ve ateşten korur.',
    source: 'Buhârî, Savm 2'
  },
  {
    text: 'Beni anmak için namazı dosdoğru kıl.',
    source: 'Tâhâ Suresi, 14'
  },
  {
    text: 'Kıyamet gününde kulun ilk hesaba çekileceği amel namazdır.',
    source: 'Tirmizî, Salât 188'
  },
  {
    text: 'Kalpler ancak Allah’ı anmakla huzur bulur.',
    source: 'Ra’d Suresi, 28'
  },
  {
    text: 'Allah yolunda bir gün oruç tutan kimsenin yüzünü Allah, o gün sebebiyle cehennemden yetmiş yıl uzaklaştırır.',
    source: 'Müslim, Sıyâm 167'
  },
  {
    text: 'Rabbim! Beni ve soyumdan gelecekleri namazı devamlı kılanlardan eyle.',
    source: 'İbrâhîm Suresi, 40'
  },
  {
    text: 'Kulun Rabbine en yakın olduğu an, secde hâlidir. Öyleyse secdede duayı çoğaltın.',
    source: 'Müslim, Salât 215'
  },
  {
    text: 'Şüphesiz güçlükle beraber bir kolaylık vardır.',
    source: 'İnşirâh Suresi, 5'
  }
];

export function getQuoteForIndex(offset = 0) {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const idx = ((dayOfYear + offset) % DAILY_QUOTES.length + DAILY_QUOTES.length) % DAILY_QUOTES.length;
  return DAILY_QUOTES[idx];
}
