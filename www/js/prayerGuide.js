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
  },
  {
    key: 'teheccut',
    label: 'Teheccüt Namazı',
    icon: '🌌',
    options: [
      { id: 'teheccut_2', label: '2 Rekat Teheccüt (Başlangıç Tavsiyesi)', rakats: 2, type: 'sunnet', niyet: 'Niyet ettim Allah rızası için teheccüt namazını kılmaya.' },
      { id: 'teheccut_4', label: '4 Rekat Teheccüt (2+2 Şeklinde)', rakats: 4, type: 'gayri_muekked', niyet: 'Niyet ettim Allah rızası için teheccüt namazını kılmaya.' }
    ]
  }
];

export const RECITERS = [
  { id: 'maher', name: 'Maher Al-Muaiqly (Kâbe İmamı — Akıcı)', base: 'https://server12.mp3quran.net/maher', pad: 3 },
  { id: 'sudais', name: 'Abdurrahman Es-Sudeys (Kâbe İmamı)', base: 'https://server11.mp3quran.net/sds', pad: 3 },
  { id: 'shuraim', name: 'Saud Al-Shuraim (Kâbe İmamı)', base: 'https://server7.mp3quran.net/shur', pad: 3 },
  { id: 'alafasy', name: 'Mishary Rashid Alafasy (Ağır / Öğrenme)', base: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy', pad: 0 }
];

export function getSurahAudioUrl(surahNum, reciterId = 'maher') {
  const rec = RECITERS.find((r) => r.id === reciterId) || RECITERS[0];
  const numStr = rec.pad > 0 ? String(surahNum).padStart(rec.pad, '0') : String(surahNum);
  return { url: `${rec.base}/${numStr}.mp3`, reciterName: rec.name.split(' (')[0] };
}

const TEXTS = {
  subhaneke: {
    title: 'Sübhaneke Duası',
    audioUrl: './audio/subhaneke.mp3',
    reciter: 'Gerçek Arapça İmam Kaydı',
    arabic: 'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَا إِلٰهَ غَيْرُكَ',
    tr: 'Sübhânekellâhümme ve bi hamdik ve tebârekesmük ve teâlâ ceddük ve lâ ilâhe ğayrük.',
    speakAr: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ',
    speakTr: 'Sübhanekellahümme ve bi hamdik, ve tebarekesmük, ve teala ceddük, ve la ilahe gayrük.',
    desc: 'Eller bağlanır, gözler secde yerine bakar ve Sübhaneke okunur.'
  },
  fatiha: {
    title: 'Fâtiha Suresi',
    surahNum: 1,
    arabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ ۝ اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ ۝ اَلرَّحْمٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    tr: 'Eûzü billâhi mineş-şeytânirracîm. Bismillâhirrahmânirrahîm. Elhamdü lillâhi rabbil-âlemîn. Errahmânirrahîm. Mâliki yevmiddîn. İyyâke na’büdü ve iyyâke nestaîn. İhdinas-sırâtal müstakîm. Sırâtallezîne en’amte aleyhim ğayril-mağdûbi aleyhim ve led-dâllîn. (Âmîn)',
    speakAr: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ. الرَّحْمَنِ الرَّحِيمِ. مَالِكِ يَوْمِ الدِّينِ. إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ. اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ. صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ. آمِين',
    speakTr: 'Bismillahirrahmanirrahim. Elhamdülillahi rabbil alemin. Errahmanirrahim. Maliki yevmiddin. İyyake nabüdü ve iyyake nestain. İhdinas sıratal müstakim. Sıratellezine enamte aleyhim gayril mağdubi aleyhim veleddallin. Amin.',
    desc: 'Fâtiha Suresi gerçek İmam kıraatiyle okunur, sonunda sessizce "Âmîn" denir.'
  },
  zamm: [
    {
      title: 'Kevser Suresi',
      surahNum: 108,
      arabic: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ ۝ فَصَلِّ لِرَبِّكَ وَانْحَرْ ۝ إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
      tr: 'İnnâ a’taynâkel-kevser. Fesalli lirabbike venhar. İnne şânieke hüvel-ebter.',
      speakAr: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ. فَصَلِّ لِرَبِّكَ وَانْحَرْ. إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
      speakTr: 'İnna ataynakel kevser. Fesalli lirabbike venhar. İnne şanieke hüvel ebter.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak Kevser Suresi okunur.'
    },
    {
      title: 'İhlâs Suresi',
      surahNum: 112,
      arabic: 'قُلْ هُوَ اللّٰهُ أَحَدٌ ۝ اَللّٰهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
      tr: 'Kul hüvallâhü ehad. Allâhüs-samed. Lem yelid ve lem yûled. Ve lem yekün lehû küfüven ehad.',
      speakAr: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. قُلْ هُوَ اللَّهُ أَحَدٌ. اللَّهُ الصَّمَدُ. لَمْ يَلِدْ وَلَمْ يُولَدْ. وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
      speakTr: 'Kul hüvallahü ehad. Allahüs samed. Lem yelid ve lem yuled. Ve lem yekün lehu küfüven ehad.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak İhlâs Suresi okunur.'
    },
    {
      title: 'Felâk Suresi',
      surahNum: 113,
      arabic: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      tr: 'Kul eûzü birabbil-felak. Min şerri mâ halak. Ve min şerri ğâsikın izâ vekab. Ve min şerrin-neffâsâti fil-ukad. Ve min şerri hâsidin izâ hased.',
      speakAr: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ. مِنْ شَرِّ مَا خَلَقَ. وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ. وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ. وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      speakTr: 'Kul euzü birabbil felak. Min şerri ma halak. Ve min şerri gasikin iza vekab. Ve min şerrin neffasati fil ukad. Ve min şerri hasidin iza hased.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak Felâk Suresi okunur.'
    },
    {
      title: 'Nâs Suresi',
      surahNum: 114,
      arabic: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ اَلَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
      tr: 'Kul eûzü birabbin-nâs. Melikin-nâs. İlâhin-nâs. Min şerril-vesvâsil-hannâs. Ellezî yüvesvisü fî sudûrin-nâs. Minel-cinneti ven-nâs.',
      speakAr: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. قُلْ أَعُوذُ بِرَبِّ النَّاسِ. مَلِكِ النَّاسِ. إِلَهِ النَّاسِ. مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ. الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ. مِنَ الْجِنَّةِ وَالنَّاسِ',
      speakTr: 'Kul euzü birabbin nas. Melikin nas. İlahin nas. Min şerril vesvasil hannas. Ellezi yüvesvisü fi sudurin nas. Minel cinneti vennas.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak Nâs Suresi okunur.'
    }
  ],
  kunut: {
    title: 'Kunut Tekbiri & Duaları',
    audioUrls: ['./audio/tekbir.mp3', './audio/kunut.mp3'],
    reciter: 'Gerçek Arapça İmam Kaydı',
    arabic: 'اَللّٰهُ اَكْبَرُ • اَللّٰهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ... اَللّٰهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي...',
    tr: 'Allâhu Ekber (eller tekrar kulak/omuz hizasına kaldırılıp bağlanır). Allâhümme innâ nesteînüke ve nestağfirüke ve nestehdîk... Allâhümme iyyâke na’büdü ve leke nüsallî ve nescüdü...',
    speakAr: 'اللَّهُ أَكْبَرُ. اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْدِيكَ وَنُؤْمِنُ بِكَ وَنَتُوبُ إِلَيْكَ وَنَتَوَكَّلُ عَلَيْكَ. اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَإِلَيْكَ نَسْعَى وَنَحْفِدُ',
    speakTr: 'Allahu Ekber. Allahümme inna nesteinüke ve nestagfirüke ve nestehdik ve nüminü bike ve netübü ileyk. Allahümme iyyake nabüdü ve leke nüsalli ve nescüdü.',
    desc: 'Vitir namazının 3. rekatında zamm-ı sureden sonra eller kaldırılıp "Allahu Ekber" denir, tekrar bağlanarak Kunut duaları okunur.'
  },
  tahiyyat: {
    title: 'Ettehiyyâtü Duası',
    audioUrl: './audio/tahiyyat.mp3',
    reciter: 'Gerçek Arapça İmam Kaydı',
    arabic: 'اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ ۝ اَلسَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ ۝ اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ ۝ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    tr: 'Ettehiyyâtü lillâhi ves-salevâtü vet-tayyibât. Esselâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berekâtüh. Esselâmü aleynâ ve alâ ibâdillâhis-sâlihîn. Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve rasûlüh.',
    speakAr: 'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    speakTr: 'Ettehiyyatü lillahi ves salevatü vet tayyibat. Esselamü aleyke eyyühen nebiyyü ve rahmetullahi ve berekatüh. Esselamü aleyna ve ala ibadillahis salihin. Eşhedü en la ilahe illallah ve eşhedü enne Muhammeden abdühu ve rasulüh.',
    desc: 'Oturuşta eller dizlerin üzerine konur ve Ettehiyyâtü okunur.'
  },
  salliBarik: {
    title: 'Allâhümme Salli & Bârik',
    audioUrl: './audio/sallibarik.mp3',
    reciter: 'Gerçek Arapça İmam Kaydı',
    arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ... اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ...',
    tr: 'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm inneke hamîdün mecîd. Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm inneke hamîdün mecîd.',
    speakAr: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    speakTr: 'Allahümme salli ala Muhammedin ve ala ali Muhammed, kema salleyte ala İbrahime ve ala ali İbrahim, inneke hamidün mecid. Allahümme barik ala Muhammedin ve ala ali Muhammed, kema barekte ala İbrahime ve ala ali İbrahim, inneke hamidün mecid.',
    desc: 'Son oturuşta (ve gayr-ı müekked sünnetlerin ilk oturuşunda) Salli ve Bârik duaları okunur.'
  },
  rabbena: {
    title: 'Rabbenâ Duaları',
    audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/208.mp3',
    reciter: 'Mishary Rashid Alafasy',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ ۝ رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
    tr: 'Rabbenâ âtinâ fid-dünyâ haseneten ve fil-âhireti haseneten ve kınâ azâben-nâr. Rabbenağfir lî ve li-vâlideyye ve lil-mü’minîne yevme yekûmül-hisâb.',
    speakAr: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ. رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
    speakTr: 'Rabbena atina fid dünya haseneten ve fil ahireti haseneten ve kına azaben nar. Rabbenağfirli ve li valideyye ve lil müminine yevme yekumül hisab.',
    desc: 'Son oturuşta selamdan önce Rabbenâ duaları okunur.'
  }
};

export function buildPrayerSteps(option, gender = 'erkek', reciterId = 'maher') {
  const steps = [];
  const totalRakats = option.rakats;
  const isErkek = gender !== 'kadin';

  steps.push({
    rakat: 1,
    totalRakats,
    posture: 'tekbir',
    badge: 'Başlangıç',
    title: 'Niyet & İftitah Tekbiri',
    audioUrl: './audio/tekbir.mp3',
    reciter: 'Gerçek Arapça İmam Kaydı',
    arabic: 'اَللّٰهُ اَكْبَرُ',
    tr: `${option.niyet} — Allâhu Ekber`,
    speakAr: 'اللَّهُ أَكْبَرُ',
    speakTr: `${option.niyet}. Allahu Ekber.`,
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

    const fatihaAudio = getSurahAudioUrl(TEXTS.fatiha.surahNum, reciterId);
    steps.push({
      rakat: r,
      totalRakats,
      posture: 'kiyam',
      badge: `${r}. Rekat • Kıraat`,
      ...TEXTS.fatiha,
      audioUrl: fatihaAudio.url,
      reciter: fatihaAudio.reciterName
    });

    const needsZamm = option.type !== 'farz' || r <= 2;
    if (needsZamm) {
      const zamm = TEXTS.zamm[(r - 1) % TEXTS.zamm.length];
      const zammAudio = getSurahAudioUrl(zamm.surahNum, reciterId);
      steps.push({
        rakat: r,
        totalRakats,
        posture: 'kiyam',
        badge: `${r}. Rekat • Zamm-ı Sure`,
        ...zamm,
        audioUrl: zammAudio.url,
        reciter: zammAudio.reciterName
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
      audioUrls: ['./audio/tekbir.mp3', './audio/ruku.mp3'],
      reciter: 'Gerçek Arapça İmam Kaydı',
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
      audioUrls: ['./audio/semiallahu.mp3', './audio/rabbena_hamd.mp3'],
      reciter: 'Gerçek Arapça İmam Kaydı',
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
      audioUrls: ['./audio/tekbir.mp3', './audio/secde.mp3'],
      reciter: 'Gerçek Arapça İmam Kaydı',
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
      audioUrls: ['./audio/tekbir.mp3', './audio/celse.mp3'],
      reciter: 'Gerçek Arapça İmam Kaydı',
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
      audioUrls: ['./audio/tekbir.mp3', './audio/secde.mp3'],
      reciter: 'Gerçek Arapça İmam Kaydı',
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
        audioUrl: './audio/tekbir.mp3',
        reciter: 'Gerçek Arapça İmam Kaydı',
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
        audioUrl: './audio/tekbir.mp3',
        reciter: 'Gerçek Arapça İmam Kaydı',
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

export function renderPostureSVG(posture, gender = 'erkek') {
  const fileKey = posture === 'kavme' ? 'kiyam' : (POSTURE_IMG_MAP[posture] ? posture : 'kiyam');
  const src =
    gender === 'kadin'
      ? `./images/postures/kadin/${fileKey}.png`
      : `./images/postures/${fileKey}.png`;
  return `<img src="${src}" alt="Namaz duruşu (${gender === 'kadin' ? 'Kadın' : 'Erkek'})" class="guide-posture-img" />`;
}

/**
 * Gerçek İmam Kıraati (MP3) + Doğal Neural/İnsani Ses Motoru (Doğal nefes aralıklarıyla)
 */
class HocaVoiceEngine {
  constructor() {
    this.timer = null;
    this.audio = null;
    this.voices = [];
    this.stopped = true;
    this._loadVoices();
  }

  _loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const refresh = () => {
      const list = window.speechSynthesis.getVoices();
      if (list && list.length > 0) this.voices = list;
    };
    refresh();
    window.speechSynthesis.onvoiceschanged = refresh;
  }

  getSelectableVoices() {
    this._loadVoices();
    return this.voices
      .filter((v) => v.lang && (v.lang.toLowerCase().startsWith('ar') || v.lang.toLowerCase().startsWith('tr')))
      .sort((a, b) => this._scoreVoice(b) - this._scoreVoice(a));
  }

  _scoreVoice(v) {
    const n = (v.name || '').toLowerCase();
    let score = 0;
    if (n.includes('natural') || n.includes('neural') || n.includes('online')) score += 100;
    if (n.includes('google')) score += 85;
    if (n.includes('enhanced') || n.includes('premium') || n.includes('siri')) score += 75;
    if (n.includes('hamed') || n.includes('maged') || n.includes('tarik') || n.includes('ahmet') || n.includes('shakir')) score += 30;
    if (v.lang && v.lang.toLowerCase().startsWith('ar')) score += 15;
    return score;
  }

  _pickBestVoice(preferArabic, selectedVoiceURI = 'auto') {
    this._loadVoices();
    if (selectedVoiceURI && selectedVoiceURI !== 'auto') {
      const exact = this.voices.find((v) => v.voiceURI === selectedVoiceURI);
      if (exact) return exact;
    }
    const arList = this.voices
      .filter((v) => v.lang && v.lang.toLowerCase().startsWith('ar'))
      .sort((a, b) => this._scoreVoice(b) - this._scoreVoice(a));
    const trList = this.voices
      .filter((v) => v.lang && v.lang.toLowerCase().startsWith('tr'))
      .sort((a, b) => this._scoreVoice(b) - this._scoreVoice(a));

    if (preferArabic && arList.length > 0) return arList[0];
    if (trList.length > 0) return trList[0];
    return arList[0] || null;
  }

  stop() {
    this.stopped = true;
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

  speakStep(step, { muted = false, rate = 0.92, voiceURI = 'auto', onEnd }) {
    this.stop();
    this.stopped = false;
    const textFallback = step.speakTr || step.tr || '';

    if (muted) {
      const approxMs = Math.max(3000, Math.min(12000, Math.round((textFallback.length * 65) / rate)));
      this.timer = setTimeout(() => {
        if (!this.stopped && typeof onEnd === 'function') onEnd();
      }, approxMs);
      return;
    }

    // 1) Gerçek Arapça İmam Ses Kayıtları (Tekil veya sıralı MP3 listesi)
    const playlist = Array.isArray(step.audioUrls)
      ? step.audioUrls
      : step.audioUrl
        ? [step.audioUrl]
        : [];

    if (playlist.length > 0) {
      let idx = 0;
      const playNextAudio = () => {
        if (this.stopped) return;
        if (idx >= playlist.length) {
          this.timer = setTimeout(() => {
            if (!this.stopped && typeof onEnd === 'function') onEnd();
          }, 350);
          return;
        }
        const url = playlist[idx++];
        const audio = new Audio(url);
        audio.playbackRate = Math.max(0.85, Math.min(1.35, rate));
        this.audio = audio;

        let finished = false;
        const nextOrDone = () => {
          if (finished || this.stopped) return;
          finished = true;
          this.audio = null;
          this.timer = setTimeout(playNextAudio, 180);
        };

        const onErr = () => {
          if (finished || this.stopped) return;
          finished = true;
          this.audio = null;
          this._speakNaturalPhrases(step, { rate, voiceURI, onEnd });
        };

        audio.addEventListener('ended', nextOrDone, { once: true });
        audio.addEventListener('error', onErr, { once: true });
        audio.play().catch(onErr);
      };

      playNextAudio();
      return;
    }

    // 2) Dualar & Tekbirler için doğal nefes aralıklı insani ses motoru
    this._speakNaturalPhrases(step, { rate, voiceURI, onEnd });
  }

  _speakNaturalPhrases(step, { rate = 0.92, voiceURI = 'auto', onEnd }) {
    if (!('speechSynthesis' in window)) {
      this.timer = setTimeout(() => {
        if (!this.stopped && typeof onEnd === 'function') onEnd();
      }, 4000);
      return;
    }

    const preferArabic = !step.preferTurkish && Boolean(step.speakAr);
    const chosenVoice = this._pickBestVoice(preferArabic, voiceURI);
    const isArabicVoice = chosenVoice && chosenVoice.lang && chosenVoice.lang.toLowerCase().startsWith('ar');
    const fullText = isArabicVoice && step.speakAr ? step.speakAr : (step.speakTr || step.tr || '');

    // Cümle/durak bazında parçalara ayırarak doğal nefes araları ver
    const phrases = fullText
      .split(/[.،,•]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (phrases.length === 0) {
      if (!this.stopped && typeof onEnd === 'function') onEnd();
      return;
    }

    let idx = 0;
    const speakNext = () => {
      if (this.stopped) return;
      if (idx >= phrases.length) {
        this.timer = setTimeout(() => {
          if (!this.stopped && typeof onEnd === 'function') onEnd();
        }, 550);
        return;
      }

      const phrase = phrases[idx++];
      try {
        const utter = new SpeechSynthesisUtterance(phrase);
        utter.lang = chosenVoice?.lang || (isArabicVoice ? 'ar-SA' : 'tr-TR');
        if (chosenVoice) utter.voice = chosenVoice;
        // Doğal insan tınısı için pitch 0.98 (robotik bozulma yapmaz)
        utter.pitch = 0.98;
        utter.rate = Math.max(0.76, Math.min(1.12, isArabicVoice ? rate * 0.92 : rate * 0.95));

        let doneCalled = false;
        const onPhraseDone = () => {
          if (doneCalled || this.stopped) return;
          doneCalled = true;
          if (this.timer) clearTimeout(this.timer);
          this.timer = setTimeout(speakNext, 420);
        };

        utter.onend = onPhraseDone;
        utter.onerror = onPhraseDone;
        this.timer = setTimeout(onPhraseDone, Math.max(3000, Math.round((phrase.length * 110) / rate)));
        window.speechSynthesis.speak(utter);
      } catch {
        this.timer = setTimeout(speakNext, 1200);
      }
    };

    speakNext();
  }
}

export const hocaVoice = new HocaVoiceEngine();
