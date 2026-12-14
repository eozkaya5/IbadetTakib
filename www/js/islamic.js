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

  for (let offset = 0; offset <= 366; offset++) {
    const d = new Date(start);
    d.setDate(start.getDate() + offset);
    const h = getHijriDate(d);

    // Regaib Kandili: Recep ayının ilk Perşembesini Cuma'ya bağlayan gece
    if (!seen.has('regaib') && h.month === 7 && h.day <= 7 && d.getDay() === 4) {
      seen.add('regaib');
      results.push({
        month: 7,
        day: h.day,
        name: 'Regaib Kandili',
        desc: 'Recep ayının ilk Cuma gecesi (Perşembe akşamı)',
        daysLeft: offset,
        gregorianDate: d,
        hijriStr: h.formatted
      });
    }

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
    if (seen.size === HOLY_DAYS_DEF.length + 1) break;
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

// Esmaül Hüsna (99 Güzel İsim — Anlamları ve Tavsiye Zikir Sayıları)
export const ESMAUL_HUSNA = [
  { no: 1, id: 'esma_1', name: 'Allah', arabic: 'اَللّٰهُ', meaning: 'Bütün kemal sıfatları kendinde toplayan eşsiz İlah', target: 66 },
  { no: 2, id: 'esma_2', name: 'Er-Rahmân', arabic: 'اَلرَّحْمٰنُ', meaning: 'Dünyada bütün mahlûkata merhamet eden', target: 100 },
  { no: 3, id: 'esma_3', name: 'Er-Rahîm', arabic: 'اَلرَّحِيمُ', meaning: 'Ahirette müminlere sonsuz rahmetiyle muamele eden', target: 100 },
  { no: 4, id: 'esma_4', name: 'El-Melik', arabic: 'اَلْمَلِكُ', meaning: 'Mülkün ve bütün kâinatın gerçek sahibi', target: 90 },
  { no: 5, id: 'esma_5', name: 'El-Kuddûs', arabic: 'اَلْقُدُّوسُ', meaning: 'Her türlü eksiklikten münezzeh, tertemiz', target: 100 },
  { no: 6, id: 'esma_6', name: 'Es-Selâm', arabic: 'اَلسَّلَامُ', meaning: 'Esenlik, barış ve selâmet kaynağı', target: 100 },
  { no: 7, id: 'esma_7', name: 'El-Mü’min', arabic: 'اَلْمُؤْمِنُ', meaning: 'Gönüllere iman ve güven veren, vaadine sadık', target: 100 },
  { no: 8, id: 'esma_8', name: 'El-Müheymin', arabic: 'اَلْمُهَيْمِنُ', meaning: 'Her şeyi görüp gözeten, koruyup kollayan', target: 100 },
  { no: 9, id: 'esma_9', name: 'El-Azîz', arabic: 'اَلْعَزِيزُ', meaning: 'İzzet sahibi, mağlup edilmesi imkânsız', target: 94 },
  { no: 10, id: 'esma_10', name: 'El-Cebbâr', arabic: 'اَلْجَبَّارُ', meaning: 'Kırılanları onaran, dilediğini mutlak yapan', target: 100 },
  { no: 11, id: 'esma_11', name: 'El-Mütekebbir', arabic: 'اَلْمُتَكَبِّرُ', meaning: 'Büyüklük ve azamet yalnızca kendisine yakışan', target: 100 },
  { no: 12, id: 'esma_12', name: 'El-Hâlık', arabic: 'اَلْخَالِقُ', meaning: 'Her şeyi yoktan var eden, takdir edip yaratan', target: 100 },
  { no: 13, id: 'esma_13', name: 'El-Bâri’', arabic: 'اَلْبَارِئُ', meaning: 'Her şeyi birbiriyle uyumlu ve kusursuz yaratan', target: 100 },
  { no: 14, id: 'esma_14', name: 'El-Musavvir', arabic: 'اَلْمُصَوِّرُ', meaning: 'Varlıklara en güzel şekil ve suret veren', target: 100 },
  { no: 15, id: 'esma_15', name: 'El-Gaffâr', arabic: 'اَلْغَفَّارُ', meaning: 'Günahları tekrar tekrar örten ve bağışlayan', target: 100 },
  { no: 16, id: 'esma_16', name: 'El-Kahhâr', arabic: 'اَلْقَهَّارُ', meaning: 'Her şeye galip gelen, mutlak kudret sahibi', target: 100 },
  { no: 17, id: 'esma_17', name: 'El-Vehhâb', arabic: 'اَلْوَهَّابُ', meaning: 'Karşılıksız bol bol nimet ve hibe veren', target: 100 },
  { no: 18, id: 'esma_18', name: 'Er-Rezzâk', arabic: 'اَلرَّزَّاقُ', meaning: 'Bütün canlıların rızkını veren', target: 100 },
  { no: 19, id: 'esma_19', name: 'El-Fettâh', arabic: 'اَلْفَتَّاحُ', meaning: 'Her türlü hayır ve rahmet kapılarını açan', target: 100 },
  { no: 20, id: 'esma_20', name: 'El-Alîm', arabic: 'اَلْعَلِيمُ', meaning: 'Gizli ve açık her şeyi hakkıyla bilen', target: 100 },
  { no: 21, id: 'esma_21', name: 'El-Kâbıd', arabic: 'اَلْقَابِضُ', meaning: 'Dilediğine daraltan, ruhları kabzeden', target: 100 },
  { no: 22, id: 'esma_22', name: 'El-Bâsıt', arabic: 'اَلْبَاسِطُ', meaning: 'Gönüllere ferahlık ve rızka bolluk veren', target: 72 },
  { no: 23, id: 'esma_23', name: 'El-Hâfıd', arabic: 'اَلْخَافِضُ', meaning: 'Kibirlenenleri ve zalimleri alçaltan', target: 100 },
  { no: 24, id: 'esma_24', name: 'Er-Râfi’', arabic: 'اَلرَّافِعُ', meaning: 'İnananların derecesini ve şerefini yükselten', target: 100 },
  { no: 25, id: 'esma_25', name: 'El-Mu’izz', arabic: 'اَلْمُعِزُّ', meaning: 'Dilediğine izzet, şeref ve üstünlük veren', target: 100 },
  { no: 26, id: 'esma_26', name: 'El-Müzill', arabic: 'اَلْمُذِلُّ', meaning: 'Dilediğini zillete düşüren, haddi aşanı kıran', target: 100 },
  { no: 27, id: 'esma_27', name: 'Es-Semî’', arabic: 'اَلسَّمِيعُ', meaning: 'Her sesi ve gizli duayı en iyi işiten', target: 100 },
  { no: 28, id: 'esma_28', name: 'El-Basîr', arabic: 'اَلْبَصِيرُ', meaning: 'Her şeyi en ince ayrıntısına kadar gören', target: 100 },
  { no: 29, id: 'esma_29', name: 'El-Hakem', arabic: 'اَلْحَكَمُ', meaning: 'Hükmü mutlak ve adaleti şaşmayan', target: 68 },
  { no: 30, id: 'esma_30', name: 'El-Adl', arabic: 'اَلْعَدْلُ', meaning: 'Tam adalet sahibi, asla zulmetmeyen', target: 100 },
  { no: 31, id: 'esma_31', name: 'El-Latîf', arabic: 'اَللَّطِيفُ', meaning: 'Kullarına incelikle lütuf ve iyilik ulaştıran', target: 129 },
  { no: 32, id: 'esma_32', name: 'El-Habîr', arabic: 'اَلْخَبِيرُ', meaning: 'Her şeyin iç yüzünden ve sırrından haberdar', target: 100 },
  { no: 33, id: 'esma_33', name: 'El-Halîm', arabic: 'اَلْحَلِيمُ', meaning: 'Cezalandırmada acele etmeyen, yumuşak davranan', target: 88 },
  { no: 34, id: 'esma_34', name: 'El-Azîm', arabic: 'اَلْعَظِيمُ', meaning: 'Zâtı ve sıfatları pek yüce ve ulu olan', target: 100 },
  { no: 35, id: 'esma_35', name: 'El-Gafûr', arabic: 'اَلْغَفُورُ', meaning: 'Mağfireti ve affı çok bol olan', target: 100 },
  { no: 36, id: 'esma_36', name: 'Eş-Şekûr', arabic: 'اَلشَّكُورُ', meaning: 'Az amele bile kat kat karşılık veren', target: 100 },
  { no: 37, id: 'esma_37', name: 'El-Aliyy', arabic: 'اَلْعَلِيُّ', meaning: 'Yücelikte benzeri olmayan en üstün', target: 110 },
  { no: 38, id: 'esma_38', name: 'El-Kebîr', arabic: 'اَلْكَبِيرُ', meaning: 'Büyüklüğü akılların kavrayışından yüce olan', target: 100 },
  { no: 39, id: 'esma_39', name: 'El-Hafîz', arabic: 'اَلْحَفِيظُ', meaning: 'Her şeyi koruyan, muhafaza eden', target: 100 },
  { no: 40, id: 'esma_40', name: 'El-Mukît', arabic: 'اَلْمُقِيتُ', meaning: 'Her canlının gıdasını ve gücünü yetiştiren', target: 100 },
  { no: 41, id: 'esma_41', name: 'El-Hasîb', arabic: 'اَلْحَسِيبُ', meaning: 'Kullarına kâfi gelen, her amelin hesabını gören', target: 80 },
  { no: 42, id: 'esma_42', name: 'El-Celîl', arabic: 'اَلْجَلِيلُ', meaning: 'Celâl, azamet ve heybet sahibi', target: 73 },
  { no: 43, id: 'esma_43', name: 'El-Kerîm', arabic: 'اَلْكَرِيمُ', meaning: 'İkramı, cömertliği ve keremi sınırsız olan', target: 100 },
  { no: 44, id: 'esma_44', name: 'Er-Rakîb', arabic: 'اَلرَّقِيبُ', meaning: 'Her an her varlığı gözetleyip denetleyen', target: 100 },
  { no: 45, id: 'esma_45', name: 'El-Mucîb', arabic: 'اَلْمُجِيبُ', meaning: 'Dualara ve yakarışlara icabet eden', target: 55 },
  { no: 46, id: 'esma_46', name: 'El-Vâsi’', arabic: 'اَلْوَاسِعُ', meaning: 'İlmi, rahmeti ve kudreti her şeyi kuşatan', target: 100 },
  { no: 47, id: 'esma_47', name: 'El-Hakîm', arabic: 'اَلْحَكِيمُ', meaning: 'Her işi hikmetli, yerli yerinde ve kusursuz olan', target: 78 },
  { no: 48, id: 'esma_48', name: 'El-Vedûd', arabic: 'اَلْوَدُودُ', meaning: 'Kullarını çok seven ve sevilmeye en layık olan', target: 100 },
  { no: 49, id: 'esma_49', name: 'El-Mecîd', arabic: 'اَلْمَجِيدُ', meaning: 'Şanı, şerefi ve ihsanı pek yüce olan', target: 57 },
  { no: 50, id: 'esma_50', name: 'El-Bâis', arabic: 'اَلْبَاعِثُ', meaning: 'Ölüleri dirilten, kalpleri uyandıran', target: 100 },
  { no: 51, id: 'esma_51', name: 'Eş-Şehîd', arabic: 'اَلشَّهِيدُ', meaning: 'Her yerde hazır ve her şeye şahit olan', target: 100 },
  { no: 52, id: 'esma_52', name: 'El-Hakk', arabic: 'اَلْحَقُّ', meaning: 'Varlığı değişmeyen mutlak gerçek', target: 108 },
  { no: 53, id: 'esma_53', name: 'El-Vekîl', arabic: 'اَلْوَكِيلُ', meaning: 'Kendisine güvenip dayananların işini en iyi gören', target: 66 },
  { no: 54, id: 'esma_54', name: 'El-Kaviyy', arabic: 'اَلْقَوِيُّ', meaning: 'Güç ve kuvveti sonsuz, asla yorulmayan', target: 116 },
  { no: 55, id: 'esma_55', name: 'El-Metîn', arabic: 'اَلْمَتِينُ', meaning: 'Kudreti sarsılmaz, pek sağlam olan', target: 100 },
  { no: 56, id: 'esma_56', name: 'El-Veliyy', arabic: 'اَلْوَلِيُّ', meaning: 'Müminlerin dostu ve yardımcısı', target: 46 },
  { no: 57, id: 'esma_57', name: 'El-Hamîd', arabic: 'اَلْحَمِيدُ', meaning: 'Bütün övgü ve hamde yalnızca layık olan', target: 62 },
  { no: 58, id: 'esma_58', name: 'El-Muhsî', arabic: 'اَلْمُحْصِي', meaning: 'Her şeyi tek tek sayıp bilen', target: 100 },
  { no: 59, id: 'esma_59', name: 'El-Mübdi’', arabic: 'اَلْمُبْدِئُ', meaning: 'Mahlûkatı ilk kez örneksiz yaratan', target: 56 },
  { no: 60, id: 'esma_60', name: 'El-Mu’îd', arabic: 'اَلْمُعِيدُ', meaning: 'Öldükten sonra tekrar diriltip iade eden', target: 100 },
  { no: 61, id: 'esma_61', name: 'El-Muhyî', arabic: 'اَلْمُحْيِي', meaning: 'Can veren, kalplere imanla hayat veren', target: 68 },
  { no: 62, id: 'esma_62', name: 'El-Mümît', arabic: 'اَلْمُمِيتُ', meaning: 'Ölümü yaratan, eceli geleni öldüren', target: 100 },
  { no: 63, id: 'esma_63', name: 'El-Hayy', arabic: 'اَلْحَيُّ', meaning: 'Ezeli ve ebedi diri olan', target: 18 },
  { no: 64, id: 'esma_64', name: 'El-Kayyûm', arabic: 'اَلْقَيُّومُ', meaning: 'Kâinatı ayakta tutan, varlığı kendinden olan', target: 156 },
  { no: 65, id: 'esma_65', name: 'El-Vâcid', arabic: 'اَلْوَاجِدُ', meaning: 'Hiçbir şeye muhtaç olmayan, her dilediğini bulan', target: 14 },
  { no: 66, id: 'esma_66', name: 'El-Mâcid', arabic: 'اَلْمَاجِدُ', meaning: 'Kadri ve şanı yüce, keremi bol olan', target: 48 },
  { no: 67, id: 'esma_67', name: 'El-Vâhid', arabic: 'اَلْوَاحِدُ', meaning: 'Zâtında, sıfatlarında ve işlerinde tek olan', target: 19 },
  { no: 68, id: 'esma_68', name: 'Es-Samed', arabic: 'اَلصَّمَدُ', meaning: 'Her şeyin muhtaç olduğu, kendisi hiçbir şeye muhtaç olmayan', target: 134 },
  { no: 69, id: 'esma_69', name: 'El-Kâdir', arabic: 'اَلْقَادِرُ', meaning: 'Dilediği her şeye gücü yeten', target: 100 },
  { no: 70, id: 'esma_70', name: 'El-Muktedir', arabic: 'اَلْمُقْتَدِرُ', meaning: 'Kudret ve tasarrufu her şeyi kuşatan', target: 100 },
  { no: 71, id: 'esma_71', name: 'El-Mukaddim', arabic: 'اَلْمُقَدِّمُ', meaning: 'Dilediğini öne geçiren ve yücelten', target: 100 },
  { no: 72, id: 'esma_72', name: 'El-Muahhir', arabic: 'اَلْمُؤَخِّرُ', meaning: 'Dilediğini geriye bırakan ve erteleyen', target: 100 },
  { no: 73, id: 'esma_73', name: 'El-Evvel', arabic: 'اَلْأَوَّلُ', meaning: 'Başlangıcı olmayan ilk varlık', target: 37 },
  { no: 74, id: 'esma_74', name: 'El-Âhir', arabic: 'اَلْآخِرُ', meaning: 'Sonu olmayan ebedi varlık', target: 100 },
  { no: 75, id: 'esma_75', name: 'Ez-Zâhir', arabic: 'اَلظَّاهِرُ', meaning: 'Eserleriyle varlığı apaçık görünen', target: 100 },
  { no: 76, id: 'esma_76', name: 'El-Bâtın', arabic: 'اَلْبَاطِنُ', meaning: 'Akıl ve gözlerin künhüne eremediği gizli hakikat', target: 62 },
  { no: 77, id: 'esma_77', name: 'El-Vâlî', arabic: 'اَلْوَالِي', meaning: 'Kâinatı tek başına yöneten ve idare eden', target: 47 },
  { no: 78, id: 'esma_78', name: 'El-Müteâlî', arabic: 'اَلْمُتَعَالِي', meaning: 'Yücelikte her tasavvurun üstünde olan', target: 100 },
  { no: 79, id: 'esma_79', name: 'El-Berr', arabic: 'اَلْبَرُّ', meaning: 'İyilik ve ihsanı çok bol, vaadine sadık', target: 100 },
  { no: 80, id: 'esma_80', name: 'Et-Tevvâb', arabic: 'اَلتَّوَّابُ', meaning: 'Tövbeleri kabul edip kullarını affa yönelten', target: 100 },
  { no: 81, id: 'esma_81', name: 'El-Müntakim', arabic: 'اَلْمُنْتَقِمُ', meaning: 'Zalimlere hak ettikleri cezayı adaletle veren', target: 100 },
  { no: 82, id: 'esma_82', name: 'El-Afüvv', arabic: 'اَلْعَفُوُّ', meaning: 'Günahları tamamen silip affeden', target: 156 },
  { no: 83, id: 'esma_83', name: 'Er-Raûf', arabic: 'اَلرَّؤُوفُ', meaning: 'Çok şefkatli ve pek merhametli', target: 100 },
  { no: 84, id: 'esma_84', name: 'Mâlikü’l-Mülk', arabic: 'مَالِكُ الْمُلْكِ', meaning: 'Mülkün ebedi ve tek sahibi', target: 100 },
  { no: 85, id: 'esma_85', name: 'Zü’l-Celâli ve’l-İkrâm', arabic: 'ذُو الْجَلَالِ وَالْإِكْرَامِ', meaning: 'Hem azamet hem de sonsuz ikram sahibi', target: 100 },
  { no: 86, id: 'esma_86', name: 'El-Muksit', arabic: 'اَلْمُقْسِطُ', meaning: 'Bütün işlerini denge ve adaletle yapan', target: 100 },
  { no: 87, id: 'esma_87', name: 'El-Câmi’', arabic: 'اَلْجَامِعُ', meaning: 'Gönülleri ve kıyamette insanları bir araya toplayan', target: 114 },
  { no: 88, id: 'esma_88', name: 'El-Ganiyy', arabic: 'اَلْغَنِيُّ', meaning: 'Sonsuz zenginlik sahibi, hiçbir şeye muhtaç olmayan', target: 100 },
  { no: 89, id: 'esma_89', name: 'El-Mugnî', arabic: 'اَلْمُغْنِي', meaning: 'Kullarını zenginleştirip kimseye muhtaç etmeyen', target: 100 },
  { no: 90, id: 'esma_90', name: 'El-Mâni’', arabic: 'اَلْمَانِعُ', meaning: 'Dilemediği şeye ve kötülüklere engel olan', target: 161 },
  { no: 91, id: 'esma_91', name: 'Ed-Dârr', arabic: 'اَلضَّارُّ', meaning: 'Hikmeti gereği zarar ve imtihan veren', target: 100 },
  { no: 92, id: 'esma_92', name: 'En-Nâfi’', arabic: 'اَلنَّافِعُ', meaning: 'Fayda, hayır ve şifa veren', target: 100 },
  { no: 93, id: 'esma_93', name: 'En-Nûr', arabic: 'اَلنُّورُ', meaning: 'Âlemleri ve kalpleri imanla aydınlatan', target: 100 },
  { no: 94, id: 'esma_94', name: 'El-Hâdî', arabic: 'اَلْهَادِي', meaning: 'Doğru yola hidayet ve rehberlik eden', target: 20 },
  { no: 95, id: 'esma_95', name: 'El-Bedî’', arabic: 'اَلْبَدِيعُ', meaning: 'Eşsiz ve benzersiz güzellikler yaratan', target: 86 },
  { no: 96, id: 'esma_96', name: 'El-Bâkî', arabic: 'اَلْبَاقِي', meaning: 'Varlığı son bulmayan, ebedi kalan', target: 113 },
  { no: 97, id: 'esma_97', name: 'El-Vâris', arabic: 'اَلْوَارِثُ', meaning: 'Her şey fani olduktan sonra baki kalan tek varis', target: 100 },
  { no: 98, id: 'esma_98', name: 'Er-Reşîd', arabic: 'اَلرَّشِيدُ', meaning: 'Doğru yolu gösteren, irşad eden', target: 100 },
  { no: 99, id: 'esma_99', name: 'Es-Sabûr', arabic: 'اَلصَّبُورُ', meaning: 'Sonsuz sabır sahibi, ceza vermekte acele etmeyen', target: 100 }
];

export function getEsmaOfDay(date = new Date()) {
  const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
  return ESMAUL_HUSNA[Math.abs(dayOfYear) % ESMAUL_HUSNA.length];
}
