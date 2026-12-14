// Ruh Haline Göre Keşif, Kur'an & Meal Dinleme, Duahane ve Huzurhane İçerikleri

export const HUZUR_MOODS = [
  {
    id: 'sukunet',
    icon: '🕊️',
    label: 'Sükûnet',
    shortLabel: 'Sükûnet',
    title: 'Kalbe Ferahlık & Sükûnet',
    subtitle: 'Zihnin yorulduğu anlarda derin bir nefes ve kalp huzuru',
    gradient: 'linear-gradient(135deg, #0F3443 0%, #165B5B 100%)',
    accent: '#63D2B4',
    recommendedSurahId: 'insirah',
    recommendedZikirId: 'lailaheillallah',
    recommendedZikirReason: 'Kalbi yatıştıran kelime-i tevhid',
    dailyStep: '2 dakika sessiz kal, omuzlarını gevşet ve Rabbini hatırlayarak derin 3 nefes al.',
    verses: [
      {
        id: 'rad-28',
        ref: 'Ra’d Suresi, 28',
        ar: 'أَلَا بِذِكْرِ اللّٰهِ تَطْمَئِنُّ الْقُلُوبُ',
        trRead: 'Elâ bi-zikrillâhi tatmeinnü’l-kulûb.',
        tr: '(...) Bilesiniz ki, kalpler ancak Allah’ı anmakla huzur bulur.',
        note: 'Dünyanın gürültüsü zihni dağıtır; zikir ise kalbi kendi merkezine, sahibine döndürür.'
      },
      {
        id: 'fetih-4',
        ref: 'Fetih Suresi, 4',
        ar: 'هُوَ الَّذ۪يٓ أَنْزَلَ السَّك۪ينَةَ ف۪ي قُلُوبِ الْمُؤْمِن۪ينَ',
        trRead: 'Hüvellezî enzele’s-sekînete fî kulûbi’l-mü’minîn.',
        tr: 'İmanlarını bir kat daha arttırsınlar diye müminlerin kalplerine güven indiren O’dur. (...)',
        note: 'Sekînet dışarıdan satın alınmaz; kalbe doğrudan Allah tarafından indirilen bir rahmettir.'
      }
    ],
    dua: {
      title: 'İç Huzuru Duası',
      ar: 'اَللّٰهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ',
      tr: 'Allah’ım! Sen Selâm’sın; gerçek esenlik ve huzur ancak Sendendir. Kalbime sekînet, evime sükûnet ihsan eyle.'
    }
  },
  {
    id: 'umut',
    icon: '🌅',
    label: 'Umut',
    shortLabel: 'Umut',
    title: 'Karamsarlıkta Teselli & Umut',
    subtitle: 'Kapıların kapandığını hissettiğin anlarda rahmet kapısı hâlâ açık',
    gradient: 'linear-gradient(135deg, #1E2D56 0%, #5B3C6E 100%)',
    accent: '#F4CC6E',
    recommendedSurahId: 'duha',
    recommendedZikirId: 'salavat',
    recommendedZikirReason: 'Darlığı feraha çeviren Salavat-ı Şerife',
    dailyStep: 'Bugün seni üzen bir meseleyi kâğıda yaz veya içinden geçir; ardından "Allah’ın rahmeti bundan büyük" diyerek bırak.',
    verses: [
      {
        id: 'zumer-53',
        ref: 'Zümer Suresi, 53',
        ar: 'لَا تَقْنَطُوا مِنْ رَحْمَةِ اللّٰهِ ؕ إِنَّ اللّٰهَ يَغْفِرُ الذُّنُوبَ جَم۪يعاً',
        trRead: 'Lâ taknetû min rahmetillâh; innallâhe yağfiru’z-zünûbe cemîâ.',
        tr: '(...) Allah’ın rahmetinden ümit kesmeyin! Çünkü Allah bütün günahları bağışlar. (...)',
        note: 'Ümitsizlik müminin kalbine yakışmaz; çünkü bizim Rabbimiz merhametlerin en büyüğüne sahiptir.'
      },
      {
        id: 'insirah-5-6',
        ref: 'İnşirâh Suresi, 5-6',
        ar: 'فَإِنَّ مَعَ الْعُسْرِ يُسْراً ۙ إِنَّ مَعَ الْعُسْرِ يُسْراً',
        trRead: 'Fe inne me’a’l-usri yüsrâ. İnne me’a’l-usri yüsrâ.',
        tr: 'Elbette zorluğun yanında bir kolaylık vardır. Gerçekten, zorlukla beraber bir kolaylık daha vardır.',
        note: 'Dikkat et: ayet zorluktan "sonra" değil, zorluğun "tam yanında" iki kolaylık olduğunu müjdeliyor.'
      }
    ],
    dua: {
      title: 'Yeni Başlangıçlar Duası',
      ar: 'رَبَّنَا آتِنَا مِنْ لَدُنْكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَداً',
      tr: 'Rabbimiz! Bize tarafından rahmet ver ve bize, (şu) durumumuzdan bir kurtuluş yolu hazırla! (Kehf, 10)'
    }
  },
  {
    id: 'sukur',
    icon: '🤲',
    label: 'Şükür',
    shortLabel: 'Şükür',
    title: 'Nimetleri Fark Etme & Şükür',
    subtitle: 'Eldeki küçük nimetleri büyük bir bereket kapısına dönüştür',
    gradient: 'linear-gradient(135deg, #134E3A 0%, #2B6D4E 100%)',
    accent: '#8CE99A',
    recommendedSurahId: 'kevser',
    recommendedZikirId: 'elhamdulillah',
    recommendedZikirReason: 'Nimetleri artıran Elhamdülillah zikri',
    dailyStep: 'Bugün sahip olduğun ama sıradan sandığın 3 nimeti (sağlık, nefes, sevdiklerin...) içinden anarak "Elhamdülillah" de.',
    verses: [
      {
        id: 'ibrahim-7',
        ref: 'İbrâhîm Suresi, 7',
        ar: 'لَئِنْ شَكَرْتُمْ لَأَز۪يدَنَّكُمْ',
        trRead: 'Le-in şekertüm le-ezîdenneküm.',
        tr: '(...) Eğer şükrederseniz, elbette size (nimetimi) artıracağım (...)',
        note: 'Şükür, var olan nimeti koruyan ve yenilerini çağıran en güçlü anahtardır.'
      },
      {
        id: 'bakara-152',
        ref: 'Bakara Suresi, 152',
        ar: 'فَاذْكُرُون۪يٓ أَذْكُرْكُمْ وَاشْكُرُوا ل۪ي وَلَا تَكْفُرُونِ',
        trRead: 'Fezkürûnî ezkürküm veşkürû lî velâ tekfürûn.',
        tr: 'Öyle ise siz beni (ibadetle) anın ki ben de sizi anayım. Bana şükredin; sakın bana nankörlük etmeyin!',
        note: 'Kul Rabbini şükürle andığında, Âlemlerin Rabbi kulunu rahmetiyle anar.'
      }
    ],
    dua: {
      title: 'Süleyman (a.s.) Şükür Duası',
      ar: 'رَبِّ أَوْزِعْن۪يٓ أَنْ أَشْكُرَ نِعْمَتَكَ الَّت۪يٓ أَنْعَمْتَ عَلَيَّ',
      tr: 'Ey Rabbim! Beni, gerek bana gerekse ana-babama verdiğin nimete şükretmeye ve hoşnut olacağın iyi işler yapmaya muvaffak kıl. (Neml, 19)'
    }
  },
  {
    id: 'kaygi',
    icon: '🛡️',
    label: 'Endişe & Sabır',
    shortLabel: 'Endişe',
    title: 'Korku, Kaygı & Tevekkül',
    subtitle: 'Gücünün yetmediği yerde vekîl olarak Allah yeter',
    gradient: 'linear-gradient(135deg, #273248 0%, #3F4E6E 100%)',
    accent: '#9CC2FF',
    recommendedSurahId: 'felak',
    recommendedZikirId: 'subhanallah',
    recommendedZikirReason: 'Hasbünallahu ve ni’mel vekîl bilinciyle tesbih',
    dailyStep: 'Kontrol edemediğin gelecek kaygısını Rabbine havale et; elinden gelen tek küçük adımı belirleyip uygula.',
    verses: [
      {
        id: 'talak-3',
        ref: 'Talâk Suresi, 3',
        ar: 'وَمَنْ يَتَوَكَّلْ عَلَى اللّٰهِ فَهُوَ حَسْبُهُ',
        trRead: 'Ve men yetevekkel alallâhi fe hüve hasbüh.',
        tr: '(...) Kim Allah’a güvenirse O, ona yeter. (...)',
        note: 'Tevekkül tembellik değil; tedbirini aldıktan sonra sonucu güvenle Sahibine bırakmaktır.'
      },
      {
        id: 'bakara-286-part',
        ref: 'Bakara Suresi, 286',
        ar: 'لَا يُكَلِّفُ اللّٰهُ نَفْساً إِلَّا وُسْعَهَا',
        trRead: 'Lâ yükellifullâhu nefsen illâ vüs’ahâ.',
        tr: 'Allah her şahsı, ancak gücünün yettiği ölçüde mükellef kılar. (...)',
        note: 'Bugün taşıdığın imtihan varsa, bil ki onu aşabilecek güç de içine yerleştirilmiştir.'
      }
    ],
    dua: {
      title: 'Kaygıyı Gideren Dua',
      ar: 'حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَك۪يلُ',
      tr: 'Allah bize yeter; O ne güzel vekîldir! Kalbimdeki darlığı ve yarın endişesini Senin güveninle ferahlat.'
    }
  },
  {
    id: 'tevbe',
    icon: '💧',
    label: 'Tevbe & Arınma',
    shortLabel: 'Tevbe',
    title: 'Pişmanlık, Tevbe & Temiz Sayfa',
    subtitle: 'Hata kuldandır; dönüş ve bağışlama kapısı son nefese kadar açık',
    gradient: 'linear-gradient(135deg, #1E3A5F 0%, #2D6A8E 100%)',
    accent: '#7AD7F0',
    recommendedSurahId: 'fatiha',
    recommendedZikirId: 'estagfirullah',
    recommendedZikirReason: 'Kalbi arındıran Estağfirullah zikri',
    dailyStep: '2 rekât tevbe namazı niyetiyle veya içten bir istiğfarla geçmiş yükünü bırakıp temiz bir sayfa aç.',
    verses: [
      {
        id: 'furkan-70',
        ref: 'Furkân Suresi, 70',
        ar: 'إِلَّا مَنْ تَابَ وَآمَنَ وَعَمِلَ عَمَلاً صَالِحاً فَأُو۟لٰٓئِكَ يُبَدِّلُ اللّٰهُ سَيِّـَٔاتِهِمْ حَسَنَاتٍ',
        trRead: 'İllâ men tâbe ve âmene ve amile amelen sâlihan fe ülâike yübeddilullâhu seyyiâtihim hasenât.',
        tr: 'Ancak tevbe ve iman edip iyi davranışta bulunanlar başkadır; Allah onların kötülüklerini iyiliklere çevirir. (...)',
        note: 'Samimi bir dönüş yalnızca günahı silmekle kalmaz, o kırıklığı sevaba dönüştürür.'
      },
      {
        id: 'ali-imran-135',
        ref: 'Âl-i İmrân Suresi, 135',
        ar: 'وَمَنْ يَغْفِرُ الذُّنُوبَ إِلَّا اللّٰهُ',
        trRead: 'Ve men yağfiru’z-zünûbe illallâh.',
        tr: '(...) Zaten günahları Allah’tan başka kim bağışlayabilir ki! (...)',
        note: 'İnsanlar unutmaz ama Allah affetti mi tamamen temizler ve kulunu sever.'
      }
    ],
    dua: {
      title: 'Hz. Âdem ve Havvâ’nın Duası',
      ar: 'رَبَّنَا ظَلَمْنَآ أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِر۪ينَ',
      tr: 'Ey Rabbimiz! Biz kendimize zulmettik. Eğer bizi bağışlamaz ve bize acımazsan mutlaka ziyan edenlerden oluruz. (A’râf, 23)'
    }
  },
  {
    id: 'yalnizlik',
    icon: '🌌',
    label: 'Yakınlık',
    shortLabel: 'Yakınlık',
    title: 'Yalnızlık Hissinde İlahi Yakınlık',
    subtitle: 'Kimsenin anlamadığı anda bile seni şah damarından yakın bilen var',
    gradient: 'linear-gradient(135deg, #121F3D 0%, #263A66 100%)',
    accent: '#C9B6FF',
    recommendedSurahId: 'nas',
    recommendedZikirId: 'salavat',
    recommendedZikirReason: 'Gönül dostluğu ve sevgi için Salavat',
    dailyStep: 'Bugün sevdiğin birine veya bir büyüğüne hâlini hatırını sorarak gönül köprüsü kur; dua ile yalnızlığı paylaş.',
    verses: [
      {
        id: 'kaf-16',
        ref: 'Kâf Suresi, 16',
        ar: 'وَنَحْنُ أَقْرَبُ إِلَيْهِ مِنْ حَبْلِ الْوَر۪يدِ',
        trRead: 'Ve nahnü akrebü ileyhi min habli’l-verîd.',
        tr: '(...) Biz ona şah damarından daha yakınız.',
        note: 'İçinden geçen, söyleyemediğin her cümle zaten biliniyor ve duyuluyor.'
      },
      {
        id: 'bakara-186',
        ref: 'Bakara Suresi, 186',
        ar: 'وَإِذَا سَأَلَكَ عِبَاد۪ي عَنّ۪ي فَإِنّ۪ي قَر۪يبٌ ؕ أُج۪يبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
        trRead: 'Ve izâ seeleke ıbâdî annî fe innî karîb; ücîbü da’vete’d-dâi izâ deân.',
        tr: 'Kullarım sana, beni sorduğunda (söyle onlara): Ben çok yakınım. Bana dua ettiği vakit dua edenin dileğine karşılık veririm. (...)',
        note: 'Arada randevu yok, engel yok; kalbini açtığın an karşılık bulursun.'
      }
    ],
    dua: {
      title: 'Ünsiyet & Yakınlık Duası',
      ar: 'اَللّٰهُمَّ آنِسْ وَحْشَت۪ي بِقُرْبِكَ',
      tr: 'Allah’ım! Gönlümün yalnızlığını Senin yakınlığınla gider; beni kendi hâlime değil, merhametinin sıcaklığına bırak.'
    }
  },
  {
    id: 'bereket',
    icon: '🌿',
    label: 'Bereket',
    shortLabel: 'Bereket',
    title: 'Gayret, Helal Rızık & Bereket',
    subtitle: 'Sabahın bereketiyle yola çık, emeğini duayla taçlandır',
    gradient: 'linear-gradient(135deg, #1E4631 0%, #3E6B2C 100%)',
    accent: '#FFD97D',
    recommendedSurahId: 'asr',
    recommendedZikirId: 'estagfirullah',
    recommendedZikirReason: 'Nûh (a.s.) bereket sırrı: İstiğfar',
    dailyStep: 'İşine veya dersine başlamadan önce "Bismillâh" de, küçük bir sadaka veya tebessümle gününü bereketlendir.',
    verses: [
      {
        id: 'necm-39',
        ref: 'Necm Suresi, 39',
        ar: 'وَأَنْ لَيْسَ لِلْإِنْسَانِ إِلَّا مَا سَعٰى',
        trRead: 'Ve en leyse lil-insâni illâ mâ seâ.',
        tr: 'Bilsin ki insan için kendi çalışmasından başka bir şey yoktur.',
        note: 'Azimle atılan her helal adım, Allah katında değer görür ve meyvesini verir.'
      },
      {
        id: 'talak-2-3',
        ref: 'Talâk Suresi, 2-3',
        ar: 'وَمَنْ يَتَّقِ اللّٰهَ يَجْعَلْ لَهُ مَخْرَجاً ۙ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ',
        trRead: 'Ve men yettekıllâhe yec’al lehû mahracen ve yerzukhu min haysü lâ yahtesib.',
        tr: '(...) Kim Allah’tan korkarsa, Allah ona bir çıkış yolu ihsan eder. Ve ona beklemediği yerden rızık verir. (...)',
        note: 'Helal ve dürüst kalmak bazen zor görünse de hiç umulmadık bereket kapıları açar.'
      }
    ],
    dua: {
      title: 'Helal Rızık & İş Kolaylığı Duası',
      ar: 'اَللّٰهُمَّ اكْفِن۪ي بِحَلَالِكَ عَنْ حَرَامِكَ',
      tr: 'Allah’ım! Helal rızkınla beni harama muhtaç bırakma ve lütfunla Senden başkasına el açtırma; işime ve vaktima bereket ver.'
    }
  }
];

export function getMoodById(id) {
  return HUZUR_MOODS.find((m) => m.id === id) || HUZUR_MOODS[0];
}

export const HUZUR_SURAHS = [
  {
    id: 'fatiha',
    surahNum: 1,
    name: 'Fâtiha Suresi',
    subtitle: '7 Ayet • Kalbin ve namazın özü',
    natureTheme: 'dawn',
    natureLabel: 'Seher Şafağı',
    moods: ['sukunet', 'tevbe', 'bereket'],
    verses: [
      { num: 1, ar: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ', trRead: 'Bismillâhirrahmânirrahîm.', tr: 'Rahmân (ve) rahîm (olan) Allah’ın adıyla.' },
      { num: 2, ar: 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَم۪ينَ', trRead: 'Elhamdülillâhi Rabbi’l-âlemîn.', tr: 'Hamd (övme ve övülme), âlemlerin Rabbi Allah’a mahsustur.' },
      { num: 3, ar: 'اَلرَّحْمٰنِ الرَّح۪يمِ', trRead: 'Er-Rahmâni’r-Rahîm.', tr: 'O, rahmândır ve rahîmdir.' },
      { num: 4, ar: 'مَالِكِ يَوْمِ الدّ۪ينِ', trRead: 'Mâliki yevmi’d-dîn.', tr: 'Ceza gününün mâlikidir.' },
      { num: 5, ar: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَع۪ينُ', trRead: 'İyyâke na’büdü ve iyyâke nestaîn.', tr: '(Rabbimiz!) Ancak sana kulluk ederiz ve yalnız senden medet umarız.' },
      { num: 6, ar: 'اِهْدِنَا الصِّرَاطَ الْمُسْتَق۪يمَ', trRead: 'İhdine’s-sırâta’l-müstekîm.', tr: 'Bize doğru yolu göster.' },
      { num: 7, ar: 'صِرَاطَ الَّذ۪ينَ أَنْعَمْتَ عَلَيْهِمْ ۙ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّٓالّ۪ينَ', trRead: 'Sırâtallezîne en’amte aleyhim ğayri’l-mağdûbi aleyhim ve le’d-dâllîn.', tr: 'Kendilerine lütuf ve ikramda bulunduğun kimselerin yolunu; gazaba uğramışların ve sapmışların yolunu değil!' }
    ]
  },
  {
    id: 'insirah',
    surahNum: 94,
    name: 'İnşirâh Suresi',
    subtitle: '8 Ayet • Gönül ferahlığı & zorlukta kolaylık',
    natureTheme: 'forest',
    natureLabel: 'Yağmurlu Orman',
    moods: ['sukunet', 'umut', 'kaygi'],
    verses: [
      { num: 1, ar: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ', trRead: 'Elem neşrah leke sadrak.', tr: 'Biz senin göğsünü açıp genişletmedik mi?' },
      { num: 2, ar: 'وَوَضَعْنَا عَنْكَ وِزْرَكَ', trRead: 'Ve vada’nâ anke vizrak.', tr: 'Yükünü senden alıp atmadık mı?' },
      { num: 3, ar: 'الَّذ۪يٓ أَنْقَضَ ظَهْرَكَ', trRead: 'Ellezî enkada zahrak.', tr: 'O senin belini büken yükü.' },
      { num: 4, ar: 'وَرَفَعْنَا لَكَ ذِكْرَكَ', trRead: 'Ve rafa’nâ leke zikrak.', tr: 'Senin şanını ve ününü yüceltmedik mi?' },
      { num: 5, ar: 'فَإِنَّ مَعَ الْعُسْرِ يُسْراً', trRead: 'Fe inne me’a’l-usri yüsrâ.', tr: 'Elbette zorluğun yanında bir kolaylık vardır.' },
      { num: 6, ar: 'إِنَّ مَعَ الْعُسْرِ يُسْراً', trRead: 'İnne me’a’l-usri yüsrâ.', tr: 'Gerçekten, zorlukla beraber bir kolaylık daha vardır.' },
      { num: 7, ar: 'فَإِذَا فَرَغْتَ فَانْصَبْ', trRead: 'Fe izâ ferağte fensab.', tr: 'Boş kaldın mı hemen (başka) işe koyul,' },
      { num: 8, ar: 'وَإِلٰى رَبِّكَ فَارْغَبْ', trRead: 'Ve ilâ Rabbike ferğab.', tr: 'Yalnız Rabbine yönel.' }
    ]
  },
  {
    id: 'duha',
    surahNum: 93,
    name: 'Duhâ Suresi',
    subtitle: '11 Ayet • Yalnızlıkta teselli & müjde',
    natureTheme: 'dawn',
    natureLabel: 'Kuşluk Aydınlığı',
    moods: ['umut', 'yalnizlik', 'sukur'],
    verses: [
      { num: 1, ar: 'وَالضُّحٰى', trRead: 'Ved-duhâ.', tr: 'Andolsun kuşluk vaktine' },
      { num: 2, ar: 'وَالَّيْلِ إِذَا سَجٰى', trRead: 'Vel-leyli izâ secâ.', tr: 'Ve sükûna erdiğinde geceye ki,' },
      { num: 3, ar: 'مَا وَدَّعَكَ رَبُّكَ وَمَا قَلٰى', trRead: 'Mâ vedde’ake Rabbüke ve mâ kalâ.', tr: 'Rabbin seni bırakmadı ve sana darılmadı.' },
      { num: 4, ar: 'وَلَلْآخِرَةُ خَيْرٌ لَكَ مِنَ الْأُولٰى', trRead: 'Ve lel-âhiratü hayrun leke mine’l-ûlâ.', tr: 'Gerçekten senin için ahiret dünyadan daha hayırlıdır.' },
      { num: 5, ar: 'وَلَسَوْفَ يُعْط۪يكَ رَبُّكَ فَتَرْضٰى', trRead: 'Ve lesevfe yu’tîke Rabbüke fe terdâ.', tr: 'Pek yakında Rabbin sana verecek de hoşnut olacaksın.' },
      { num: 6, ar: 'أَلَمْ يَجِدْكَ يَت۪يماً فَآوٰى', trRead: 'Elem yecidke yetîmen fe âvâ.', tr: 'O, seni yetim bulup barındırmadı mı?' },
      { num: 7, ar: 'وَوَجَدَكَ ضَٓالّاً فَهَدٰى', trRead: 'Ve vecedeke dâllen fe hedâ.', tr: 'Şaşırmış bulup da yol göstermedi mi?' },
      { num: 8, ar: 'وَوَجَدَكَ عَٓائِلاً فَأَغْنٰى', trRead: 'Ve vecedeke âilen fe ağnâ.', tr: 'Seni fakir bulup zengin etmedi mi?' },
      { num: 9, ar: 'فَأَمَّا الْيَت۪يمَ فَلَا تَقْهَرْ', trRead: 'Fe emmel-yetîme felâ takher.', tr: 'Öyleyse yetimi sakın ezme.' },
      { num: 10, ar: 'وَأَمَّا السَّٓائِلَ فَلَا تَنْهَرْ', trRead: 'Ve emmes-sâile felâ tenher.', tr: 'El açıp isteyeni de sakın azarlama.' },
      { num: 11, ar: 'وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ', trRead: 'Ve emmâ bi-ni’meti Rabbike fe haddis.', tr: 'Ve Rabbinin nimetini minnet ve şükranla an.' }
    ]
  },
  {
    id: 'asr',
    surahNum: 103,
    name: 'Asr Suresi',
    subtitle: '3 Ayet • Vaktin kıymeti & sabır',
    natureTheme: 'lake',
    natureLabel: 'Sakin Göl',
    moods: ['bereket', 'kaygi'],
    verses: [
      { num: 1, ar: 'وَالْعَصْرِ', trRead: 'Vel-asr.', tr: 'Asra yemin ederim ki' },
      { num: 2, ar: 'إِنَّ الْإِنْسَانَ لَف۪ي خُسْرٍ', trRead: 'İnnel-insâne lefî husr.', tr: 'İnsan gerçekten ziyan içindedir.' },
      { num: 3, ar: 'إِلَّا الَّذ۪ينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ', trRead: 'İllellezîne âmenû ve amilü’s-sâlihâti ve tevâsav bil-hakkı ve tevâsav bi’s-sabr.', tr: 'Bundan ancak iman edip iyi ameller işleyenler, birbirlerine hakkı tavsiye edenler ve sabrı tavsiye edenler müstesnadır.' }
    ]
  },
  {
    id: 'kevser',
    surahNum: 108,
    name: 'Kevser Suresi',
    subtitle: '3 Ayet • Bitmeyen ikram & şükür',
    natureTheme: 'forest',
    natureLabel: 'Kevser Pınarı',
    moods: ['sukur', 'bereket'],
    verses: [
      { num: 1, ar: 'إِنَّآ أَعْطَيْنَاكَ الْكَوْثَرَ', trRead: 'İnnâ a’taynâkel-Kevser.', tr: '(Resûlüm!) Kuşkusuz biz sana Kevser’i verdik.' },
      { num: 2, ar: 'فَصَلِّ لِرَبِّكَ وَانْحَرْ', trRead: 'Fesalli li-Rabbike venhar.', tr: 'Şimdi sen Rabbine kulluk et ve kurban kes.' },
      { num: 3, ar: 'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ', trRead: 'İnne şânieke hüvel-ebter.', tr: 'Asıl sonu kesik olan, şüphesiz sana hınç besleyendir.' }
    ]
  },
  {
    id: 'ihlas',
    surahNum: 112,
    name: 'İhlâs Suresi',
    subtitle: '4 Ayet • Saf tevhid & dayanacak tek kapı',
    natureTheme: 'stars',
    natureLabel: 'Yıldızlı Gece',
    moods: ['sukunet', 'yalnizlik'],
    verses: [
      { num: 1, ar: 'قُلْ هُوَ اللّٰهُ أَحَدٌ', trRead: 'Kul hüvallâhu ehad.', tr: 'De ki: O, Allah birdir.' },
      { num: 2, ar: 'اَللّٰهُ الصَّمَدُ', trRead: 'Allâhü’s-Samed.', tr: 'Allah sameddir.' },
      { num: 3, ar: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', trRead: 'Lem yelid ve lem yûled.', tr: 'O, doğurmamış ve doğmamıştır.' },
      { num: 4, ar: 'وَلَمْ يَكُنْ لَهُ كُفُواً أَحَدٌ', trRead: 'Ve lem yekün lehû küfüven ehad.', tr: 'Onun hiçbir dengi yoktur.' }
    ]
  },
  {
    id: 'felak',
    surahNum: 113,
    name: 'Felak Suresi',
    subtitle: '5 Ayet • Korku ve nazardan sığınma',
    natureTheme: 'stars',
    natureLabel: 'Gece Koruması',
    moods: ['kaygi', 'sukunet'],
    verses: [
      { num: 1, ar: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', trRead: 'Kul eûzü bi-Rabbi’l-felak.', tr: 'De ki: “Ben ağaran sabahın Rabbine sığınırım,' },
      { num: 2, ar: 'مِنْ شَرِّ مَا خَلَقَ', trRead: 'Min şerri mâ halak.', tr: 'Yarattığı şeylerin şerrinden,' },
      { num: 3, ar: 'وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ', trRead: 'Ve min şerri ğâsikın izâ vekab.', tr: 'Karanlığı çöktüğü zaman gecenin şerrinden,' },
      { num: 4, ar: 'وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', trRead: 'Ve min şerri’n-neffâsâti fi’l-ukad.', tr: 'Ve düğümlere üfürüp büyü yapan üfürükçülerin şerrinden,' },
      { num: 5, ar: 'وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', trRead: 'Ve min şerri hâsidin izâ hased.', tr: 'Ve kıskandığı vakit kıskanç kişinin şerrinden sabahın Rabbine sığınırım!”' }
    ]
  },
  {
    id: 'nas',
    surahNum: 114,
    name: 'Nâs Suresi',
    subtitle: '6 Ayet • İç vesveselere karşı kalkan',
    natureTheme: 'lake',
    natureLabel: 'Huzurlu Sahil',
    moods: ['yalnizlik', 'kaygi', 'tevbe'],
    verses: [
      { num: 1, ar: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', trRead: 'Kul eûzü bi-Rabbi’n-nâs.', tr: 'De ki: Sığınırım ben insanların Rabbine,' },
      { num: 2, ar: 'مَلِكِ النَّاسِ', trRead: 'Meliki’n-nâs.', tr: 'İnsanların Melikine (mutlak sahip ve hâkimine),' },
      { num: 3, ar: 'إِلٰهِ النَّاسِ', trRead: 'İlâhi’n-nâs.', tr: 'İnsanların İlâhına.' },
      { num: 4, ar: 'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', trRead: 'Min şerri’l-vesvâsi’l-hannâs.', tr: 'O sinsi vesvesenin şerrinden,' },
      { num: 5, ar: 'الَّذ۪ي يُوَسْوِسُ ف۪ي صُدُورِ النَّاسِ', trRead: 'Ellezî yüvesvisü fî sudûri’n-nâs.', tr: 'O ki insanların göğüslerine (kötü düşünceler) fısıldar.' },
      { num: 6, ar: 'مِنَ الْجِنَّةِ وَالنَّاسِ', trRead: 'Mine’l-cinneti ve’n-nâs.', tr: 'Gerek cinlerden, gerek insanlardan (olan bütün vesvesecilerin şerrinden Allah’a sığınırım)!' }
    ]
  }
];

export const HUZUR_STORIES = [
  {
    id: 'story_yunus',
    mood: 'tevbe',
    icon: '🌊',
    title: 'Hz. Yûnus’un Karanlıklardaki Tesbihi',
    source: 'Enbiyâ Suresi, 87-88',
    summary: 'Üç kat karanlık içinde (gece, deniz ve balığın karnı) ümidini kaybetmeyip hatasını kabul eden Yûnus (a.s.), "Senden başka ilah yoktur, Seni tenzih ederim, gerçekten ben zulmedenlerden oldum" diye seslendi.',
    lesson: 'Bizi boğan her karanlığın içinde bile kurtuluş kapısını açan cümle: Samimi bir pişmanlık ve Allah’a sığınıştır.'
  },
  {
    id: 'story_sevr',
    mood: 'kaygi',
    icon: '🕊️',
    title: 'Sevr Mağarası: “Üzülme, Allah Bizimle”',
    source: 'Tevbe Suresi, 40',
    summary: 'Hicret gecesinde takipçiler mağaranın ağzına kadar gelmişti. Hz. Ebû Bekir endişelenince Sevgili Peygamberimiz (s.a.v.) şu sarsılmaz cümleyi söyledi: "Lâ tahzen innallâhe meanâ — Üzülme, şüphesiz Allah bizimle beraberdir."',
    lesson: 'İki kişi bile olsak, Allah yanımızdaysa kalabalıklara karşı en güçlü sığınak bizimledir.'
  },
  {
    id: 'story_eyyub',
    mood: 'umut',
    icon: '🌧️',
    title: 'Hz. Eyyûb’ün Sabrı ve Şifa Pınarı',
    source: 'Enbiyâ 83-84 • Sâd 41-42',
    summary: 'Yıllar süren imtihanın ardından Hz. Eyyûb (a.s.) şikâyet diliyle değil, edeple şöyle yakardı: "Rabbim, bana zarar dokundu; Sen ise merhametlilerin en merhametlisisin." Allah onun duasına icabet edip ayağının dibinden şifa pınarı çıkardı.',
    lesson: 'Sabır susup boyun bükmek değil, derdini en şefkatli olana arz edip rahmeti beklemektir.'
  },
  {
    id: 'story_yusuf',
    mood: 'yalnizlik',
    icon: '🌟',
    title: 'Kuyudan Mısır’a: Hz. Yûsuf’un Tevekkülü',
    source: 'Yûsuf Suresi, 86-90',
    summary: 'Kardeşleri tarafından kuyuya atılan, yıllarca zindanda unutulan Hz. Yûsuf, en zor günde bile doğruluktan şaşmadı. Babası Hz. Yakub ise: "Ben kederimi ve hüznümü sadece Allah’a arz ederim" diyerek ümidini diri tuttu.',
    lesson: 'Bazen kuyu sandığımız yer, Allah’ın bizi hazırladığı yeni ve yüce bir yolun başlangıcıdır.'
  },
  {
    id: 'story_ibrahim',
    mood: 'sukunet',
    icon: '🔥',
    title: 'Hz. İbrâhîm İçin Ateşin Serinlemesi',
    source: 'Enbiyâ Suresi, 68-69',
    summary: 'Nemrud’un yaktığı büyük ateşe atılırken Hz. İbrâhîm "Hasbünallâhu ve ni’mel vekîl" dedi. Âlemlerin Rabbi ateşe emretti: "Ey ateş! İbrâhîm için serin ve esenlikli ol!"',
    lesson: 'Sebeplerin tükendiği yerde sebepleri yaratan Rab, yakıcı görünen imtihanları da serinliğe çevirir.'
  },
  {
    id: 'story_sukur_hadis',
    mood: 'sukur',
    icon: '✨',
    title: 'Müminin Her Hâlinin Hayır Olması',
    source: 'Müslim, Zühd 64',
    summary: 'Peygamber Efendimiz (s.a.v.) buyurdu: "Müminin durumu ne güzeldir! Her işi onun için hayırdır: Başına sevindirici bir iş gelirse şükreder, bu onun için hayır olur; başına bir sıkıntı gelirse sabreder, bu da onun için hayır olur."',
    lesson: 'Şükür ve sabır iki kanattır; ikisi de kalbi her şartta kazançlı kılar.'
  }
];

export const COMMUNITY_DUAS = [
  {
    id: 'cdua_1',
    mood: 'sukunet',
    author: 'Kalp Huzuru Niyeti',
    text: 'Allah’ım; zihnimi yoran bütün düşünceleri sakinleştir, kalbime Senin razı olacağın bir sekînet ve gece uykuma huzur indir.',
    baseAmin: 142
  },
  {
    id: 'cdua_2',
    mood: 'umut',
    author: 'Şifa & Kolaylık Bekleyen',
    text: 'Rabbim; hasta olan tüm yakınlarımıza âcil şifalar, darlık içinde bekleyen kardeşlerimize ummadıkları yerden ferah kapıları aç.',
    baseAmin: 218
  },
  {
    id: 'cdua_3',
    mood: 'kaygi',
    author: 'İmtihan & Gayret Duası',
    text: 'Ya Rabbi! Önümüzdeki zorlu süreçlerde zihnimize açıklık, kalbimize cesaret, ayağımıza sebat ve hakkımızda hayırlı sonuçlar nasip eyle.',
    baseAmin: 96
  },
  {
    id: 'cdua_4',
    mood: 'tevbe',
    author: 'Temiz Sayfa Niyeti',
    text: 'Gaffâr olan Allah’ım; bilerek veya bilmeyerek işlediğimiz bütün hatalarımızı affet, namazlarımızı ve ibadetlerimizi gönülden kılabılmeyi nasip et.',
    baseAmin: 184
  },
  {
    id: 'cdua_5',
    mood: 'bereket',
    author: 'Aile & Bereket Duası',
    text: 'Evlerimize helal rızık, sofralarımıza bereket, ailemize muhabbet ve sevdiklerimize hayırlı uzun ömürler ihsan eyle Allah’ım.',
    baseAmin: 165
  }
];

export const NATURE_SOUNDS = [
  { id: 'none', label: 'Sade Tilavet', icon: '🔈' },
  { id: 'rain', label: 'Yağmur', icon: '🌧️' },
  { id: 'wind', label: 'Hafif Rüzgar', icon: '🌿' },
  { id: 'stream', label: 'Sakin Dere', icon: '🌊' }
];

export function getDailyHuzurFlow(date = new Date()) {
  const daySeed = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
  const mood = HUZUR_MOODS[daySeed % HUZUR_MOODS.length];
  const verse = mood.verses[daySeed % mood.verses.length];
  const story = HUZUR_STORIES[daySeed % HUZUR_STORIES.length];
  return { mood, verse, dua: mood.dua, story };
}

export const SURAH_NAMES_TR = [
  'Fâtiha', 'Bakara', 'Âl-i İmrân', 'Nisâ', 'Mâide', 'En’âm', 'A’râf', 'Enfâl', 'Tevbe', 'Yûnus',
  'Hûd', 'Yûsuf', 'Ra’d', 'İbrâhîm', 'Hicr', 'Nahl', 'İsrâ', 'Kehf', 'Meryem', 'Tâhâ',
  'Enbiyâ', 'Hac', 'Mü’minûn', 'Nûr', 'Furkân', 'Şuarâ', 'Neml', 'Kasas', 'Ankebût', 'Rûm',
  'Lokmân', 'Secde', 'Ahzâb', 'Sebe’', 'Fâtır', 'Yâsîn', 'Sâffât', 'Sâd', 'Zümer', 'Mü’min',
  'Fussilet', 'Şûrâ', 'Zuhruf', 'Duhân', 'Câsiye', 'Ahkâf', 'Muhammed', 'Fetih', 'Hucurât', 'Kâf',
  'Zâriyât', 'Tûr', 'Necm', 'Kamer', 'Rahmân', 'Vâkıa', 'Hadîd', 'Mücâdele', 'Haşr', 'Mümtehine',
  'Saf', 'Cum’a', 'Münâfikûn', 'Tegâbün', 'Talâk', 'Tahrîm', 'Mülk', 'Kalem', 'Hâkka', 'Meâric',
  'Nûh', 'Cin', 'Müzzemmil', 'Müddessir', 'Kıyâmet', 'İnsân', 'Mürselât', 'Nebe’', 'Nâziât', 'Abese',
  'Tekvîr', 'İnfitâr', 'Mutaffifîn', 'İnşikâk', 'Bürûc', 'Târık', 'A’lâ', 'Gâşiye', 'Fecr', 'Beled',
  'Şems', 'Leyl', 'Duhâ', 'İnşirâh', 'Tîn', 'Alak', 'Kadir', 'Beyyine', 'Zilzâl', 'Âdiyât',
  'Kâria', 'Tekâsür', 'Asr', 'Hümeze', 'Fîl', 'Kureyş', 'Mâûn', 'Kevser', 'Kâfirûn', 'Nasr',
  'Tebbet', 'İhlâs', 'Felak', 'Nâs'
];

export function getSurahNameTR(num) {
  return SURAH_NAMES_TR[(Number(num) || 1) - 1] || `${num}. Sure`;
}

export const JUZ_CATALOG = [
  { num: 1, name: 'Elif-Lâm-Mîm', range: 'Fâtiha 1 – Bakara 141' },
  { num: 2, name: 'Seyekûlü', range: 'Bakara 142 – 252' },
  { num: 3, name: 'Tilke’r-Rusül', range: 'Bakara 253 – Âl-i İmrân 92' },
  { num: 4, name: 'Len Tenâlû', range: 'Âl-i İmrân 93 – Nisâ 23' },
  { num: 5, name: 'Vel-Muhsanât', range: 'Nisâ 24 – 147' },
  { num: 6, name: 'Lâ Yuhibbullâh', range: 'Nisâ 148 – Mâide 81' },
  { num: 7, name: 'Ve İzâ Semiû', range: 'Mâide 82 – En’âm 110' },
  { num: 8, name: 'Ve Lev Ennenâ', range: 'En’âm 111 – A’râf 87' },
  { num: 9, name: 'Kâle’l-Meleü', range: 'A’râf 88 – Enfâl 40' },
  { num: 10, name: 'Va’lemû', range: 'Enfâl 41 – Tevbe 92' },
  { num: 11, name: 'Ya’tezirûne', range: 'Tevbe 93 – Hûd 5' },
  { num: 12, name: 'Ve Mâ Min Dâbbe', range: 'Hûd 6 – Yûsuf 52' },
  { num: 13, name: 'Ve Mâ Überriü', range: 'Yûsuf 53 – İbrâhîm 52' },
  { num: 14, name: 'Rubemâ', range: 'Hicr 1 – Nahl 128' },
  { num: 15, name: 'Sübhânellezî', range: 'İsrâ 1 – Kehf 74' },
  { num: 16, name: 'Kâle Elem', range: 'Kehf 75 – Tâhâ 135' },
  { num: 17, name: 'İkterabe', range: 'Enbiyâ 1 – Hac 78' },
  { num: 18, name: 'Kad Efleha', range: 'Mü’minûn 1 – Furkân 20' },
  { num: 19, name: 'Ve Kâlellezîne', range: 'Furkân 21 – Neml 55' },
  { num: 20, name: 'Emmen Halaka', range: 'Neml 56 – Ankebût 45' },
  { num: 21, name: 'Ütlü Mâ Ûhiye', range: 'Ankebût 46 – Ahzâb 30' },
  { num: 22, name: 'Ve Men Yaknut', range: 'Ahzâb 31 – Yâsîn 27' },
  { num: 23, name: 'Ve Mâ Liye', range: 'Yâsîn 28 – Zümer 31' },
  { num: 24, name: 'Femen Azlemü', range: 'Zümer 32 – Fussilet 46' },
  { num: 25, name: 'İleyhi Yuraddü', range: 'Fussilet 47 – Câsiye 37' },
  { num: 26, name: 'Hâ-Mîm', range: 'Ahkâf 1 – Zâriyât 30' },
  { num: 27, name: 'Kâle Femâ Hatbüküm', range: 'Zâriyât 31 – Hadîd 29' },
  { num: 28, name: 'Kad Semiallâhu', range: 'Mücâdele 1 – Tahrîm 12' },
  { num: 29, name: 'Tebârekellezî', range: 'Mülk 1 – Mürselât 50' },
  { num: 30, name: 'Amme', range: 'Nebe’ 1 – Nâs 6' }
];

const JUZ_MEMORY_CACHE = new Map();
const JUZ_CACHE_BUCKET = 'ibadet-takip-juz-v2';

function stripLeadingBesmele(arText, surahNum, ayahInSurah) {
  if (!arText || surahNum === 1 || surahNum === 9 || ayahInSurah !== 1) {
    return { hasBesmele: false, text: arText || '' };
  }
  const parts = arText.trim().split(/\s+/);
  if (parts.length > 4) {
    const stripDiacritics = (s) =>
      s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/\u0671/g, 'ا');
    const first4 = parts.slice(0, 4).map(stripDiacritics).join(' ');
    if (first4 === 'بسم الله الرحمن الرحيم') {
      return { hasBesmele: true, text: parts.slice(4).join(' ') };
    }
  }
  return { hasBesmele: false, text: arText };
}

export function getJuzMeta(juzNum) {
  const n = Math.max(1, Math.min(30, Number(juzNum) || 1));
  const meta = JUZ_CATALOG[n - 1] || JUZ_CATALOG[0];
  const startPage = (n - 1) * 20 + 1;
  const endPage = n === 30 ? 604 : n * 20;
  return { ...meta, startPage, endPage };
}

export async function fetchJuzData(juzNum) {
  const n = Math.max(1, Math.min(30, Number(juzNum) || 1));
  if (JUZ_MEMORY_CACHE.has(n)) {
    return JUZ_MEMORY_CACHE.get(n);
  }

  const cacheReq = `https://ibadet-takip.local/juz/${n}.json`;
  if (typeof caches !== 'undefined') {
    try {
      const box = await caches.open(JUZ_CACHE_BUCKET);
      const cached = await box.match(cacheReq);
      if (cached) {
        const parsed = await cached.json();
        if (parsed?.ayahs?.length) {
          JUZ_MEMORY_CACHE.set(n, parsed);
          return parsed;
        }
      }
    } catch {
      // Cache okuma hatasında ağdan devam et
    }
  }

  const [arRes, trRes, readRes] = await Promise.all([
    fetch(`https://api.alquran.cloud/v1/juz/${n}/ar.alafasy`),
    fetch(`https://api.alquran.cloud/v1/juz/${n}/tr.vakfi`),
    fetch(`https://api.alquran.cloud/v1/juz/${n}/tr.transliteration`).catch(() => null)
  ]);

  if (!arRes.ok || !trRes.ok) {
    throw new Error(`Cüz verisi alınamadı (${arRes.status}/${trRes.status}).`);
  }

  const [arJson, trJson, readJson] = await Promise.all([
    arRes.json(),
    trRes.json(),
    readRes && readRes.ok ? readRes.json().catch(() => null) : Promise.resolve(null)
  ]);

  const arAyahs = arJson?.data?.ayahs || [];
  const trAyahs = trJson?.data?.ayahs || [];
  const readAyahs = readJson?.data?.ayahs || [];

  const surahMap = new Map();
  const ayahs = arAyahs.map((a, idx) => {
    const surahNum = a.surah?.number || 1;
    const surahNameTr = getSurahNameTR(surahNum);
    if (!surahMap.has(surahNum)) {
      surahMap.set(surahNum, {
        number: surahNum,
        nameTr: surahNameTr,
        nameAr: a.surah?.name || '',
        count: 0
      });
    }
    surahMap.get(surahNum).count++;

    const split = stripLeadingBesmele(a.text || '', surahNum, a.numberInSurah);

    return {
      number: a.number,
      numberInSurah: a.numberInSurah,
      surahNum,
      surahNameAr: a.surah?.name || '',
      surahNameTr,
      hasBesmele: split.hasBesmele,
      ar: split.text,
      tr: trAyahs[idx]?.text || '',
      trRead: readAyahs[idx]?.text || '',
      audio: a.audio || `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.number}.mp3`
    };
  });

  const normalized = {
    juz: n,
    ayahs,
    surahs: [...surahMap.values()]
  };

  JUZ_MEMORY_CACHE.set(n, normalized);
  if (typeof caches !== 'undefined' && ayahs.length) {
    try {
      const box = await caches.open(JUZ_CACHE_BUCKET);
      await box.put(
        cacheReq,
        new Response(JSON.stringify(normalized), {
          headers: { 'Content-Type': 'application/json' }
        })
      );
    } catch {
      // Depolama kotası doluysa yalnızca bellek önbelleğini koru
    }
  }

  return normalized;
}

export class HuzurAudioController {
  constructor(onStateChange) {
    this.onStateChange = onStateChange;
    this.audio = null;
    this.ctx = null;
    this.noiseNode = null;
    this.noiseGain = null;
    this.lfoOsc = null;
    this.playMode = 'surah'; // 'surah' | 'juz' | 'ilahi'
    this.currentSurahId = 'insirah';
    this.juzNum = 30;
    this.juzQueue = [];
    this.juzAyahIndex = 0;
    this.ilahiQueue = [];
    this.ilahiIndex = 0;
    this.currentIlahiTrack = null;
    this.isPlaying = false;
    this.isLoading = false;
    this.error = '';
    this.currentTime = 0;
    this.duration = 0;
    this.natureId = 'none';
    this._usedFallback = false;
    this._mediaWired = false;
    this._activeObjectUrl = null;
  }

  _emit() {
    const activeAyah = this.playMode === 'juz' ? this.juzQueue[this.juzAyahIndex] || null : null;
    this.onStateChange?.({
      playMode: this.playMode,
      currentSurahId: this.currentSurahId,
      juzNum: this.juzNum,
      juzAyahIndex: this.juzAyahIndex,
      juzAyahNumber: activeAyah?.number || 0,
      juzSurahNameTr: activeAyah?.surahNameTr || '',
      juzAyahInSurah: activeAyah?.numberInSurah || 0,
      ilahiTrackId: this.currentIlahiTrack?.id || '',
      ilahiTitle: this.currentIlahiTrack?.title || '',
      ilahiArtist: this.currentIlahiTrack?.artist || '',
      isPlaying: this.isPlaying,
      isLoading: this.isLoading,
      error: this.error,
      currentTime: this.currentTime,
      duration: this.duration,
      natureId: this.natureId
    });
  }

  _revokeObjectUrl() {
    if (this._activeObjectUrl) {
      try {
        URL.revokeObjectURL(this._activeObjectUrl);
      } catch {
        // yoksay
      }
      this._activeObjectUrl = null;
    }
  }

  _getSurah(surahId) {
    return HUZUR_SURAHS.find((s) => s.id === surahId) || HUZUR_SURAHS[1] || HUZUR_SURAHS[0];
  }

  _getUrls(surahNum) {
    const pad3 = String(surahNum).padStart(3, '0');
    return {
      primary: `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${surahNum}.mp3`,
      fallback: `https://server8.mp3quran.net/afs/${pad3}.mp3`
    };
  }

  _ensureAudio() {
    if (this.audio) return this.audio;
    const audio = new Audio();
    audio.preload = 'metadata';

    audio.addEventListener('loadstart', () => {
      this.isLoading = true;
      this.error = '';
      this._emit();
    });
    audio.addEventListener('canplay', () => {
      this.isLoading = false;
      this._emit();
    });
    audio.addEventListener('timeupdate', () => {
      this.currentTime = audio.currentTime || 0;
      this.duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      this._emit();
    });
    audio.addEventListener('loadedmetadata', () => {
      this.duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      this._emit();
    });
    audio.addEventListener('play', () => {
      this.isPlaying = true;
      this.isLoading = false;
      this._startNatureIfSelected();
      this._updateMediaSession('playing');
      this._emit();
    });
    audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this._stopNature();
      this._updateMediaSession('paused');
      this._emit();
    });
    audio.addEventListener('ended', () => {
      if (this.playMode === 'juz' && this.juzAyahIndex + 1 < this.juzQueue.length) {
        this.playJuzAyah(this.juzAyahIndex + 1);
        return;
      }
      if (this.playMode === 'ilahi' && this.ilahiIndex + 1 < this.ilahiQueue.length) {
        this.stepIlahi(1, true);
        return;
      }
      this.isPlaying = false;
      this.currentTime = 0;
      this._stopNature();
      this._updateMediaSession('none');
      this._emit();
    });
    audio.addEventListener('error', () => {
      if (this.playMode === 'surah') {
        const surah = this._getSurah(this.currentSurahId);
        const urls = this._getUrls(surah.surahNum);
        if (!this._usedFallback && audio.src !== urls.fallback) {
          this._usedFallback = true;
          audio.src = urls.fallback;
          audio.play().catch(() => {
            this.isLoading = false;
            this.isPlaying = false;
            this.error = 'Ses dosyasına şu an ulaşılamıyor (internet bağlantısını kontrol edin).';
            this._emit();
          });
          return;
        }
      }
      this.isLoading = false;
      this.isPlaying = false;
      this.error = 'Ses kaynağı yüklenemedi. İnternet bağlantınız yoksa meali çevrimdışı okuyabilirsiniz.';
      this._stopNature();
      this._emit();
    });

    this.audio = audio;
    return audio;
  }

  _updateMediaSession(playbackState) {
    if (!('mediaSession' in navigator)) return;
    try {
      const activeAyah = this.playMode === 'juz' ? this.juzQueue[this.juzAyahIndex] : null;
      const surah = this._getSurah(this.currentSurahId);
      let title = surah.name;
      let artist = 'Mişârî Râşid el-Afâsî • İbadet Takip';
      let album = 'Kur’an Tilaveti & Türkçe Meal';

      if (this.playMode === 'juz' && activeAyah) {
        title = `${this.juzNum}. Cüz • ${activeAyah.surahNameTr} (${activeAyah.numberInSurah})`;
      } else if (this.playMode === 'ilahi' && this.currentIlahiTrack) {
        title = this.currentIlahiTrack.title;
        artist = this.currentIlahiTrack.artist || 'İbadet Takip • İlahiler';
        album = 'İlahiler & Tasavvuf';
      }

      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist,
        album,
        artwork: [
          { src: './icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      });
      navigator.mediaSession.playbackState = playbackState;

      if (!this._mediaWired) {
        this._mediaWired = true;
        navigator.mediaSession.setActionHandler('play', () => {
          if (this.playMode === 'juz') this.playJuzAyah(this.juzAyahIndex);
          else if (this.playMode === 'ilahi' && this.currentIlahiTrack) this.playIlahiTrack(this.currentIlahiTrack);
          else this.play(this.currentSurahId);
        });
        navigator.mediaSession.setActionHandler('pause', () => this.pause());
        navigator.mediaSession.setActionHandler('previoustrack', () => {
          if (this.playMode === 'juz') this.stepJuzAyah(-1);
          else if (this.playMode === 'ilahi') this.stepIlahi(-1, true);
          else this.stepSurah(-1);
        });
        navigator.mediaSession.setActionHandler('nexttrack', () => {
          if (this.playMode === 'juz') this.stepJuzAyah(1);
          else if (this.playMode === 'ilahi') this.stepIlahi(1, true);
          else this.stepSurah(1);
        });
        navigator.mediaSession.setActionHandler('stop', () => this.stop());
      }
    } catch {
      // Eski tarayıcılarda MediaSession desteklenmeyebilir
    }
  }

  _startNatureIfSelected() {
    this._stopNature();
    if (!this.natureId || this.natureId === 'none') return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.03 * white) / 1.03;
        output[i] = lastOut * 2.2;
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      if (this.natureId === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1100;
        filter.Q.value = 0.7;
        gain.gain.value = 0.09;
      } else if (this.natureId === 'wind') {
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        gain.gain.value = 0.14;
      } else {
        filter.type = 'bandpass';
        filter.frequency.value = 680;
        filter.Q.value = 1.1;
        gain.gain.value = 0.1;
      }

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      source.start();

      this.noiseNode = source;
      this.noiseGain = gain;
    } catch {
      // Ses ortamı desteklenmiyorsa sessizce atla
    }
  }

  _stopNature() {
    if (this.noiseNode) {
      try {
        this.noiseNode.stop();
        this.noiseNode.disconnect();
      } catch {
        // yoksay
      }
      this.noiseNode = null;
    }
    if (this.noiseGain) {
      try {
        this.noiseGain.disconnect();
      } catch {
        // yoksay
      }
      this.noiseGain = null;
    }
  }

  selectSurah(surahId, autoPlay = false) {
    this.playMode = 'surah';
    const surah = this._getSurah(surahId);
    const changed = surah.id !== this.currentSurahId;
    this.currentSurahId = surah.id;
    this.error = '';
    if (changed) {
      this.currentTime = 0;
      this.duration = 0;
      this._usedFallback = false;
      if (this.audio) {
        this.audio.pause();
        this.audio.src = this._getUrls(surah.surahNum).primary;
      }
    }
    if (autoPlay) {
      this.play(surah.id);
    } else {
      this._emit();
    }
  }

  play(surahId = this.currentSurahId) {
    this.playMode = 'surah';
    const surah = this._getSurah(surahId);
    const audio = this._ensureAudio();
    const urls = this._getUrls(surah.surahNum);
    if (surah.id !== this.currentSurahId || audio.src !== urls.primary) {
      this.currentSurahId = surah.id;
      this._usedFallback = false;
      audio.src = urls.primary;
    }
    this.error = '';
    audio.play().catch(() => {
      this.isLoading = false;
      this.isPlaying = false;
      this.error = 'Oynatma başlatılamadı; dokunarak tekrar deneyin.';
      this._emit();
    });
  }

  setJuzQueue(juzNum, ayahs = []) {
    const sameJuz = this.juzNum === juzNum;
    this.juzNum = juzNum;
    this.juzQueue = ayahs;
    if (!sameJuz) {
      this.juzAyahIndex = 0;
      this.currentTime = 0;
      this.duration = 0;
    } else if (this.juzAyahIndex >= ayahs.length) {
      this.juzAyahIndex = 0;
    }
    this._emit();
  }

  playJuzAyah(index = 0, ayahs = null, juzNum = null) {
    if (Array.isArray(ayahs)) this.juzQueue = ayahs;
    if (juzNum) this.juzNum = juzNum;
    if (!this.juzQueue.length) return;
    const clampedIdx = Math.max(0, Math.min(this.juzQueue.length - 1, index));
    const ayah = this.juzQueue[clampedIdx];
    this.playMode = 'juz';
    this.juzAyahIndex = clampedIdx;
    this.currentTime = 0;
    this.duration = 0;
    this.error = '';
    const audio = this._ensureAudio();
    audio.src = ayah.audio;
    audio.play().catch(() => {
      this.isLoading = false;
      this.isPlaying = false;
      this.error = 'Cüz tilaveti başlatılamadı; dokunarak tekrar deneyin.';
      this._emit();
    });
  }

  toggleJuzPlay(juzNum, ayahs = []) {
    if (this.playMode === 'juz' && this.isPlaying && this.juzNum === juzNum) {
      this.pause();
      return;
    }
    if (Array.isArray(ayahs) && ayahs.length) {
      this.setJuzQueue(juzNum, ayahs);
    }
    this.playJuzAyah(this.juzAyahIndex || 0);
  }

  stepJuzAyah(delta = 1) {
    if (!this.juzQueue.length) return;
    const nextIdx = Math.max(0, Math.min(this.juzQueue.length - 1, this.juzAyahIndex + delta));
    if (this.isPlaying || this.playMode === 'juz') {
      this.playJuzAyah(nextIdx);
    } else {
      this.juzAyahIndex = nextIdx;
      this._emit();
    }
  }

  setIlahiQueue(tracks = []) {
    this.ilahiQueue = Array.isArray(tracks) ? tracks : [];
    if (!this.currentIlahiTrack && this.ilahiQueue.length) {
      this.currentIlahiTrack = this.ilahiQueue[0];
      this.ilahiIndex = 0;
    } else if (this.currentIlahiTrack) {
      const idx = this.ilahiQueue.findIndex((t) => t.id === this.currentIlahiTrack.id);
      if (idx >= 0) this.ilahiIndex = idx;
    }
    this._emit();
  }

  async playIlahiTrack(track, queue = null, resolveOfflineUrl = null) {
    if (Array.isArray(queue) && queue.length) {
      this.ilahiQueue = queue;
    }
    if (!track?.url) return;
    const idx = this.ilahiQueue.findIndex((t) => t.id === track.id);
    if (idx >= 0) this.ilahiIndex = idx;

    this.playMode = 'ilahi';
    this.currentIlahiTrack = track;
    this.currentTime = 0;
    this.duration = 0;
    this.error = '';
    this.isLoading = true;
    this._emit();

    const audio = this._ensureAudio();
    this._revokeObjectUrl();

    let srcUrl = track.url;
    if (typeof resolveOfflineUrl === 'function') {
      const blobUrl = await resolveOfflineUrl(track.url).catch(() => null);
      if (blobUrl) {
        this._activeObjectUrl = blobUrl;
        srcUrl = blobUrl;
      }
    }

    audio.src = srcUrl;
    audio.play().catch(() => {
      this.isLoading = false;
      this.isPlaying = false;
      this.error = 'İlahi oynatılamadı; internet bağlantınızı kontrol edip tekrar deneyin.';
      this._emit();
    });
  }

  toggleIlahiPlay(track = null, queue = null, resolveOfflineUrl = null) {
    const target = track || this.currentIlahiTrack || this.ilahiQueue[0];
    if (!target) return;
    if (this.playMode === 'ilahi' && this.isPlaying && this.currentIlahiTrack?.id === target.id) {
      this.pause();
    } else {
      this.playIlahiTrack(target, queue, resolveOfflineUrl);
    }
  }

  stepIlahi(delta = 1, autoPlay = true, resolveOfflineUrl = null) {
    if (!this.ilahiQueue.length) return;
    const cur = this.ilahiQueue.findIndex((t) => t.id === this.currentIlahiTrack?.id);
    const base = cur >= 0 ? cur : this.ilahiIndex;
    const nextIdx = (base + delta + this.ilahiQueue.length) % this.ilahiQueue.length;
    const nextTrack = this.ilahiQueue[nextIdx];
    this.ilahiIndex = nextIdx;
    this.currentIlahiTrack = nextTrack;
    if (autoPlay || this.isPlaying) {
      this.playIlahiTrack(nextTrack, null, resolveOfflineUrl);
    } else {
      this._emit();
    }
  }

  pause() {
    if (this.audio) this.audio.pause();
    this._stopNature();
    this.isPlaying = false;
    this._emit();
  }

  togglePlay(surahId = this.currentSurahId) {
    if (this.isPlaying && surahId === this.currentSurahId) {
      this.pause();
    } else {
      this.play(surahId);
    }
  }

  stop() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    this._stopNature();
    this.isPlaying = false;
    this.currentTime = 0;
    this._emit();
  }

  stepSurah(delta = 1) {
    const idx = HUZUR_SURAHS.findIndex((s) => s.id === this.currentSurahId);
    const nextIdx = (Math.max(0, idx) + delta + HUZUR_SURAHS.length) % HUZUR_SURAHS.length;
    this.selectSurah(HUZUR_SURAHS[nextIdx].id, this.isPlaying);
  }

  setNatureSound(natureId) {
    this.natureId = natureId || 'none';
    if (this.isPlaying) {
      this._startNatureIfSelected();
    }
    this._emit();
  }

  seekRatio(ratio) {
    if (!this.audio || !Number.isFinite(this.audio.duration) || this.audio.duration <= 0) return;
    this.audio.currentTime = Math.max(0, Math.min(1, ratio)) * this.audio.duration;
  }
}
