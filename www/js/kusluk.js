// Kuşluk (Duhâ & İşrak) Asistanı: Hadisler, Teşvik Bildirimleri, Sesli Davet ve Takvim (.ics)

import { getKuslukInfo } from './prayerTimes.js';
import { formatDurationTR } from './reminders.js';

export const KUSLUK_INSPIRATIONS = [
  {
    text: 'Her birinizin her bir eklemi için bir sadaka vardır; iki rekât Kuşluk (Duhâ) namazı kılmak bütün bunların yerini tutar.',
    source: 'Müslim, Müsâfirîn 84',
    reflection: 'Vücudundaki 360 eklemin şükrünü yalnızca iki rekât kuşluk namazıyla eda edebilir, gününe bereket katabilirsin.'
  },
  {
    text: 'Kim dört rekât Kuşluk namazına devam ederse, günahları deniz köpüğü kadar çok olsa bile bağışlanır.',
    source: 'Tirmizî, Vitr 18; İbn Mâce',
    reflection: 'Günün ortasında Rabbine ayıracağın birkaç dakika, bütün yorgunluğunu hafifleten bir rahmet kapısıdır.'
  },
  {
    text: 'Allah Teâlâ şöyle buyurur: Ey Âdemoğlu! Günün başında benim için dört rekât namaz kıl ki günün sonuna kadar sana kifayet edeyim.',
    source: 'Ebû Dâvûd, Tatavvu 12; Tirmizî',
    reflection: 'İşlerin bereketlenmesi ve gün boyu ilahî muhafaza altında kalmak için kuşluk vakti eşsiz bir fırsattır.'
  },
  {
    text: 'Evvâbîn (Allah’a çokça yönelenlerin) namazı, güneş yükselip sıcağın arttığı kuşluk vaktinde kılınır.',
    source: 'Müslim, Müsâfirîn 143',
    reflection: 'Herkes dünya meşgalesine dalmışken seccadeye adım atmak, kalbini Allah’a bağlamanın en güzel işaretidir.'
  },
  {
    text: 'Sabah namazını cemaatle kılıp güneş doğuncaya kadar zikreden, ardından iki rekât İşrak namazı kılan tam bir hac ve umre sevabı kazanır.',
    source: 'Tirmizî, Cum‘a 59',
    reflection: 'Güneş doğduktan 45 dakika sonra kılınan iki rekât İşrak, sabahının nurunu tüm güne taşır.'
  },
  {
    text: 'Kuşluk namazına ancak evvâb (gönlü Rabbine dönük) olan kimse devam eder; o evvâbînin namazıdır.',
    source: 'İbn Huzeyme; Hâkim, Müstedrek',
    reflection: 'Kendini zorlamadan 2 rekât bile olsa istikrar kurduğunda, kalbinin gündüz de seher gibi ferahladığını göreceksin.'
  }
];

export const KUSLUK_SERIES_TARGETS = [
  { days: 3, label: '3 Gün', badge: '🌱 İşrak Kıvılcımı (3 Gün)', next: 7 },
  { days: 7, label: '7 Gün', badge: '☀️ Duhâ Muhafızı (7 Gün)', next: 14 },
  { days: 14, label: '14 Gün', badge: '✨ Gündüz Nuru (14 Gün)', next: 21 },
  { days: 21, label: '21 Gün', badge: '🌤️ Evvâbîn Yolu (21 Gün)', next: 40 },
  { days: 40, label: '40 Gün', badge: '👑 Erbaîn-i Duhâ Mührü (40 Gün)', next: 40 }
];

export const KUSLUK_WAKE_MODES = [
  { id: 'optimal', label: 'Kuşluk Ortası (En Faziletli)', short: 'Evvâbîn' },
  { id: 'israk', label: 'İşrak Girişi (Güneş +45 dk)', short: 'İşrak' },
  { id: '30', label: 'İşrak’tan 30 dk sonra', short: '+30 dk' },
  { id: '60', label: 'Öğle’den 60 dk önce', short: '60 dk önce' }
];

export const KUSLUK_TONES = [
  { id: 'cennet_davet', label: '🕊️ Kuşluk Daveti (Sesli)' },
  { id: 'sabah_makam', label: '🌅 Sabah Makamı' },
  { id: 'cennet_arp', label: '✨ Nur & Cennet Arpeji' },
  { id: 'mescid_can', label: '🔔 Mescid Çanı' },
  { id: 'vibrate', label: '📳 Sadece Titreşim' }
];

export const KUSLUK_SPOKEN_SCRIPTS = [
  {
    id: 'duha_bereket',
    title: '360 Eklemin Şükrü: Kuşluk Vakti',
    lines: [
      'Kuşluk vakti geldi...',
      'Günün telaşına kısa bir nefes ver.',
      'İki rekât kuşluk namazı, bütün eklemlerinin şükrü ve cennete giden aydınlık yolun bereketidir.'
    ]
  },
  {
    id: 'evvabin_davet',
    title: 'Evvâbîn Vaktine Davet',
    lines: [
      'Güneş yükseldi, kuşluk kapısı açık...',
      'Herkes dünyanın koşuşturmasındayken sen iki rekâtla Rabbine yönel; Allah günün sonuna kadar sana kâfi gelsin.'
    ]
  },
  {
    id: 'cennet_nuru',
    title: 'Güneşin Nuruyla Kalbini Aydınlat',
    lines: [
      'Hayırlı kuşluklar güzel kalp...',
      'Abdestini tazele ve seccadeye adım at. Kuşluk namazı kalbe ferahlık, rızka ve ömre bereket katar.'
    ]
  }
];

export const KUSLUK_HEART_MESSAGES = [
  {
    title: 'Günün Ortasında Kalbine Bereket Al',
    body: 'Sabahın telaşı başlarken iki rekât Kuşluk (Duhâ) namazı kılmak; 360 ekleminin sadakası ve gün boyu sürecek ilahî muhafazanın vesilesidir.',
    tag: '“İki rekât Duhâ namazı bütün eklemlerin sadakasını karşılar.” • Müslim'
  },
  {
    title: 'Günün Sonuna Kadar Sana Yeter',
    body: 'Hadis-i Kudsî müjdesi çok açık: “Günün başında benim için dört rekât kıl ki günün sonuna kadar sana kifayet edeyim.” Kısa bir mola ve abdest buna değer.',
    tag: '“Günün başında dört rekât namaz kıl...” • Tirmizî'
  },
  {
    title: 'İşrak’tan Öğle Kerahetine Kadar Açık Kapı',
    body: 'Teheccüde uyanamadığın günlerde de üzülme; güneş doğduktan sonraki İşrak ve Kuşluk vakti Rabbine yönelmek için bembeyaz bir gündüz fırsatıdır.',
    tag: '“O, Allah’a dönenlerin (Evvâbîn) namazıdır.” • Müslim'
  }
];

export const KUSLUK_WAKE_HEART_MESSAGE = {
  title: 'Kuşluk (Duhâ) Vakti Geldi',
  body: 'Şimdi dünyaya 3 dakikalık güzel bir mola ver... Abdest al ve iki veya dört rekât Kuşluk namazıyla hem bedenin şükrünü öde hem gününe nur kat ☀️',
  tag: '“Kuşluk namazı evvâbînin namazıdır.” • Müslim'
};

const KUSLUK_NOTIF_TEMPLATES = {
  israk_enter: {
    titles: ['☀️ İşrak & Kuşluk Kapısı Açıldı ({israk})', '🌤️ Güne Nurlu Bir Başlangıç'],
    bodies: [
      'Güneş yükseldi ve kerahet çıktı. Şimdi kılacağın 2 rekât İşrak / Kuşluk namazı bütün gününe bereket olsun ✨',
      'Kuşluk penceresi {israk} – {bitis} arası açık. Hedef saatin: {hedefSaat} ☀️'
    ]
  },
  kusluk_call: {
    titles: ['🕊️ Kuşluk (Duhâ) Vakti Geldi ({hedefSaat})', '☀️ Günün En Bereketli Molası'],
    bodies: [
      '360 ekleminin şükrü için sadece 2 rekât Kuşluk namazı kıl; öğle kerahetine ({bitis}) {bitisKalan} var 🤍',
      '“Günün başında benim için namaz kıl ki günün sonuna kadar sana kifayet edeyim.” Kısa bir abdest molası vermeye ne dersin? ✨'
    ]
  },
  kusluk_last: {
    titles: ['⏳ Kuşluk Çıkmadan Son {bitisKalan}', '🌤️ Öğle Öncesi Son Kuşluk Fırsatı'],
    bodies: [
      'Öğle keraheti ({bitis}) yaklaşıyor! 3 dakikada abdest alıp 2 rekât Kuşluk namazını kaçırma ☀️',
      'Bugünün kuşluk serisini ({seriMetin}) tamamlamak için son {bitisKalan}! 2 rekât bile büyük kazanç ✨'
    ]
  },
  inspire: {
    titles: ['☀️ Kuşluk Motivasyonu', '🌟 Evvâbîn Yolculuğun'],
    bodies: [
      '{seriMetin} Bu hafta {hafta}/{hedef} gün hedefin için bugün {hedefSaat} civarında 2 rekât kuşluk niyet et ☀️',
      'Teheccüt gecenin nuruysa, Kuşluk da gündüzün bereketidir. Kuşluk vaktin {israk} – {bitis} arasıdır ✨'
    ]
  }
};

export function getKuslukInspiration(index = 0) {
  const day = new Date().getDate();
  return KUSLUK_INSPIRATIONS[(day + Math.max(0, index)) % KUSLUK_INSPIRATIONS.length];
}

export function getKuslukHeartMessage(offset = 0) {
  const day = new Date().getDate();
  const idx = Math.abs(day + (Number(offset) || 0)) % KUSLUK_HEART_MESSAGES.length;
  return KUSLUK_HEART_MESSAGES[idx];
}

export function getKuslukSpokenScript(index = 0) {
  return KUSLUK_SPOKEN_SCRIPTS[Math.abs(Number(index) || 0) % KUSLUK_SPOKEN_SCRIPTS.length];
}

export function buildKuslukNotification(kind = 'kusluk_call', settings = {}, summary = {}, seed = 0) {
  const info = getKuslukInfo(
    new Date(),
    settings.city,
    settings.district,
    settings.customCoords,
    settings.kuslukWakeMode || 'optimal'
  );
  const pack = KUSLUK_NOTIF_TEMPLATES[kind] || KUSLUK_NOTIF_TEMPLATES.kusluk_call;
  const idx = (new Date().getDate() + seed) % pack.bodies.length;
  const tIdx = (new Date().getDate() + seed) % pack.titles.length;
  const seriMetin =
    (summary?.kuslukStreak || 0) > 0
      ? `${summary.kuslukStreak} günlük güzel bir kuşluk serin var!`
      : 'Bugün ilk adımı atabilirsin!';

  const replaceVars = (str) =>
    str
      .replaceAll('{israk}', info.israkStartStr)
      .replaceAll('{hedefSaat}', info.targetWakeStr)
      .replaceAll('{bitis}', info.kuslukEndStr)
      .replaceAll('{bitisKalan}', formatDurationTR(info.minutesToEnd))
      .replaceAll('{hafta}', String(summary?.kuslukThisWeek ?? 0))
      .replaceAll('{hedef}', String(summary?.kuslukWeeklyGoal ?? 3))
      .replaceAll('{seriMetin}', seriMetin);

  return {
    title: replaceVars(pack.titles[tIdx]),
    body: replaceVars(pack.bodies[idx]),
    info
  };
}

export function downloadKuslukICS(settings = {}) {
  const info = getKuslukInfo(
    new Date(),
    settings.city,
    settings.district,
    settings.customCoords,
    settings.kuslukWakeMode || 'optimal'
  );
  const start = info.targetWakeDate;
  const end = new Date(start.getTime() + 15 * 60000);
  const fmtICS = (d) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(
      d.getHours()
    ).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ibadet Takip//Kusluk Alarm//TR',
    'BEGIN:VEVENT',
    `UID:kusluk-${start.getTime()}@ibadettakip.app`,
    `DTSTAMP:${fmtICS(new Date())}`,
    `DTSTART:${fmtICS(start)}`,
    `DTEND:${fmtICS(end)}`,
    `SUMMARY:Kuşluk (Duhâ) Namazı Vakti (${info.israkStartStr} – ${info.kuslukEndStr})`,
    `DESCRIPTION:${info.locationLabel} için Kuşluk namazı vakti. 2 veya 4 rekât Duhâ namazıyla gününe bereket kat.`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:AUDIO',
    'DESCRIPTION:Kuşluk (Duhâ) vakti geldi — 2 rekât şükür ve bereket zamanı!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kusluk-alarm-${fmtICS(start).slice(0, 8)}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return info;
}
