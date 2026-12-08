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
  { id: 'ney_chime', label: 'Ney & Huzur Melodisi' },
  { id: 'soft_bell', label: 'Yumuşak Seher Çanı' },
  { id: 'vibrate', label: 'Sadece Titreşim (Sessiz)' }
];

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

// Web Audio API tabanlı sakinleştirici Teheccüt uyandırma sesi & Ekran Uyanık Tutma (Wake Lock)
class TeheccutAlarmEngine {
  constructor() {
    this.ctx = null;
    this.ringTimer = null;
    this.isRinging = false;
    this.wakeLock = null;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playPhrase(tone = 'ney_chime', gainScale = 0.25) {
    if (navigator.vibrate) {
      navigator.vibrate(tone === 'vibrate' ? [260, 120, 260, 120, 260] : [140, 80, 180]);
    }
    if (tone === 'vibrate') return;

    const ctx = this._ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Ney/Hicaz esintili yumuşak pentatonik-makam dizisi veya yumuşak çan
    const notes =
      tone === 'soft_bell'
        ? [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
        : [293.66, 369.99, 440.0, 523.25, 440.0]; // D4 F#4 A4 C5 A4

    notes.forEach((freq, idx) => {
      const t0 = now + idx * 0.42;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = tone === 'soft_bell' ? 'sine' : 'triangle';
      sub.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      sub.frequency.setValueAtTime(freq * 2, t0);

      const peak = gainScale * (tone === 'soft_bell' ? 0.45 : 0.35);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (tone === 'soft_bell' ? 1.5 : 1.15));

      const subGain = ctx.createGain();
      subGain.gain.value = 0.12;

      osc.connect(gain);
      sub.connect(subGain);
      subGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t0);
      sub.start(t0);
      osc.stop(t0 + 1.6);
      sub.stop(t0 + 1.6);
    });
  }

  testTone(tone = 'ney_chime') {
    this.playPhrase(tone, 0.4);
  }

  startRinging(tone = 'ney_chime') {
    this.stopRinging();
    this.isRinging = true;
    let step = 0;
    const tick = () => {
      if (!this.isRinging) return;
      const vol = Math.min(0.65, 0.22 + step * 0.08);
      this.playPhrase(tone, vol);
      step++;
    };
    tick();
    this.ringTimer = setInterval(tick, 4800);
  }

  stopRinging() {
    this.isRinging = false;
    if (this.ringTimer) {
      clearInterval(this.ringTimer);
      this.ringTimer = null;
    }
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
