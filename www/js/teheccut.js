// Teheccüt (Seher & Gece İbadeti) Asistanı: Ayet/Hadisler, Teşvik Bildirimleri, Başucu Sesi ve Takvim (.ics)

import { getTahajjudInfo } from './prayerTimes.js';
import { getHijriDate } from './islamic.js';
import { formatDurationTR } from './reminders.js';

export const TEHECCUT_INSPIRATIONS = [
  {
    text: 'Gecenin bir kısmında da sana mahsus nafile olmak üzere uyanık olup Kur’an ile teheccüt namazı kıl; umulur ki Rabbin seni Makâm-ı Mahmûd’a ulaştırır.',
    source: 'İsrâ Suresi, 79',
    reflection: 'Bu gece seccadeye adım atarak Rabbimizin övdüğü kullar arasına katıldın; kalbine sükûnet ve gününe bereket dolsun.'
  },
  {
    text: 'Rabbimiz her gecenin son üçte birinde rahmetiyle tecelli eder ve: “Bana dua eden yok mu kabul edeyim, isteyen yok mu vereyim, bağışlanma dileyen yok mu bağışlayayım?” buyurur.',
    source: 'Buhârî, Teheccüd 14; Müslim',
    reflection: 'Şu an icabet kapısının en açık olduğu vakitlerden biri; ettiğin her dua geri çevrilmeyecektir, gönlün ferah olsun.'
  },
  {
    text: 'Onların yanları yataklarından uzaklaşır; korku ve ümit içinde Rablerine dua ederler ve kendilerine verdiğimiz rızıktan infak ederler.',
    source: 'Secde Suresi, 16',
    reflection: 'Sıcak yatağını bırakıp kalktığın bu secde, dünyadaki bütün telaşlardan daha kıymetlidir.'
  },
  {
    text: 'Hiç kimse, yaptıklarına karşılık olarak onlar için saklanan göz aydınlığını (cennet nimetlerini) bilemez.',
    source: 'Secde Suresi, 17',
    reflection: 'Gece karanlığında kimse görmezken kıldığın bu namazın karşılığı Rabbimizin katında gizli bir müjde olarak saklanır.'
  },
  {
    text: 'Gece namazına (teheccüde) devam edin; zira o sizden önceki salihlerin yoludur, Rabbinize yakınlıktır ve günahlara kefarettir.',
    source: 'Tirmizî, Deavât 101',
    reflection: 'Az da olsa devamlı kılınan her seher namazı kalbini arındırır ve seni Allah’a bir adım daha yaklaştırır.'
  },
  {
    text: 'Onlar geceleri pek az uyurlar, seher vakitlerinde de Rablerinden bağışlanma dilerlerdi.',
    source: 'Zâriyât Suresi, 17-18',
    reflection: 'Seherde dökülen bir “Estağfirullah”, bütün yükleri hafifletmeye yeter; gönlünü huzura bırak.'
  },
  {
    text: 'Farz namazlardan sonra en faziletli namaz, gece yarısından sonra kılınan teheccüt namazıdır.',
    source: 'Müslim, Sıyâm 202',
    reflection: 'Nafilelerin zirvesinde durdun; bu iki rekât bütün gününün kalkanı ve nuru olsun.'
  },
  {
    text: 'Mü’minin şerefi gece namazındadır; izzeti ise insanlara muhtaç olmamaktadır.',
    source: 'Hâkim, Müstedrek; Taberânî',
    reflection: 'Seher vakti ayağa kalkabilen kalp, gündüz hiçbir darlık karşısında yalnız kalmaz.'
  },
  {
    text: 'Rahmân’ın has kulları, Rablerine secde ederek ve kıyama durarak gecelerler.',
    source: 'Furkân Suresi, 64',
    reflection: 'Kur’an’da “Rahmân’ın kulları” diye övülen bu güzel zümreye selam olsun — Rabbim daim eylesin.'
  },
  {
    text: 'Ey örtüsüne bürünen! Gecenin birazı hariç kalk namaz kıl; şüphesiz gece kalkışı kalbe daha iyi işler ve sözün en sağlam olduğu vakittir.',
    source: 'Müzzemmil Suresi, 1-6',
    reflection: 'Gecenin sessizliğinde Kur’an okumak ve secde etmek ruha en derin şifayı verir.'
  },
  {
    text: 'Kim gece uyanır da ailesini de uyandırır ve iki rekât namaz kılarlarsa, Allah’ı çok zikreden erkek ve kadınlardan yazılırlar.',
    source: 'Ebû Dâvûd, Tatavvu 18; İbn Mâce',
    reflection: 'Uykudan fedakârlık edip kıldığın bu iki rekât bile Allah katında çok zikredenlerin defterine yazılmana vesiledir.'
  },
  {
    text: 'Allah katında amellerin en sevimlisi, az da olsa devamlı olanıdır.',
    source: 'Buhârî, Rikâk 18; Müslim',
    reflection: 'Kendini hiç zorlama; 2 rekâtlık bu güzel istikrar zamanla kalbinin en tatlı alışkanlığına dönüşecek.'
  }
];

export const TEHECCUT_SERIES_TARGETS = [
  { days: 3, label: '3 Gece', badge: '🌱 İlk Kıvılcım (3 Gece)', next: 7 },
  { days: 7, label: '7 Gece', badge: '🌟 Seher Muhafızı (7 Gece)', next: 14 },
  { days: 14, label: '14 Gece', badge: '🌙 Nur Halkası (14 Gece)', next: 21 },
  { days: 21, label: '21 Gece', badge: '✨ Kalp Dirilişi (21 Gece)', next: 40 },
  { days: 40, label: '40 Gece', badge: '👑 Erbaîn-i Seher Mührü (40 Gece)', next: 40 }
];

export function getNextTeheccutBlessing(seed = 0) {
  return TEHECCUT_INSPIRATIONS[Math.abs(Number(seed) || 0) % TEHECCUT_INSPIRATIONS.length];
}

/**
 * Her seri tamamlandığında o haftanın verileriyle özel Haftalık Tebrik & Motivasyon mesajları üretir.
 */
export function buildWeeklySeriesMotivation(milestone, summary) {
  const weekDone = summary?.teheccutThisWeek || 0;
  const weekRakats = summary?.teheccutThisWeekRakats || milestone?.weekRakats || 0;
  const target = milestone?.targetDays || summary?.teheccutSeriesTarget || 7;
  const round = milestone?.roundNumber || 1;
  const remainInWeek = Math.max(0, 7 - weekDone);

  if (weekDone >= 7) {
    return {
      weeklyHeadline: `👑 MÜKEMMEL HAFTA! 7/7 Gece (${weekRakats} Rekât)`,
      congratsMsg:
        'Bu haftanın Pazartesi’den Pazar’a bütün gecelerini teheccütle taçlandırdın! Rabbim bu müstesna istikrarını daim eylesin.',
      motiveMsg:
        'Yeni haftada da kalbin seherle uyanmaya alıştı — bir sonraki haftada aynı bereketi sürdürerek gönül huzurunu koru ✨',
      notifTitle: '👑 Tam Haftalık Teheccüt Tebriği (7/7)!',
      notifBody: `Bu hafta ${weekRakats} rekât ile haftanın tamamını ihya ettin. Maşallah, yeni haftada da devam et 🌙`
    };
  }

  return {
    weeklyHeadline: `🎉 Haftalık Tebrik: Bu Hafta ${weekDone}/7 Gece (${weekRakats} Rekât)!`,
    congratsMsg: `${
      round > 1 ? `${round}. tur ` : ''
    }${target} gecelik serini başarıyla bitirdin! Bu hafta şimdiden ${weekDone} gece kalkıp ${weekRakats} rekâtla ruhuna nefes oldun.`,
    motiveMsg:
      remainInWeek > 0
        ? `Haftayı 7/7 ile kapatmaya sadece ${remainInWeek} gece kaldı! Yarın gece de niyetlenip haftalık tam seriye yürümeye ne dersin? ✨`
        : 'Az da olsa devamlı ibadet Allah katında en sevimli ameldir; yeni seri turuna aynı aşkla başla 🤍',
    notifTitle: `🎉 Tebrikler! ${target} Gecelik Seri Bitti`,
    notifBody: `Bu hafta ${weekDone}/7 gece (${weekRakats} rekât) kalktın! Haftalık tam seriye ${remainInWeek} gece kaldı 🌙`
  };
}

export const TEHECCUT_WAKE_MODES = [
  { id: 'last_third', label: 'Son Üçte Bir (Sünnet)', short: 'Sülüs-i Ahir' },
  { id: '30', label: "İmsak'tan 30 dk önce", short: '30 dk önce' },
  { id: '45', label: "İmsak'tan 45 dk önce", short: '45 dk önce' },
  { id: '60', label: "İmsak'tan 60 dk önce", short: '60 dk önce' },
  { id: '90', label: "İmsak'tan 90 dk önce", short: '90 dk önce' }
];

export const TEHECCUT_TONES = [
  { id: 'cennet_davet', label: '🕊️ Cennet Daveti (Sesli)' },
  { id: 'seher_ney', label: '🕌 Hicaz Ney & Seher' },
  { id: 'cennet_arp', label: '✨ Nur & Cennet Arpeji' },
  { id: 'mescid_can', label: '🔔 Mescid Seher Çanı' },
  { id: 'sabah_makam', label: '🌅 Sabah Makamı' },
  { id: 'vibrate', label: '📳 Sadece Titreşim' },
  { id: 'custom', label: '🎵 Kendi Sesim (MP3)' }
];

export const TEHECCUT_SPOKEN_WAKE_SCRIPTS = [
  {
    id: 'cennet_yolu',
    title: 'Cennetin Yolu Seherde Açılır',
    lines: [
      'Hayırlı seherler güzel kalp... Teheccüde kalk, cennetin yolu şu an sana açılıyor. Ilık bir abdest alıp iki rekât namaz kılmak, bugün kendine vereceğin en güzel hediye olacak.'
    ]
  },
  {
    id: 'rabbin_daveti',
    title: 'Rabbinden Samimi Bir Davet',
    lines: [
      'Selamün aleyküm, uyanma vakti geldi... Herkes derin uykudayken Rabbimiz, isteyen yok mu vereyim diye sesleniyor. Haydi kalkalım, seccadende kalbini huzurla doldur.'
    ]
  },
  {
    id: 'ilk_adim',
    title: 'İçten Bir Seher Seslenişi',
    lines: [
      'Gecenin en bereketli anındasın... Uykunu bölmek zor biliyorum ama teheccüde kalktığında bütün yorgunluğun huzura dönecek. İki rekât bile olsa yeter, haydi.'
    ]
  },
  {
    id: 'gizli_mujde',
    title: 'Cennet Müjdesi ve Huzur',
    lines: [
      'Güzel kardeşim, vakit geldi... Cennette saklanan göz aydınlığı gece uyanıp ellerini açanlara müjdelenmiştir. Kalk, gönlünden ne geçiyorsa Rabbine anlat.'
    ]
  }
];

export function getTeheccutSpokenScript(index = 0) {
  return TEHECCUT_SPOKEN_WAKE_SCRIPTS[Math.abs(Number(index) || 0) % TEHECCUT_SPOKEN_WAKE_SCRIPTS.length];
}

export function normalizeTeheccutTone(tone) {
  if (tone === 'ney_chime') return 'seher_ney';
  if (tone === 'soft_bell') return 'mescid_can';
  if (TEHECCUT_TONES.some((t) => t.id === tone)) return tone;
  return 'cennet_davet';
}

export const TEHECCUT_HEART_MESSAGES = [
  {
    title: 'Cennete Giden Yolun İlk Adımı',
    body: 'Cennet bahçelerinin kapıları, gecenin en sessiz vaktinde kalbini uyandıranlara aralanır. O güzel diyara varmak için bu geceki ilk adımın: gözlerini açıp iki rekâtla Rabbine yönelmek.',
    tag: '“Onlar için saklanan göz aydınlığını kimse bilemez.” • Secde 17'
  },
  {
    title: 'Herkes Uyurken Senin İçin Bir Davet Var',
    body: 'Dünya derin bir uykudayken, sıcak yorganı bırakıp abdeste kalkabilmek sıradan bir alışkanlık değil; Cennet ehline yazılan özel bir nasip ve davettir. İlk adım: uyanmak.',
    tag: '“Teheccüd, salihlerin yolu ve Rabbe yakınlıktır.” • Tirmizî'
  },
  {
    title: 'Cennet Köşkleri Seherde Kurulur',
    body: 'Gündüzün telaşı kalbi yorar ama seherde dökülen samimi bir gözyaşı ve tek bir “Allahuekber” bütün yükleri siler. Cennet özleminin en gerçek ispatı seherde ayağa kalkmaktır.',
    tag: '“Rahmân’ın has kulları gecelerini secde ve kıyamla geçirirler.” • Furkân 64'
  },
  {
    title: 'Kendini Zorlama, Sadece Kalk ve Niyet Et',
    body: 'Uzun saatler şart değil; sadece iki rekât namaz ve gönlünden geçen birkaç samimi dua... Cennete doğru atılan en güzel adım, bu gece uyanmaya karar vermendir.',
    tag: '“İsteyen yok mu vereyim, dua eden yok mu kabul edeyim?” • Buhârî'
  }
];

export const TEHECCUT_WAKE_HEART_MESSAGE = {
  title: 'Cennet Bahçesine İlk Adım: Uyanma Vakti',
  body: 'Vakit geldi güzel kalp... O özlenen Cennet bahçelerine yürümek için ilk adım şu an uyanmaktır. Ilık bir abdest al, iki rekât bile olsa seccadende Rabbinle buluş 🤍',
  tag: '“Rabbimiz her gecenin son üçte birinde rahmetiyle tecelli eder.” • Buhârî'
};

export function getTeheccutHeartMessage(offset = 0) {
  const day = new Date().getDate();
  const idx = Math.abs(day + (Number(offset) || 0)) % TEHECCUT_HEART_MESSAGES.length;
  return TEHECCUT_HEART_MESSAGES[idx];
}

const NOTIF_TEMPLATES = {
  sleep_prep: {
    titles: [
      '🌙 Bu Gece Rabbinle Baş Başa Kal',
      '🌌 Seher Buluşmasına Niyet Vakti'
    ],
    bodies: [
      'Hedef uyanış: {uyanis}. Abdestli ve besmeleyle erken uyursan Rabbimiz seherde kalbini uyandıracaktır ✨',
      'Yarın seher vaktine ({uyanis}) kalkmaya niyet et. Unutma, zor gelen gecelerde 2 rekât bile büyük bir kazançtır 🤍',
      'Gecenin son üçte biri dua ve icabet kapısıdır. Şimdiden {uyanis} için niyetlenip dinlenmeye çekilebilirsin 🌙'
    ]
  },
  wake_call: {
    titles: [
      '✨ Seher Vakti Geldi ({uyanis})',
      '🌌 Rabbinin Huzuruna Davet Var'
    ],
    bodies: [
      'Herkes uyurken secdeye durmanın tadı bambaşkadır. İmsak’a {imsakKalan} var; 2 rekât ile geceyi ihya et 🤍',
      'Gecenin en bereketli anındasın! “İsteyen yok mu vereyim?” buyrulan bu vakitte ılık bir abdestle seccadene kavuş ✨',
      'Uyanabildiğin için elhamdülillah! İmsak ({imsakSaat}) öncesi {imsakKalan} içinde birkaç rekâtla kalbini ferahlat 🌙'
    ]
  },
  last_chance: {
    titles: [
      '⏳ İmsak’a {imsakKalan} Kaldı — Seher Fırsatı',
      '🌅 Vakit Çıkmadan 2 Rekât'
    ],
    bodies: [
      'Henüz kalkamadıysan üzülme; imsak ({imsakSaat}) girmeden 2 rekât Teheccüt ve gönülden tek bir dua için bile vakit var ✨',
      'Seher kapısı kapanmak üzere! 5 dakikada abdest alıp 2 rekâtla bu geceyi kazanca çevirebilirsin 🤍'
    ]
  },
  inspire: {
    titles: [
      '🤍 Teheccüt Motivasyonu',
      '🌟 Seher Yolculuğun Devam Ediyor'
    ],
    bodies: [
      '{seriMetin} Bu hafta hedefin {hafta}/{hedef} gece — bu gece sadece 2 rekât için niyetlenmeye ne dersin? 🌌',
      'Gündüzün tüm telaşı seherdeki iki rekâtla hafifler. Hedef uyanış saatin ({uyanis}) için şimdiden hazırlık yap ✨',
      'Salihlerin yolu gece ibadetidir. Kendini yormadan sadece 2 rekâtla başla; devamını Rabbimiz kolaylaştırır 🌙'
    ]
  }
};

export function getTahajjudInspiration(index = 0) {
  const day = new Date().getDate();
  return TEHECCUT_INSPIRATIONS[(day + Math.max(0, index)) % TEHECCUT_INSPIRATIONS.length];
}

export function buildTeheccutNotification(kind = 'inspire', settings = {}, summary = {}, seed = 0) {
  const info = getTahajjudInfo(
    new Date(),
    settings.city,
    settings.district,
    settings.customCoords,
    settings.teheccutWakeMode || 'last_third'
  );
  const pack = NOTIF_TEMPLATES[kind] || NOTIF_TEMPLATES.inspire;
  const idx = (new Date().getDate() + seed) % pack.bodies.length;
  const tIdx = (new Date().getDate() + seed) % pack.titles.length;

  const seriMetin =
    (summary?.teheccutStreak || 0) > 0
      ? `${summary.teheccutStreak} gecelik güzel bir serin var!`
      : 'Bu gece ilk adımını atabilirsin!';

  const replaceVars = (str) =>
    str
      .replaceAll('{uyanis}', info.targetWakeStr)
      .replaceAll('{imsakSaat}', info.nightEndStr)
      .replaceAll('{imsakKalan}', formatDurationTR(info.minutesToImsak))
      .replaceAll('{hafta}', String(summary?.teheccutThisWeek ?? 0))
      .replaceAll('{hedef}', String(summary?.teheccutWeeklyGoal ?? 2))
      .replaceAll('{seriMetin}', seriMetin);

  return {
    title: replaceVars(pack.titles[tIdx]),
    body: replaceVars(pack.bodies[idx]),
    info
  };
}

/**
 * Telefon takvimine (.ics) native alarmlı Teheccüt hatırlatıcısı indirir (uygulama kapalıyken bile çalar).
 */
export function downloadTeheccutICS(settings = {}) {
  const info = getTahajjudInfo(
    new Date(),
    settings.city,
    settings.district,
    settings.customCoords,
    settings.teheccutWakeMode || 'last_third'
  );
  const start = info.targetWakeDate;
  const end = new Date(start.getTime() + 20 * 60000);

  const fmtICS = (d) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(
      d.getHours()
    ).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;

  const dtStamp = fmtICS(new Date());
  const uid = `teheccut-${start.getTime()}@ibadettakip.app`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ibadet Takip//Teheccut Alarm//TR',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${fmtICS(start)}`,
    `DTEND:${fmtICS(end)}`,
    `SUMMARY:Teheccüt Namazı (Seher Vakti • İmsak ${info.nightEndStr})`,
    `DESCRIPTION:${info.locationLabel} için Sülüs-i Ahir / Teheccüt uyanış vakti. 2 rekât bile olsa kalbini huzurla buluştur.`,
    'BEGIN:VALARM',
    'TRIGGER:-PT5M',
    'ACTION:DISPLAY',
    'DESCRIPTION:5 dakika sonra Teheccüt vaktin geliyor — niyet ve abdest zamanı.',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:AUDIO',
    'DESCRIPTION:Teheccüt vakti geldi!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `teheccut-alarm-${fmtICS(start).slice(0, 8)}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return info;
}

// Özel alarm sesi ve kaydedilmiş samimi sesli davet için IndexedDB yardımcıları
const AUDIO_DB_NAME = 'ibadet_takip_media_v1';
const AUDIO_STORE_NAME = 'teheccut_audio';
const CUSTOM_AUDIO_KEY = 'custom_alarm';
const CUSTOM_AUDIO_META_KEY = 'ibadet_takip_custom_alarm_meta_v1';
const CUSTOM_SPOKEN_KEY = 'custom_spoken_wake';
const CUSTOM_SPOKEN_META_KEY = 'ibadet_takip_custom_spoken_meta_v1';

function openAudioDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB desteklenmiyor.'));
      return;
    }
    const req = indexedDB.open(AUDIO_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
        db.createObjectStore(AUDIO_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Veritabanı açılamadı.'));
  });
}

export async function saveCustomTeheccutAudio(file) {
  if (!file) throw new Error('Ses dosyası seçilmedi.');
  const db = await openAudioDB();
  const record = {
    name: file.name || 'ozel-alarm.mp3',
    type: file.type || 'audio/mpeg',
    size: file.size || 0,
    blob: file,
    updatedAt: new Date().toISOString()
  };
  await new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
    tx.objectStore(AUDIO_STORE_NAME).put(record, CUSTOM_AUDIO_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Ses dosyası kaydedilemedi.'));
  });
  db.close();
  const meta = { name: record.name, size: record.size, updatedAt: record.updatedAt };
  localStorage.setItem(CUSTOM_AUDIO_META_KEY, JSON.stringify(meta));
  return meta;
}

export function getCustomTeheccutAudioMeta() {
  try {
    const raw = localStorage.getItem(CUSTOM_AUDIO_META_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function clearCustomTeheccutAudio() {
  localStorage.removeItem(CUSTOM_AUDIO_META_KEY);
  try {
    const db = await openAudioDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).delete(CUSTOM_AUDIO_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // sessiz geç
  }
}

async function loadCustomTeheccutAudioBlob() {
  try {
    const db = await openAudioDB();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const req = tx.objectStore(AUDIO_STORE_NAME).get(CUSTOM_AUDIO_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return record?.blob || null;
  } catch {
    return null;
  }
}

export async function saveCustomSpokenWakeAudio(blob, durationSec = 0) {
  if (!blob) throw new Error('Ses kaydı boş.');
  const db = await openAudioDB();
  const record = {
    name: 'Samimi Ses Kaydım',
    type: blob.type || 'audio/webm',
    size: blob.size || 0,
    durationSec: Math.max(1, Math.round(durationSec || 0)),
    blob,
    updatedAt: new Date().toISOString()
  };
  await new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
    tx.objectStore(AUDIO_STORE_NAME).put(record, CUSTOM_SPOKEN_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Ses kaydı saklanamadı.'));
  });
  db.close();
  const meta = {
    name: record.name,
    size: record.size,
    durationSec: record.durationSec,
    updatedAt: record.updatedAt
  };
  localStorage.setItem(CUSTOM_SPOKEN_META_KEY, JSON.stringify(meta));
  return meta;
}

export function getCustomSpokenWakeMeta() {
  try {
    const raw = localStorage.getItem(CUSTOM_SPOKEN_META_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function clearCustomSpokenWakeAudio() {
  localStorage.removeItem(CUSTOM_SPOKEN_META_KEY);
  try {
    const db = await openAudioDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).delete(CUSTOM_SPOKEN_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // sessiz geç
  }
}

async function loadCustomSpokenWakeBlob() {
  try {
    const db = await openAudioDB();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const req = tx.objectStore(AUDIO_STORE_NAME).get(CUSTOM_SPOKEN_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return record?.blob || null;
  } catch {
    return null;
  }
}

// Web Audio API tabanlı etkileyici Teheccüt uyandırma sesi, özel MP3 oynatıcı & Ekran Uyanık Tutma (Wake Lock)
class TeheccutAlarmEngine {
  constructor() {
    this.ctx = null;
    this.masterOut = null;
    this.ringTimer = null;
    this.fadeTimer = null;
    this.speechDelayTimer = null;
    this.speechNextTimer = null;
    this._speechToken = 0;
    this._voices = [];
    this.isRinging = false;
    this.isPreviewing = false;
    this.wakeLock = null;
    this._customAudioEl = null;
    this._customAudioUrl = null;
    this._spokenAudioEl = null;
    this._spokenAudioUrl = null;
    this._loadVoices();
  }

  _loadVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const refresh = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length > 0) this._voices = list;
      } catch {
        // sessiz geç
      }
    };
    refresh();
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    } catch {
      // sessiz geç
    }
  }

  _scoreTurkishVoice(v) {
    const n = (v.name || '').toLowerCase();
    let s = 0;
    if (n.includes('natural') || n.includes('neural') || n.includes('online')) s += 200;
    if (n.includes('google')) s += 140;
    if (n.includes('enhanced') || n.includes('premium') || n.includes('siri') || n.includes('yelda')) s += 120;
    if (n.includes('emel') || n.includes('ahmet')) s += 45;
    if (!v.localService) s += 25;
    if (n.includes('tolga')) s -= 15;
    return s;
  }

  getSelectableTurkishVoices() {
    this._loadVoices();
    return (this._voices || [])
      .filter((v) => v.lang && v.lang.toLowerCase().startsWith('tr'))
      .map((v) => {
        const score = this._scoreTurkishVoice(v);
        const n = (v.name || '').toLowerCase();
        const isNatural = score >= 100 || n.includes('natural') || n.includes('neural') || n.includes('google') || n.includes('siri') || n.includes('enhanced');
        return {
          voice: v,
          name: v.name || 'Türkçe Ses',
          voiceURI: v.voiceURI || v.name || '',
          isNatural,
          score
        };
      })
      .sort((a, b) => b.score - a.score);
  }

  getBestTurkishVoiceInfo(voiceURI = 'auto') {
    const list = this.getSelectableTurkishVoices();
    if (list.length === 0) return { voice: null, name: '', isNatural: false, count: 0 };
    if (voiceURI && voiceURI !== 'auto') {
      const match = list.find((item) => item.voiceURI === voiceURI);
      if (match) return { ...match, count: list.length };
    }
    return { ...list[0], count: list.length };
  }

  _duckMusic(duck) {
    if (!this.ctx || !this.masterOut) return;
    try {
      const now = this.ctx.currentTime;
      this.masterOut.gain.cancelScheduledValues(now);
      this.masterOut.gain.setValueAtTime(this.masterOut.gain.value, now);
      this.masterOut.gain.linearRampToValueAtTime(duck ? 0.18 : 0.9, now + (duck ? 0.45 : 0.8));
    } catch {
      // sessiz geç
    }
  }

  _stopSpokenAudioEl() {
    if (this._spokenAudioEl) {
      try {
        this._spokenAudioEl.pause();
        this._spokenAudioEl.currentTime = 0;
      } catch {
        // sessiz geç
      }
      this._spokenAudioEl = null;
    }
    if (this._spokenAudioUrl) {
      URL.revokeObjectURL(this._spokenAudioUrl);
      this._spokenAudioUrl = null;
    }
  }

  _stopSpeech() {
    this._speechToken++;
    if (this.speechDelayTimer) {
      clearTimeout(this.speechDelayTimer);
      this.speechDelayTimer = null;
    }
    if (this.speechNextTimer) {
      clearTimeout(this.speechNextTimer);
      this.speechNextTimer = null;
    }
    this._stopSpokenAudioEl();
    this._duckMusic(false);
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // sessiz geç
    }
  }

  async _playRecordedSpokenWake({ volume = 0.94, onComplete } = {}) {
    const blob = await loadCustomSpokenWakeBlob();
    if (!blob) return false;
    this._stopSpokenAudioEl();
    try {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.volume = Math.max(0.4, Math.min(1, volume));
      this._spokenAudioUrl = url;
      this._spokenAudioEl = audio;
      this._duckMusic(true);
      audio.addEventListener('ended', () => {
        this._stopSpokenAudioEl();
        this._duckMusic(false);
        if (typeof onComplete === 'function') onComplete();
      });
      await audio.play();
      return true;
    } catch {
      this._stopSpokenAudioEl();
      this._duckMusic(false);
      return false;
    }
  }

  async _speakWakeScript(
    scriptIndex = 0,
    { volume = 0.92, onComplete, scriptList = TEHECCUT_SPOKEN_WAKE_SCRIPTS, voiceURI = 'auto', preferRecorded = true } = {}
  ) {
    this._stopSpeech();
    const token = this._speechToken;

    if (preferRecorded) {
      const playedRec = await this._playRecordedSpokenWake({ volume, onComplete });
      if (playedRec) return;
      if (token !== this._speechToken) return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    const pool = Array.isArray(scriptList) && scriptList.length > 0 ? scriptList : TEHECCUT_SPOKEN_WAKE_SCRIPTS;
    const script = pool[Math.abs(Number(scriptIndex) || 0) % pool.length];
    const picked = this.getBestTurkishVoiceInfo(voiceURI);
    const fullText = (script.lines || []).join(' ');
    if (!fullText) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    try {
      this._duckMusic(true);
      const utter = new SpeechSynthesisUtterance(fullText);
      utter.lang = picked.voice?.lang || 'tr-TR';
      if (picked.voice) utter.voice = picked.voice;
      // Doğal insan konuşma temposu ve tınısı (robotik uzatma/kalınlaştırma yapmaz)
      utter.pitch = 1.0;
      utter.rate = 0.96;
      utter.volume = Math.max(0.4, Math.min(1, volume));

      let finished = false;
      const done = () => {
        if (finished || token !== this._speechToken) return;
        finished = true;
        if (this.speechNextTimer) clearTimeout(this.speechNextTimer);
        this._duckMusic(false);
        if (typeof onComplete === 'function') onComplete();
      };
      utter.onend = done;
      utter.onerror = done;
      this.speechNextTimer = setTimeout(done, Math.max(6000, fullText.length * 95));
      window.speechSynthesis.speak(utter);
    } catch {
      this._duckMusic(false);
      if (typeof onComplete === 'function') onComplete();
    }
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        // Sıcak yankılı ana ses yolu (Low-pass + yumuşak eko)
        const dry = this.ctx.createGain();
        dry.gain.value = 0.88;

        const delay = this.ctx.createDelay(1.0);
        delay.delayTime.value = 0.34;
        const feedback = this.ctx.createGain();
        feedback.gain.value = 0.28;
        const wetFilter = this.ctx.createBiquadFilter();
        wetFilter.type = 'lowpass';
        wetFilter.frequency.value = 1800;
        const wet = this.ctx.createGain();
        wet.gain.value = 0.36;

        const bus = this.ctx.createGain();
        bus.gain.value = 1.0;

        bus.connect(dry);
        dry.connect(this.ctx.destination);

        bus.connect(delay);
        delay.connect(wetFilter);
        wetFilter.connect(feedback);
        feedback.connect(delay);
        wetFilter.connect(wet);
        wet.connect(this.ctx.destination);

        this.masterOut = bus;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _stopCustomAudio() {
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this._customAudioEl) {
      try {
        this._customAudioEl.pause();
        this._customAudioEl.currentTime = 0;
      } catch {
        // sessiz geç
      }
      this._customAudioEl = null;
    }
    if (this._customAudioUrl) {
      URL.revokeObjectURL(this._customAudioUrl);
      this._customAudioUrl = null;
    }
  }

  async _playCustomAudio({ loop = false, startVol = 0.35, targetVol = 0.9 } = {}) {
    this._stopCustomAudio();
    const blob = await loadCustomTeheccutAudioBlob();
    if (!blob) return false;
    try {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.loop = loop;
      audio.volume = startVol;
      this._customAudioUrl = url;
      this._customAudioEl = audio;
      audio.addEventListener('ended', () => {
        if (!loop) {
          this.isPreviewing = false;
          this._stopCustomAudio();
        }
      });
      await audio.play();
      if (targetVol > startVol) {
        let current = startVol;
        this.fadeTimer = setInterval(() => {
          if (!this._customAudioEl) return;
          current = Math.min(targetVol, current + 0.08);
          this._customAudioEl.volume = current;
          if (current >= targetVol && this.fadeTimer) {
            clearInterval(this.fadeTimer);
            this.fadeTimer = null;
          }
        }, 700);
      }
      return true;
    } catch {
      this._stopCustomAudio();
      return false;
    }
  }

  _playSynthesizedPhrase(tone = 'seher_ney', gainScale = 0.35) {
    const resolved = normalizeTeheccutTone(tone);
    if (navigator.vibrate) {
      navigator.vibrate(resolved === 'vibrate' ? [260, 120, 260, 120, 260] : [140, 80, 180]);
    }
    if (resolved === 'vibrate') return;

    const ctx = this._ensureCtx();
    if (!ctx || !this.masterOut) return;
    const now = ctx.currentTime;

    const presets = {
      cennet_davet: {
        // Sıcak Huzurlu Cennet Daveti akoru (C4 E4 G4 B4 D5 B4 G4 E4) + derin F/C bas dem
        notes: [261.63, 329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63],
        stepSec: 0.42,
        durSec: 2.1,
        wave: 'sine',
        overtoneMult: 2.0,
        overtoneGain: 0.2,
        droneFreq: 130.81,
        peakMult: 0.4
      },
      seher_ney: {
        // Hicaz makamı (D4 Eb4 F#4 G4 A4 F#4 D4) + sıcak bas dem
        notes: [293.66, 311.13, 369.99, 392.0, 440.0, 369.99, 293.66],
        stepSec: 0.48,
        durSec: 1.45,
        wave: 'triangle',
        overtoneMult: 2.0,
        overtoneGain: 0.16,
        droneFreq: 146.83,
        peakMult: 0.44
      },
      cennet_arp: {
        // Nur & Cennet arpeji (C5 E5 G5 B5 D6 B5 G5)
        notes: [261.63, 329.63, 392.0, 493.88, 587.33, 493.88, 392.0],
        stepSec: 0.36,
        durSec: 1.75,
        wave: 'sine',
        overtoneMult: 2.0,
        overtoneGain: 0.24,
        droneFreq: 130.81,
        peakMult: 0.42
      },
      mescid_can: {
        // Mescid çan tınısı
        notes: [392.0, 523.25, 659.25, 783.99, 523.25],
        stepSec: 0.56,
        durSec: 1.9,
        wave: 'sine',
        overtoneMult: 2.756,
        overtoneGain: 0.15,
        droneFreq: 196.0,
        peakMult: 0.46
      },
      sabah_makam: {
        // Sabah/Hüseyni esintisi
        notes: [329.63, 392.0, 440.0, 466.16, 440.0, 392.0, 329.63],
        stepSec: 0.44,
        durSec: 1.4,
        wave: 'triangle',
        overtoneMult: 1.5,
        overtoneGain: 0.14,
        droneFreq: 164.81,
        peakMult: 0.42
      }
    };

    const p = presets[resolved] || presets.seher_ney;

    // Arka plan yumuşak dem (pad) sesi
    if (p.droneFreq) {
      const drone = ctx.createOscillator();
      const droneGain = ctx.createGain();
      drone.type = 'sine';
      drone.frequency.setValueAtTime(p.droneFreq, now);
      const totalDur = p.notes.length * p.stepSec + 1.4;
      droneGain.gain.setValueAtTime(0.0001, now);
      droneGain.gain.exponentialRampToValueAtTime(gainScale * 0.14, now + 0.6);
      droneGain.gain.exponentialRampToValueAtTime(0.0001, now + totalDur);
      drone.connect(droneGain);
      droneGain.connect(this.masterOut);
      drone.start(now);
      drone.stop(now + totalDur + 0.05);
    }

    p.notes.forEach((freq, idx) => {
      const t0 = now + idx * p.stepSec;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();
      const subGain = ctx.createGain();

      osc.type = p.wave;
      sub.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      sub.frequency.setValueAtTime(freq * p.overtoneMult, t0);

      const peak = gainScale * p.peakMult;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + p.durSec);

      subGain.gain.value = p.overtoneGain;

      osc.connect(gain);
      sub.connect(subGain);
      subGain.connect(gain);
      gain.connect(this.masterOut);

      osc.start(t0);
      sub.start(t0);
      osc.stop(t0 + p.durSec + 0.08);
      sub.stop(t0 + p.durSec + 0.08);
    });
  }

  async playPhrase(tone = 'cennet_davet', gainScale = 0.35) {
    const resolved = normalizeTeheccutTone(tone);
    if (resolved === 'custom') {
      const ok = await this._playCustomAudio({ loop: false, startVol: 0.75, targetVol: 0.85 });
      if (ok) return;
      this._playSynthesizedPhrase('cennet_davet', gainScale);
      return;
    }
    this._stopCustomAudio();
    this._playSynthesizedPhrase(resolved, gainScale);
  }

  async testTone(
    tone = 'cennet_davet',
    { spokenWake = true, scriptIndex = 0, scriptList = null, voiceURI = 'auto', preferRecorded = true } = {}
  ) {
    this.stopRinging();
    this.isPreviewing = true;
    const resolved = normalizeTeheccutTone(tone);
    await this.playPhrase(resolved, 0.38);
    const shouldSpeak = resolved !== 'vibrate' && resolved !== 'custom' && (resolved === 'cennet_davet' || spokenWake);
    if (shouldSpeak) {
      const token = this._speechToken;
      this.speechDelayTimer = setTimeout(() => {
        if (token !== this._speechToken || !this.isPreviewing) return;
        this._speakWakeScript(scriptIndex, {
          volume: 0.94,
          scriptList,
          voiceURI,
          preferRecorded,
          onComplete: () => {
            this.isPreviewing = false;
          }
        });
      }, 1450);
    }
  }

  async startRinging(
    tone = 'cennet_davet',
    { spokenWake = true, scriptList = null, voiceURI = 'auto', preferRecorded = true } = {}
  ) {
    this.stopRinging();
    this.isRinging = true;
    const resolved = normalizeTeheccutTone(tone);

    if (resolved === 'custom') {
      if (navigator.vibrate) navigator.vibrate([260, 120, 260, 120, 260]);
      const ok = await this._playCustomAudio({ loop: true, startVol: 0.32, targetVol: 0.95 });
      if (ok) return;
    }

    const baseTone = resolved === 'custom' ? 'cennet_davet' : resolved;
    const useSpeech = resolved !== 'vibrate' && (resolved === 'cennet_davet' || (resolved !== 'custom' && spokenWake));

    let step = 0;
    const tick = () => {
      if (!this.isRinging) return;
      const vol = Math.min(0.7, 0.28 + step * 0.08);
      this._playSynthesizedPhrase(baseTone, vol);
      if (useSpeech) {
        const speechVol = Math.min(1, 0.78 + step * 0.06);
        const token = this._speechToken;
        if (this.speechDelayTimer) clearTimeout(this.speechDelayTimer);
        this.speechDelayTimer = setTimeout(() => {
          if (!this.isRinging || token !== this._speechToken) return;
          this._speakWakeScript(step, { volume: speechVol, scriptList, voiceURI, preferRecorded });
        }, 1500);
      }
      step++;
    };
    tick();
    this.ringTimer = setInterval(tick, useSpeech ? 15000 : 5400);
  }

  stopRinging() {
    this.isRinging = false;
    this.isPreviewing = false;
    if (this.ringTimer) {
      clearInterval(this.ringTimer);
      this.ringTimer = null;
    }
    this._stopSpeech();
    this._stopCustomAudio();
  }

  async acquireWakeLock() {
    try {
      if ('wakeLock' in navigator && !this.wakeLock) {
        this.wakeLock = await navigator.wakeLock.request('screen');
        this.wakeLock.addEventListener('release', () => {
          this.wakeLock = null;
        });
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  releaseWakeLock() {
    if (this.wakeLock) {
      this.wakeLock.release().catch(() => {});
      this.wakeLock = null;
    }
  }
}

export const teheccutAlarm = new TeheccutAlarmEngine();

/**
 * Seri tamamlandığında indirilebilir manevi "Seher Başarı Beratı" PNG kartı (1080×1350) üretir.
 */
export async function generateTeheccutCertificatePNG({ milestone, summary, settings }) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Derin gece gökyüzü gradyanı
  const grad = ctx.createLinearGradient(0, 0, W * 0.4, H);
  grad.addColorStop(0, '#050c18');
  grad.addColorStop(0.5, '#0e223d');
  grad.addColorStop(1, '#102f44');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Altın kenar çerçevesi
  ctx.strokeStyle = 'rgba(240, 195, 94, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.strokeStyle = 'rgba(240, 195, 94, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 68, W - 136, H - 136);

  // Üst yıldız & hilal madalyonu
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, 230, 86, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(240, 195, 94, 0.14)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#F5CE73';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 72px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('🌙', W / 2, 255);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5CE73';
  ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('İBADET TAKİP • MANEVİ SEHER BERATI', W / 2, 375);

  const days = milestone?.targetDays || summary?.teheccutSeriesTarget || 7;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 66px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`${days} Gecelik Teheccüt Serisi`, W / 2, 470);

  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 38px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(milestone?.badgeTitle || `🌟 ${days} Gece Seher Muhafızı`, W / 2, 540);

  // İstatistik kutusu
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(110, 610, W - 220, 180);
  ctx.strokeStyle = 'rgba(240, 195, 94, 0.35)';
  ctx.strokeRect(110, 610, W - 220, 180);

  const streakVal = milestone?.streak || summary?.teheccutStreak || days;
  const totalRak = milestone?.totalRakats || summary?.teheccutTotalRakats || days * 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 54px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`${streakVal} Gece`, W / 2 - 220, 695);
  ctx.fillText(`${totalRak} Rekât`, W / 2 + 220, 695);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('KESİNTİSİZ SERİ', W / 2 - 220, 745);
  ctx.fillText('TOPLAM TEHECCÜT', W / 2 + 220, 745);

  // Ayet
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = 'italic 600 30px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('“Hiç kimse, yaptıklarına karşılık olarak onlar için', W / 2, 910);
  ctx.fillText('saklanan göz aydınlığını bilemez.”', W / 2, 955);
  ctx.fillStyle = '#F5CE73';
  ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('— Secde Suresi, 17', W / 2, 1015);

  const hijri = getHijriDate(new Date());
  const city = settings?.city || 'İstanbul';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`${city}  •  ${hijri.formatted || new Date().toLocaleDateString('tr-TR')}`, W / 2, 1210);

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}
