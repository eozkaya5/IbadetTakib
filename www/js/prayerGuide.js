// Hoca Eşliğinde 5 Vakit + Vitir Namaz Kıldırma Motoru (Hanefi / Diyanet Standartları)
// Çevrimdışı Web Speech API (tr-TR) sesli okuma + adım adım görsel duruş rehberi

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

const TEXTS = {
  subhaneke: {
    title: 'Sübhaneke Duası',
    arabic: 'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَا إِلٰهَ غَيْرُكَ',
    tr: 'Sübhânekellâhümme ve bi hamdik ve tebârekesmük ve teâlâ ceddük ve lâ ilâhe ğayrük.',
    speak: 'Sübhanekellahümme ve bi hamdik, ve tebarekesmük, ve teala ceddük, ve la ilahe gayrük.',
    desc: 'Eller bağlanır, gözler secde yerine bakar ve Sübhaneke okunur.'
  },
  fatiha: {
    title: 'Fâtiha Suresi',
    arabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ ۝ اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ ۝ اَلرَّحْمٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    tr: 'Eûzü billâhi mineş-şeytânirracîm. Bismillâhirrahmânirrahîm. Elhamdü lillâhi rabbil-âlemîn. Errahmânirrahîm. Mâliki yevmiddîn. İyyâke na’büdü ve iyyâke nestaîn. İhdinas-sırâtal müstakîm. Sırâtallezîne en’amte aleyhim ğayril-mağdûbi aleyhim ve led-dâllîn. (Âmîn)',
    speak: 'Bismillahirrahmanirrahim. Elhamdülillahi rabbil alemin. Errahmanirrahim. Maliki yevmiddin. İyyake nabüdü ve iyyake nestain. İhdinas sıratal müstakim. Sıratellezine enamte aleyhim, gayril mağdubi aleyhim veleddallin. Amin.',
    desc: 'Fâtiha Suresi okunur ve sessizce "Âmîn" denir.'
  },
  zamm: [
    {
      title: 'Kevser Suresi',
      arabic: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ ۝ فَصَلِّ لِرَبِّكَ وَانْحَرْ ۝ إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
      tr: 'İnnâ a’taynâkel-kevser. Fesalli lirabbike venhar. İnne şânieke hüvel-ebter.',
      speak: 'İnna ataynakel kevser. Fesalli lirabbike venhar. İnne şanieke hüvel ebter.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak Kevser Suresi okunur.'
    },
    {
      title: 'İhlâs Suresi',
      arabic: 'قُلْ هُوَ اللّٰهُ أَحَدٌ ۝ اَللّٰهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
      tr: 'Kul hüvallâhü ehad. Allâhüs-samed. Lem yelid ve lem yûled. Ve lem yekün lehû küfüven ehad.',
      speak: 'Kul hüvallahü ehad. Allahüs samed. Lem yelid ve lem yuled. Ve lem yekün lehu küfüven ehad.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak İhlâs Suresi okunur.'
    },
    {
      title: 'Felâk Suresi',
      arabic: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      tr: 'Kul eûzü birabbil-felak. Min şerri mâ halak. Ve min şerri ğâsikın izâ vekab. Ve min şerrin-neffâsâti fil-ukad. Ve min şerri hâsidin izâ hased.',
      speak: 'Kul euzü birabbil felak. Min şerri ma halak. Ve min şerri gasikin iza vekab. Ve min şerrin neffasati fil ukad. Ve min şerri hasidin iza hased.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak Felâk Suresi okunur.'
    },
    {
      title: 'Nâs Suresi',
      arabic: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ اَلَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
      tr: 'Kul eûzü birabbin-nâs. Melikin-nâs. İlâhin-nâs. Min şerril-vesvâsil-hannâs. Ellezî yüvesvisü fî sudûrin-nâs. Minel-cinneti ven-nâs.',
      speak: 'Kul euzü birabbin nas. Melikin nas. İlahin nas. Min şerril vesvasil hannas. Ellezi yüvesvisü fi sudurin nas. Minel cinneti vennas.',
      desc: 'Fâtiha’nın ardından zamm-ı sure olarak Nâs Suresi okunur.'
    }
  ],
  kunut: {
    title: 'Kunut Tekbiri & Duaları',
    arabic: 'اَللّٰهُ اَكْبَرُ • اَللّٰهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ... اَللّٰهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي...',
    tr: 'Allâhu Ekber (eller tekrar kulak/omuz hizasına kaldırılıp bağlanır). Allâhümme innâ nesteînüke ve nestağfirüke ve nestehdîk... Allâhümme iyyâke na’büdü ve leke nüsallî ve nescüdü...',
    speak: 'Allahu Ekber. Allahümme inna nesteinüke ve nestagfirüke ve nestehdik ve nüminü bike ve netübü ileyk ve netevekkelü aleyk. Allahümme iyyake nabüdü ve leke nüsalli ve nescüdü ve ileyke nesa ve nahfid.',
    desc: 'Vitir namazının 3. rekatında zamm-ı sureden sonra eller kaldırılıp "Allahu Ekber" denir, tekrar bağlanarak Kunut duaları okunur.'
  },
  tahiyyat: {
    title: 'Ettehiyyâtü Duası',
    arabic: 'اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ ۝ اَلسَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ ۝ اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ ۝ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    tr: 'Ettehiyyâtü lillâhi ves-salevâtü vet-tayyibât. Esselâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berekâtüh. Esselâmü aleynâ ve alâ ibâdillâhis-sâlihîn. Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve rasûlüh.',
    speak: 'Ettehiyyatü lillahi ves salevatü vet tayyibat. Esselamü aleyke eyyühen nebiyyü ve rahmetullahi ve berekatüh. Esselamü aleyna ve ala ibadillahis salihin. Eşhedü en la ilahe illallah ve eşhedü enne Muhammeden abdühu ve rasulüh.',
    desc: 'Oturuşta eller dizlerin üzerine konur ve Ettehiyyâtü okunur.'
  },
  salliBarik: {
    title: 'Allâhümme Salli & Bârik',
    arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ... اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ...',
    tr: 'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm inneke hamîdün mecîd. Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm inneke hamîdün mecîd.',
    speak: 'Allahümme salli ala Muhammedin ve ala ali Muhammed, kema salleyte ala İbrahime ve ala ali İbrahim, inneke hamidün mecid. Allahümme barik ala Muhammedin ve ala ali Muhammed, kema barekte ala İbrahime ve ala ali İbrahim, inneke hamidün mecid.',
    desc: 'Son oturuşta (ve gayr-ı müekked sünnetlerin ilk oturuşunda) Salli ve Bârik duaları okunur.'
  },
  rabbena: {
    title: 'Rabbenâ Duaları',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ ۝ رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
    tr: 'Rabbenâ âtinâ fid-dünyâ haseneten ve fil-âhireti haseneten ve kınâ azâben-nâr. Rabbenağfir lî ve li-vâlideyye ve lil-mü’minîne yevme yekûmül-hisâb.',
    speak: 'Rabbena atina fid dünya haseneten ve fil ahireti haseneten ve kına azaben nar. Rabbenağfirli ve li valideyye ve lil müminine yevme yekumül hisab.',
    desc: 'Son oturuşta selamdan önce Rabbenâ duaları okunur.'
  }
};

/**
 * Seçilen vakit ve sünnet/farz opsiyonuna göre adım adım tam namaz akışını üretir.
 */
export function buildPrayerSteps(option, gender = 'erkek') {
  const steps = [];
  const totalRakats = option.rakats;
  const isErkek = gender !== 'kadin';

  // 1. Niyet & İftitah Tekbiri
  steps.push({
    rakat: 1,
    totalRakats,
    posture: 'tekbir',
    badge: 'Başlangıç',
    title: 'Niyet & İftitah Tekbiri',
    arabic: 'اَللّٰهُ اَكْبَرُ',
    tr: `${option.niyet} — Allâhu Ekber`,
    speak: `${option.niyet}. Allahu Ekber.`,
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

    // Fâtiha
    steps.push({
      rakat: r,
      totalRakats,
      posture: 'kiyam',
      badge: `${r}. Rekat • Kıraat`,
      ...TEXTS.fatiha
    });

    // Zamm-ı Sure: Farzların sadece 1 ve 2. rekatında; sünnet ve vitrin tüm rekatlarında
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

    // Vitir 3. rekat Kunut
    if (option.type === 'vitir' && r === 3) {
      steps.push({
        rakat: r,
        totalRakats,
        posture: 'tekbir',
        badge: `${r}. Rekat • Kunut`,
        ...TEXTS.kunut
      });
    }

    // Rükû
    steps.push({
      rakat: r,
      totalRakats,
      posture: 'ruku',
      badge: `${r}. Rekat • Rükû`,
      title: 'Rükû (3 Defa)',
      arabic: 'اَللّٰهُ اَكْبَرُ • سُبْحَانَ رَبِّيَ الْعَظِيمِ (×3)',
      tr: 'Allâhu Ekber denilerek rükûya eğilinir. 3 defa: Sübhâne Rabbiye’l-Azîm.',
      speak: 'Allahu Ekber. Sübhane Rabbiyel Azim. Sübhane Rabbiyel Azim. Sübhane Rabbiyel Azim.',
      desc: isErkek
        ? 'Eller diz kapaklarını kavrar, sırt ve baş düz tutulur; 3 defa okunur.'
        : 'Eller diz kapaklarına konur, sırt hafif eğik tutulur; 3 defa okunur.'
    });

    // Kavme (Doğrulma)
    steps.push({
      rakat: r,
      totalRakats,
      posture: 'kavme',
      badge: `${r}. Rekat • Doğrulma`,
      title: 'Rükûdan Doğrulma (Kavme)',
      arabic: 'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا لَكَ الْحَمْدُ',
      tr: 'Semiallâhü limen hamideh. Rabbenâ lekel-hamd.',
      speak: 'Semiallahü limen hamideh. Rabbena lekel hamd.',
      desc: 'Rükûdan tam olarak doğrulup kısa bir an beklenir.'
    });

    // 1. Secde
    steps.push({
      rakat: r,
      totalRakats,
      posture: 'secde',
      badge: `${r}. Rekat • 1. Secde`,
      title: '1. Secde (3 Defa)',
      arabic: 'اَللّٰهُ اَكْبَرُ • سُبْحَانَ رَبِّيَ الْأَعْلٰى (×3)',
      tr: 'Allâhu Ekber denilerek secdeye varılır. 3 defa: Sübhâne Rabbiye’l-A’lâ.',
      speak: 'Allahu Ekber. Sübhane Rabbiyel Ala. Sübhane Rabbiyel Ala. Sübhane Rabbiyel Ala.',
      desc: 'Alın, burun, eller, dizler ve ayak parmakları yere değecek şekilde secde edilir.'
    });

    // İki Secde Arası Oturuş (Celse)
    steps.push({
      rakat: r,
      totalRakats,
      posture: 'kade',
      badge: `${r}. Rekat • Celse`,
      title: 'İki Secde Arası Oturuş',
      arabic: 'اَللّٰهُ اَكْبَرُ • رَبِّ اغْفِرْ لِي',
      tr: 'Allâhu Ekber denilerek doğrulup kısa bir süre oturulur (Rabbiğfir lî).',
      speak: 'Allahu Ekber.',
      desc: 'Baş secdeden kaldırılıp dizler üzerinde kısa bir an (Sübhanallah diyecek kadar) oturulur.'
    });

    // 2. Secde
    steps.push({
      rakat: r,
      totalRakats,
      posture: 'secde',
      badge: `${r}. Rekat • 2. Secde`,
      title: '2. Secde (3 Defa)',
      arabic: 'اَللّٰهُ اَكْبَرُ • سُبْحَانَ رَبِّيَ الْأَعْلٰى (×3)',
      tr: 'Allâhu Ekber denilerek 2. secdeye varılır. 3 defa: Sübhâne Rabbiye’l-A’lâ.',
      speak: 'Allahu Ekber. Sübhane Rabbiyel Ala. Sübhane Rabbiyel Ala. Sübhane Rabbiyel Ala.',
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
        speak: 'Allahu Ekber.',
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
        speak: 'Esselamü aleyküm ve rahmetullah. Esselamü aleyküm ve rahmetullah. Allah kabul etsin.',
        desc: 'Sağa ve sola selam verilerek namaz tamamlanır. Allah kabul etsin!'
      });
    } else {
      // 1. veya 3. rekat bitimi -> sonraki rekata kalkış
      steps.push({
        rakat: r + 1,
        totalRakats,
        posture: 'kiyam',
        badge: `${r + 1}. Rekata Kalkış`,
        title: `${r + 1}. Rekata Kalkış`,
        arabic: 'اَللّٰهُ اَكْبَرُ',
        tr: `Allâhu Ekber denilerek ${r + 1}. rekat için ayağa kalkılır.`,
        speak: 'Allahu Ekber.',
        desc: 'Eller bağlanır ve yeni rekata devam edilir.'
      });
    }
  }

  return steps;
}

/**
 * Her namaz duruşu için sade, estetik SVG illüstrasyonu döndürür.
 */
export function renderPostureSVG(posture) {
  const stroke = '#F0C35E';
  const fill = 'rgba(240, 195, 94, 0.22)';
  switch (posture) {
    case 'tekbir':
      return `<svg viewBox="0 0 120 120" width="96" height="96" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="24" r="10" fill="${fill}"/>
        <path d="M60 36 v36"/>
        <path d="M60 44 L42 36 L42 26"/>
        <path d="M60 44 L78 36 L78 26"/>
        <path d="M60 72 L52 104 M60 72 L68 104"/>
        <line x1="30" y1="108" x2="90" y2="108" stroke-opacity="0.4"/>
      </svg>`;
    case 'kiyam':
      return `<svg viewBox="0 0 120 120" width="96" height="96" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="24" r="10" fill="${fill}"/>
        <path d="M60 36 v36"/>
        <path d="M60 44 L46 56 L62 58"/>
        <path d="M60 44 L72 56 L58 58"/>
        <path d="M60 72 L53 104 M60 72 L67 104"/>
        <line x1="30" y1="108" x2="90" y2="108" stroke-opacity="0.4"/>
      </svg>`;
    case 'ruku':
      return `<svg viewBox="0 0 120 120" width="96" height="96" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="34" cy="48" r="9.5" fill="${fill}"/>
        <path d="M44 50 L80 50 L80 102"/>
        <path d="M56 50 L76 76"/>
        <line x1="22" y1="106" x2="98" y2="106" stroke-opacity="0.4"/>
      </svg>`;
    case 'kavme':
      return `<svg viewBox="0 0 120 120" width="96" height="96" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="24" r="10" fill="${fill}"/>
        <path d="M60 36 v36"/>
        <path d="M60 44 L48 68 M60 44 L72 68"/>
        <path d="M60 72 L53 104 M60 72 L67 104"/>
        <line x1="30" y1="108" x2="90" y2="108" stroke-opacity="0.4"/>
      </svg>`;
    case 'secde':
      return `<svg viewBox="0 0 120 120" width="96" height="96" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="30" cy="92" r="8.5" fill="${fill}"/>
        <path d="M38 88 C52 62, 74 62, 82 82 L68 98 L94 98"/>
        <path d="M44 82 L34 100"/>
        <line x1="18" y1="104" x2="104" y2="104" stroke-opacity="0.4"/>
      </svg>`;
    case 'selam':
      return `<svg viewBox="0 0 120 120" width="96" height="96" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="42" r="10" fill="${fill}"/>
        <path d="M60 54 L60 84 L42 98 L78 98"/>
        <path d="M60 62 L46 78 M60 62 L74 78"/>
        <path d="M34 42 L24 42 M24 42 L29 37 M24 42 L29 47" stroke="#34D399"/>
        <path d="M86 42 L96 42 M96 42 L91 37 M96 42 L91 47" stroke="#34D399"/>
        <line x1="22" y1="104" x2="98" y2="104" stroke-opacity="0.4"/>
      </svg>`;
    default: // kade
      return `<svg viewBox="0 0 120 120" width="96" height="96" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="64" cy="42" r="10" fill="${fill}"/>
        <path d="M64 54 L64 84 L40 96 L84 96"/>
        <path d="M64 62 L46 78"/>
        <line x1="22" y1="104" x2="98" y2="104" stroke-opacity="0.4"/>
      </svg>`;
  }
}

/**
 * Çevrimdışı Türkçe Sesli Hoca Okuyucu (Web Speech API)
 */
class HocaVoiceEngine {
  constructor() {
    this.timer = null;
  }

  stop() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // sessiz geç
    }
  }

  speak(text, { muted = false, rate = 0.9, onEnd }) {
    this.stop();

    if (muted || !('speechSynthesis' in window)) {
      const approxMs = Math.max(2800, Math.min(12000, Math.round((text.length * 65) / rate)));
      this.timer = setTimeout(() => {
        if (typeof onEnd === 'function') onEnd();
      }, approxMs);
      return;
    }

    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'tr-TR';
      utter.rate = rate;
      utter.pitch = 0.95;

      const voices = window.speechSynthesis.getVoices();
      const trVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('tr'));
      if (trVoice) utter.voice = trVoice;

      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        if (this.timer) clearTimeout(this.timer);
        if (typeof onEnd === 'function') onEnd();
      };

      utter.onend = done;
      utter.onerror = done;

      // Emniyet zamanlayıcısı (bazı mobil tarayıcılarda onend tetiklenmezse)
      const fallbackMs = Math.max(4500, Math.round((text.length * 105) / rate));
      this.timer = setTimeout(done, fallbackMs);

      window.speechSynthesis.speak(utter);
    } catch {
      this.timer = setTimeout(() => {
        if (typeof onEnd === 'function') onEnd();
      }, 4000);
    }
  }
}

export const hocaVoice = new HocaVoiceEngine();
