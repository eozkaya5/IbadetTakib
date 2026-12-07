// Hoca Eşliğinde 5 Vakit + Vitir Namaz Kıldırma Motoru (Hanefi / Diyanet Standartları)
// Gerçek İmam Kıraati (Mishary Rashid Alafasy MP3) + Arapça (ar-SA) İmam Ses Motoru + Gerçekçi Duruş Görselleri

export const GUIDE_PRAYERS = [
  {
    key: 'sabah',
    label: 'Sabah Namazı',
    icon: '🌅',
    options: [
      { id: 'sabah_sunnet', label: '2 Rekat Sünnet', rakats: 2, type: 'sunnet', niyet: 'Niyet ettim Allah rızası için bugünkü sabah namazının sünnetini kılmaya.' },
      { id: 'sabah_farz', label: '2 Rekat Farz', rakats: 2, type: 'farz', niyet: 'Niyet ettim Allah rızası için bugünkü sabah namazının farzını kılmaya.' }
    ]
  },
  {
    key: 'ogle',
    label: 'Öğle Namazı',
    icon: '☀️',
    options: [
      { id: 'ogle_ilk_sunnet', label: '4 Rekat İlk Sünnet', rakats: 4, type: 'sunnet', niyet: 'Niyet ettim Allah rızası için bugünkü öğle namazının ilk sünnetini kılmaya.' },
      { id: 'ogle_farz', label: '4 Rekat Farz', rakats: 4, type: 'farz', niyet: 'Niyet ettim Allah rızası için bugünkü öğle namazının farzını kılmaya.' },
      { id: 'ogle_son_sunnet', label: '2 Rekat Son Sünnet', rakats: 2, type: 'sunnet', niyet: 'Niyet ettim Allah rızası için bugünkü öğle namazının son sünnetini kılmaya.' }
    ]
  },
  {
    key: 'ikindi',
    label: 'İkindi Namazı',
    icon: '🌤️',
    options: [
      { id: 'ikindi_sunnet', label: '4 Rekat Sünnet', rakats: 4, type: 'gayri_muekked', niyet: 'Niyet ettim Allah rızası için bugünkü ikindi namazının sünnetini kılmaya.' },
      { id: 'ikindi_farz', label: '4 Rekat Farz', rakats: 4, type: 'farz', niyet: 'Niyet ettim Allah rızası için bugünkü ikindi namazının farzını kılmaya.' }
    ]
  },
  {
    key: 'aksam',
    label: 'Akşam Namazı',
    icon: '🌇',
    options: [
      { id: 'aksam_farz', label: '3 Rekat Farz', rakats: 3, type: 'farz', niyet: 'Niyet ettim Allah rızası için bugünkü akşam namazının farzını kılmaya.' },
      { id: 'aksam_sunnet', label: '2 Rekat Sünnet', rakats: 2, type: 'sunnet', niyet: 'Niyet ettim Allah rızası için bugünkü akşam namazının sünnetini kılmaya.' }
    ]
  },
  {
    key: 'yatsi',
    label: 'Yatsı Namazı',
    icon: '🌙',
    options: [
      { id: 'yatsi_ilk_sunnet', label: '4 Rekat İlk Sünnet', rakats: 4, type: 'gayri_muekked', niyet: 'Niyet ettim Allah rızası için bugünkü yatsı namazının ilk sünnetini kılmaya.' },
      { id: 'yatsi_farz', label: '4 Rekat Farz', rakats: 4, type: 'farz', niyet: 'Niyet ettim Allah rızası için bugünkü yatsı namazının farzını kılmaya.' },
      { id: 'yatsi_son_sunnet', label: '2 Rekat Son Sünnet', rakats: 2, type: 'sunnet', niyet: 'Niyet ettim Allah rızası için bugünkü yatsı namazının son sünnetini kılmaya.' }
    ]
  },
  {
    key: 'vitir',
    label: 'Vitir Namazı',
    icon: '✨',
    options: [
      { id: 'vitir_vacip', label: '3 Rekat Vacip', rakats: 3, type: 'vitir', niyet: 'Niyet ettim Allah rızası için bu gecenin vitir namazını kılmaya.' }
    ]
  }
];

const SURAH_AUDIO_BASE = 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy';

const TEXTS = {
  subhaneke: {
    title: 'Sübhaneke Duası',
    arabic: 'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَا إِلٰهَ غَيْرُكَ',
    tr: 'Sübhânekellâhümme ve bi hamdik ve tebârekesmük ve teâlâ ceddük ve lâ ilâhe ğayrük.',
    speakAr: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ',
    speakTr: 'Sübhanekellahümme ve bi hamdik, ve tebarekesmük, ve teala ceddük, ve la ilahe gayrük.',
    desc: 'Eller bağlanır, gözler secde yerine bakar ve Sübhaneke okunur.'
  },
  fatiha: {
    title: 'Fâtiha Suresi',
    audioUrl: `${SURAH_AUDIO_BASE}/1.mp3`,
    reciter: 'Mishary Rashid Alafasy',
    arabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ ۝ اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ ۝ اَلرَّحْمٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    tr: 'Eûzü billâhi mineş-şeytânirracîm. Bismillâhirrahmânirrahîm. Elhamdü lillâhi rabbil-âlemîn. Errahmânirrahîm. Mâliki yevmiddîn. İyyâke na’büdü ve iyyâke nestaîn. İhdinas-sırâtal müstakîm. Sırâtallezîne en’amte aleyhim ğayril-mağdûbi aleyhim ve led-dâllîn. (Âmîn)',
    speakAr: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ. الرَّحْمَنِ الرَّحِيمِ. مَالِكِ يَوْمِ الدِّينِ. إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ. اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ. صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ. آمِين',
    speakTr: 'Bismillahirrahmanirrahim. Elhamdülillahi rabbil alemin. Errahmanirrahim. Maliki yevmiddin. İyyake nabüdü ve iyyake nestain. İhdinas sıratal müstakim. Sıratellezine enamte aleyhim gayril mağdubi aleyhim veleddallin. Amin.',
    desc: 'Fâtiha Suresi gerçek İmam kıraatiyle okunur, sonunda sessizce "Âmîn" denir.'
  },
  zamm: [
    {
      title: 'Kevser Suresi',
      audioUrl: `${SURAH_AUDIO_BASE}/108.mp3`,
      reciter: 'Mishary Rashid Alafasy',
      arabic: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ ۝ فَصَلِّ لِرَبِّكَ وَانْحَرْ ۝ إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
      tr: 'İnnâ a’taynâkel-kevser. Fesalli lirabbike venhar. İnne şânieke hüvel-ebter.',
      speakAr: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ. فَصَلِّ لِرَبِّكَ وَانْحَرْ. إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
      speakTr: 'İnna ataynakel kevser. Fesalli lirabbike venhar. İnne şanieke hüvel ebter.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak Kevser Suresi okunur.'
    },
    {
      title: 'İhlâs Suresi',
      audioUrl: `${SURAH_AUDIO_BASE}/112.mp3`,
      reciter: 'Mishary Rashid Alafasy',
      arabic: 'قُلْ هُوَ اللّٰهُ أَحَدٌ ۝ اَللّٰهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
      tr: 'Kul hüvallâhü ehad. Allâhüs-samed. Lem yelid ve lem yûled. Ve lem yekün lehû küfüven ehad.',
      speakAr: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. قُلْ هُوَ اللَّهُ أَحَدٌ. اللَّهُ الصَّمَدُ. لَمْ يَلِدْ وَلَمْ يُولَدْ. وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
      speakTr: 'Kul hüvallahü ehad. Allahüs samed. Lem yelid ve lem yuled. Ve lem yekün lehu küfüven ehad.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak İhlâs Suresi okunur.'
    },
    {
      title: 'Felâk Suresi',
      audioUrl: `${SURAH_AUDIO_BASE}/113.mp3`,
      reciter: 'Mishary Rashid Alafasy',
      arabic: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      tr: 'Kul eûzü birabbil-felak. Min şerri mâ halak. Ve min şerri ğâsikın izâ vekab. Ve min şerrin-neffâsâti fil-ukad. Ve min şerri hâsidin izâ hased.',
      speakAr: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ. مِنْ شَرِّ مَا خَلَقَ. وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ. وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ. وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      speakTr: 'Kul euzü birabbil felak. Min şerri ma halak. Ve min şerri gasikin iza vekab. Ve min şerrin neffasati fil ukad. Ve min şerri hasidin iza hased.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak Felâk Suresi okunur.'
    },
    {
      title: 'Nâs Suresi',
      audioUrl: `${SURAH_AUDIO_BASE}/114.mp3`,
      reciter: 'Mishary Rashid Alafasy',
      arabic: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ اَلَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
      tr: 'Kul eûzü birabbin-nâs. Melikin-nâs. İlâhin-nâs. Min şerril-vesvâsil-hannâs. Ellezî yüvesvisü fî sudûrin-nâs. Minel-cinneti ven-nâs.',
      speakAr: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. قُلْ أَعُوذُ بِرَبِّ النَّاسِ. مَلِكِ النَّاسِ. إِلَهِ النَّاسِ. مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ. الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ. مِنَ الْجِنَّةِ وَالنَّاسِ',
      speakTr: 'Kul euzü birabbin nas. Melikin nas. İlahin nas. Min şerril vesvasil hannas. Ellezi yüvesvisü fi sudurin nas. Minel cinneti vennas.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak Nâs Suresi okunur.'
    }
  ],
  kunut: {
    title: 'Kunut Tekbiri & Duaları',
    arabic: 'اَللّٰهُ اَكْبَرُ • اَللّٰهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ... اَللّٰهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي...',
    tr: 'Allâhu Ekber (eller tekrar kulak/omuz hizasına kaldırılıp bağlanır). Allâhümme innâ nesteînüke ve nestağfirüke ve nestehdîk... Allâhümme iyyâke na’büdü ve leke nüsallî ve nescüdü...',
    speakAr: 'اللَّهُ أَكْبَرُ. اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْدِيكَ وَنُؤْمِنُ بِكَ وَنَتُوبُ إِلَيْكَ وَنَتَوَكَّلُ عَلَيْكَ. اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَإِلَيْكَ نَسْعَى وَنَحْفِدُ',
    speakTr: 'Allahu Ekber. Allahümme inna nesteinüke ve nestagfirüke ve nestehdik ve nüminü bike ve netübü ileyk. Allahümme iyyake nabüdü ve leke nüsalli ve nescüdü.',
    desc: 'Vitir namazının 3. rekatında zamm-ı sureden sonra eller kaldırılıp "Allahu Ekber" denir, tekrar bağlanarak Kunut duaları okunur.'
  },
  tahiyyat: {
    title: 'Ettehiyyâtü Duası',
    arabic: 'اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ ۝ اَلسَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ ۝ اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ ۝ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    tr: 'Ettehiyyâtü lillâhi ves-salevâtü vet-tayyibât. Esselâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berekâtüh. Esselâmü aleynâ ve alâ ibâdillâhis-sâlihîn. Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve rasûlüh.',
    speakAr: 'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    speakTr: 'Ettehiyyatü lillahi ves salevatü vet tayyibat. Esselamü aleyke eyyühen nebiyyü ve rahmetullahi ve berekatüh. Esselamü aleyna ve ala ibadillahis salihin. Eşhedü en la ilahe illallah ve eşhedü enne Muhammeden abdühu ve rasulüh.',
    desc: 'Oturuşta eller dizlerin üzerine konur ve Ettehiyyâtü okunur.'
  },
  salliBarik: {
    title: 'Allâhümme Salli & Bârik',
    arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ... اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ...',
    tr: 'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm inneke hamîdün mecîd. Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm inneke hamîdün mecîd.',
    speakAr: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    speakTr: 'Allahümme salli ala Muhammedin ve ala ali Muhammed, kema salleyte ala İbrahime ve ala ali İbrahim, inneke hamidün mecid. Allahümme barik ala Muhammedin ve ala ali Muhammed, kema barekte ala İbrahime ve ala ali İbrahim, inneke hamidün mecid.',
    desc: 'Son oturuşta (ve gayr-ı müekked sünnetlerin ilk oturuşunda) Salli ve Bârik duaları okunur.'
  },
  rabbena: {
    title: 'Rabbenâ Duaları',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ ۝ رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
    tr: 'Rabbenâ âtinâ fid-dünyâ haseneten ve fil-âhireti haseneten ve kınâ azâben-nâr. Rabbenağfir lî ve li-vâlideyye ve lil-mü’minîne yevme yekûmül-hisâb.',
    speakAr: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ. رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
    speakTr: 'Rabbena atina fid dünya haseneten ve fil ahireti haseneten ve kına azaben nar. Rabbenağfirli ve li valideyye ve lil müminine yevme yekumül hisab.',
    desc: 'Son oturuşta selamdan önce Rabbenâ duaları okunur.'
  }
};

export function buildPrayerSteps(option, gender = 'erkek') {
  const steps = [];
  const totalRakats = option.rakats;
  const isErkek = gender !== 'kadin';

  steps.push({
    rakat: 1,
    totalRakats,
    posture: 'tekbir',
    badge: 'Başlangıç',
    title: 'Niyet & İftitah Tekbiri',
    arabic: 'اَللّٰهُ اَكْبَرُ',
    tr: `${option.niyet} — Allâhu Ekber`,
    speakAr: 'اللَّهُ أَكْبَرُ',
    speakTr: `${option.niyet}. Allahu Ekber.`,
    preferTurkish: true,
    desc: isErkek
      ? 'Kıbleye dönülür. Niyet edilir, eller kulak hizasına kaldırılarak "Allâhu Ekber" denir ve göbek altında bağlanır.'
      : 'Kıbleye dönülür. Niyet edilir, eller omuz hizasına kaldırılarak "Allâhu Ekber" denir ve göğüs üzerinde bağlanır.'
  });

  for (let r = 1; r <= totalRakats; r++) {
    const needsSubhaneke = r === 1 || (option.type === 'gayri_muekked' && r === 3);
    if (needsSubhaneke) {
      steps.push({
        rakat: r,
        totalRakats,
        posture: 'kiyam',
        badge: `${r}. Rekat • Kıyam`,
        ...TEXTS.subhaneke
      });
    }

    steps.push({
      rakat: r,
      totalRakats,
      posture: 'kiyam',
      badge: `${r}. Rekat • Kıraat`,
      ...TEXTS.fatiha
    });

    const needsZamm = option.type !== 'farz' || r <= 2;
    if (needsZamm) {
      const zamm = TEXTS.zamm[(r - 1) % TEXTS.zamm.length];
      steps.push({
        rakat: r,
        totalRakats,
        posture: 'kiyam',
        badge: `${r}. Rekat • Zamm-ı Sure`,
        ...zamm
      });
    }

    if (option.type === 'vitir' && r === 3) {
      steps.push({
        rakat: r,
        totalRakats,
        posture: 'tekbir',
        badge: `${r}. Rekat • Kunut`,
        ...TEXTS.kunut
      });
    }

    steps.push({
      rakat: r,
      totalRakats,
      posture: 'ruku',
      badge: `${r}. Rekat • Rükû`,
      title: 'Rükû (3 Defa)',
      arabic: 'اَللّٰهُ اَكْبَرُ • سُبْحَانَ رَبِّيَ الْعَظِيمِ (×3)',
      tr: 'Allâhu Ekber denilerek rükûya eğilinir. 3 defa: Sübhâne Rabbiye’l-Azîm.',
      speakAr: 'اللَّهُ أَكْبَرُ. سُبْحَانَ رَبِّيَ الْعَظِيمِ، سُبْحَانَ رَبِّيَ الْعَظِيمِ، سُبْحَانَ رَبِّيَ الْعَظِيمِ',
      speakTr: 'Allahu Ekber. Sübhane Rabbiyel Azim. Sübhane Rabbiyel Azim. Sübhane Rabbiyel Azim.',
      desc: isErkek
        ? 'Eller diz kapaklarını kavrar, sırt ve baş düz tutulur; 3 defa okunur.'
        : 'Eller diz kapaklarına konur, sırt hafif eğik tutulur; 3 defa okunur.'
    });

    steps.push({
      rakat: r,
      totalRakats,
      posture: 'kiyam',
      badge: `${r}. Rekat • Doğrulma`,
      title: 'Rükûdan Doğrulma (Kavme)',
      arabic: 'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا لَكَ الْحَمْدُ',
      tr: 'Semiallâhü limen hamideh. Rabbenâ lekel-hamd.',
      speakAr: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ، رَبَّنَا وَلَكَ الْحَمْدُ',
      speakTr: 'Semiallahü limen hamideh. Rabbena lekel hamd.',
      desc: 'Rükûdan tam olarak doğrulup kısa bir an beklenir.'
    });

    steps.push({
      rakat: r,
      totalRakats,
      posture: 'secde',
      badge: `${r}. Rekat • 1. Secde`,
      title: '1. Secde (3 Defa)',
      arabic: 'اَللّٰهُ اَكْبَرُ • سُبْحَانَ رَبِّيَ الْأَعْلٰى (×3)',
      tr: 'Allâhu Ekber denilerek secdeye varılır. 3 defa: Sübhâne Rabbiye’l-A’lâ.',
      speakAr: 'اللَّهُ أَكْبَرُ. سُبْحَانَ رَبِّيَ الْأَعْلَى، سُبْحَانَ رَبِّيَ الْأَعْلَى، سُبْحَانَ رَبِّيَ الْأَعْلَى',
      speakTr: 'Allahu Ekber. Sübhane Rabbiyel Ala. Sübhane Rabbiyel Ala. Sübhane Rabbiyel Ala.',
      desc: 'Alın, burun, eller, dizler ve ayak parmakları yere değecek şekilde secde edilir.'
    });

    steps.push({
      rakat: r,
      totalRakats,
      posture: 'kade',
      badge: `${r}. Rekat • Celse`,
      title: 'İki Secde Arası Oturuş',
      arabic: 'اَللّٰهُ اَكْبَرُ • رَبِّ اغْفِرْ لِي',
      tr: 'Allâhu Ekber denilerek doğrulup kısa bir süre oturulur (Rabbiğfir lî).',
      speakAr: 'اللَّهُ أَكْبَرُ. رَبِّ اغْفِرْ لِي',
      speakTr: 'Allahu Ekber. Rabbigfirli.',
      desc: 'Baş secdeden kaldırılıp dizler üzerinde kısa bir an oturulur.'
    });

    steps.push({
      rakat: r,
      totalRakats,
      posture: 'secde',
      badge: `${r}. Rekat • 2. Secde`,
      title: '2. Secde (3 Defa)',
      arabic: 'اَللّٰهُ اَكْبَرُ • سُبْحَانَ رَبِّيَ الْأَعْلٰى (×3)',
      tr: 'Allâhu Ekber denilerek 2. secdeye varılır. 3 defa: Sübhâne Rabbiye’l-A’lâ.',
      speakAr: 'اللَّهُ أَكْبَرُ. سُبْحَانَ رَبِّيَ الْأَعْلَى، سُبْحَانَ رَبِّيَ الْأَعْلَى، سُبْحَانَ رَبِّيَ الْأَعْلَى',
      speakTr: 'Allahu Ekber. Sübhane Rabbiyel Ala. Sübhane Rabbiyel Ala. Sübhane Rabbiyel Ala.',
      desc: '2. secde tamamlanır.'
    });

    const isFirstSitting = totalRakats >= 3 && r === 2;
    const isFinalSitting = r === totalRakats;

    if (isFirstSitting) {
      steps.push({
        rakat: r,
        totalRakats,
        posture: 'kade',
        badge: `${r}. Rekat • İlk Oturuş`,
        ...TEXTS.tahiyyat
      });

      if (option.type === 'gayri_muekked') {
        steps.push({
          rakat: r,
          totalRakats,
          posture: 'kade',
          badge: `${r}. Rekat • İlk Oturuş`,
          ...TEXTS.salliBarik
        });
      }

      steps.push({
        rakat: r + 1,
        totalRakats,
        posture: 'kiyam',
        badge: `${r + 1}. Rekata Kalkış`,
        title: `${r + 1}. Rekata Kalkış`,
        arabic: 'اَللّٰهُ اَكْبَرُ',
        tr: 'Allâhu Ekber denilerek 3. rekat için ayağa kalkılır.',
        speakAr: 'اللَّهُ أَكْبَرُ',
        speakTr: 'Allahu Ekber.',
        desc: 'Eller tekrar bağlanır ve yeni rekata başlanır.'
      });
    } else if (isFinalSitting) {
      steps.push({
        rakat: r,
        totalRakats,
        posture: 'kade',
        badge: `${r}. Rekat • Son Oturuş`,
        ...TEXTS.tahiyyat
      });
      steps.push({
        rakat: r,
        totalRakats,
        posture: 'kade',
        badge: `${r}. Rekat • Son Oturuş`,
        ...TEXTS.salliBarik
      });
      steps.push({
        rakat: r,
        totalRakats,
        posture: 'kade',
        badge: `${r}. Rekat • Son Oturuş`,
        ...TEXTS.rabbena
      });
      steps.push({
        rakat: r,
        totalRakats,
        posture: 'selam',
        badge: 'Namaz Sonu',
        title: 'Sağa ve Sola Selam',
        arabic: 'اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ',
        tr: 'Önce sağ omuza, sonra sol omuza bakarak: Esselâmü aleyküm ve rahmetullâh.',
        speakAr: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ، السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
        speakTr: 'Esselamü aleyküm ve rahmetullah. Esselamü aleyküm ve rahmetullah.',
        desc: 'Sağa ve sola selam verilerek namaz tamamlanır. Allah kabul etsin!'
      });
    } else {
      steps.push({
        rakat: r + 1,
        totalRakats,
        posture: 'kiyam',
        badge: `${r + 1}. Rekata Kalkış`,
        title: `${r + 1}. Rekata Kalkış`,
        arabic: 'اَللّٰهُ اَكْبَرُ',
        tr: `Allâhu Ekber denilerek ${r + 1}. rekat için ayağa kalkılır.`,
        speakAr: 'اللَّهُ أَكْبَرُ',
        speakTr: 'Allahu Ekber.',
        desc: 'Eller bağlanır ve yeni rekata devam edilir.'
      });
    }
  }

  return steps;
}

const POSTURE_IMG_MAP = {
  tekbir: './images/postures/tekbir.png',
  kiyam: './images/postures/kiyam.png',
  kavme: './images/postures/kiyam.png',
  ruku: './images/postures/ruku.png',
  secde: './images/postures/secde.png',
  kade: './images/postures/kade.png',
  selam: './images/postures/selam.png'
};

export function renderPostureSVG(posture) {
  const src = POSTURE_IMG_MAP[posture] || POSTURE_IMG_MAP.kiyam;
  return `<img src="${src}" alt="Namaz duruşu" class="guide-posture-img" />`;
}

/**
 * Gerçek İmam Kıraati (MP3) + Arapça (ar-SA) İmam Ses Motoru
 */
class HocaVoiceEngine {
  constructor() {
    this.timer = null;
    this.audio = null;
  }

  stop() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch {
        // sessiz geç
      }
      this.audio = null;
    }
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // sessiz geç
    }
  }

  speakStep(step, { muted = false, rate = 0.92, onEnd }) {
    this.stop();
    const textFallback = step.speakTr || step.tr || '';

    if (muted) {
      const approxMs = Math.max(3000, Math.min(12000, Math.round((textFallback.length * 65) / rate)));
      this.timer = setTimeout(() => {
        if (typeof onEnd === 'function') onEnd();
      }, approxMs);
      return;
    }

    // 1) Sureler için gerçek Arapça İmam Kıraati (Alafasy MP3)
    if (step.audioUrl && navigator.onLine !== false) {
      const audio = new Audio(step.audioUrl);
      audio.playbackRate = Math.max(0.75, Math.min(1.2, rate));
      this.audio = audio;

      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        this.audio = null;
        if (typeof onEnd === 'function') onEnd();
      };

      audio.addEventListener('ended', done, { once: true });
      audio.addEventListener(
        'error',
        () => {
          if (finished) return;
          finished = true;
          this.audio = null;
          this._speakTTS(step, { rate, onEnd });
        },
        { once: true }
      );

      audio.play().catch(() => {
        if (finished) return;
        finished = true;
        this.audio = null;
        this._speakTTS(step, { rate, onEnd });
      });
      return;
    }

    // 2) Dualar & Tekbirler için Arapça (ar-SA) İmam ses motoru
    this._speakTTS(step, { rate, onEnd });
  }

  _speakTTS(step, { rate = 0.92, onEnd }) {
    if (!('speechSynthesis' in window)) {
      this.timer = setTimeout(() => {
        if (typeof onEnd === 'function') onEnd();
      }, 4000);
      return;
    }

    try {
      const voices = window.speechSynthesis.getVoices();
      const arVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar'));
      const trVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('tr'));

      const useArabic = !step.preferTurkish && Boolean(arVoice) && Boolean(step.speakAr);
      const utter = new SpeechSynthesisUtterance(useArabic ? step.speakAr : (step.speakTr || step.tr));
      utter.lang = useArabic ? arVoice.lang : 'tr-TR';
      if (useArabic) {
        utter.voice = arVoice;
        utter.rate = Math.max(0.68, rate * 0.86);
        utter.pitch = 0.82; // Daha vakur, tok imam tonu
      } else {
        if (trVoice) utter.voice = trVoice;
        utter.rate = Math.max(0.72, rate * 0.9);
        utter.pitch = 0.84;
      }

      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        if (this.timer) clearTimeout(this.timer);
        if (typeof onEnd === 'function') onEnd();
      };

      utter.onend = done;
      utter.onerror = done;

      const len = (utter.text || '').length;
      this.timer = setTimeout(done, Math.max(4500, Math.round((len * 115) / rate)));
      window.speechSynthesis.speak(utter);
    } catch {
      this.timer = setTimeout(() => {
        if (typeof onEnd === 'function') onEnd();
      }, 4000);
    }
  }
}

export const hocaVoice = new HocaVoiceEngine();
