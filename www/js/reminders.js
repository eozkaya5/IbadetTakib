// Tatlı & Gönül Okşayan Namaz Vakti Hatırlatıcı Motoru (PWA Notification + Uygulama İçi Kart)

import { getNextPrayerCountdown, getTahajjudInfo, getKuslukInfo } from './prayerTimes.js';
import { buildTeheccutNotification } from './teheccut.js';
import { buildKuslukNotification } from './kusluk.js';
import { getTodayStr } from './utils.js';

const FIRED_KEY = 'ibadet_takip_fired_notifs_v1';
let _liveVakitNotifOpen = false;
let _lastVakitNotifBody = '';
let _nativeChannelsReady = false;

function getNativeLocalNotifications() {
  try {
    if (window.Capacitor?.isNativePlatform?.()) {
      return window.Capacitor?.Plugins?.LocalNotifications || null;
    }
  } catch {
    // Web ortamı
  }
  return null;
}

function getNativeNotifId(tag = 'ibadet-takip-vakit') {
  if (tag === 'ibadet-takip-vakit') return 1001;
  if (tag === 'ibadet-takip-teheccut') return 1002;
  if (tag === 'ibadet-takip-kusluk') return 1003;
  if (tag === 'ibadet-takip-lockbar') return 1004;
  return 1100 + Math.floor(Math.random() * 8000);
}

async function ensureNativeChannels(nativeLn) {
  if (_nativeChannelsReady || !nativeLn?.createChannel) return;
  _nativeChannelsReady = true;
  try {
    await nativeLn.createChannel({
      id: 'ibadet_vakit',
      name: 'Namaz Vakitleri',
      description: 'Namaz, Teheccüt ve Kuşluk vakti bildirimleri',
      importance: 4,
      visibility: 1,
      vibration: true
    });
    await nativeLn.createChannel({
      id: 'ibadet_vakit_silent',
      name: 'Canlı Vakit Sayacı',
      description: 'Sessiz geri sayım güncellemeleri',
      importance: 2,
      visibility: 1,
      vibration: false
    });
  } catch {
    // Kanal oluşturma desteklenmiyorsa varsayılan kanalı kullan
  }
}

async function hasNotificationPermission() {
  const nativeLn = getNativeLocalNotifications();
  if (nativeLn) {
    try {
      const status = await nativeLn.checkPermissions();
      return status?.display === 'granted';
    } catch {
      return false;
    }
  }
  return 'Notification' in window && Notification.permission === 'granted';
}

const SWEET_MESSAGES = {
  imsak: {
    approaching: [
      'Sabahın bereketi kapıda! {sure} sonra Sabah vakti giriyor. Güne Rabbinin huzurunda başlamaya ne dersin? ✨',
      'Yeni bir gün, tertemiz bir sayfa... Sabah vaktine {sure} kaldı, abdestle güne nurlu başla 🌅'
    ],
    entered: [
      'Günaydın güzel kalp! Sabah namazı vakti girdi. İki rekat huzur, tüm gününe nur olsun 🤍',
      'Sabah vakti girdi! Dünya uyanmadan kalbini huzurla doldurmanın tam zamanı 🌅'
    ],
    prayerKey: 'sabah',
    icon: '🌅'
  },
  gunes: {
    approaching: [
      'Güneş doğmasına {sure} kaldı! Sabah namazını henüz kılmadıysan şimdi tam vakti, kaçırma 🌅'
    ],
    entered: [
      'Güneş doğdu! Hayırlı, bereketli ve huzurlu bir gün dileriz ☀️'
    ],
    prayerKey: 'sabah',
    icon: '🌄'
  },
  ogle: {
    approaching: [
      'Günün koşturmasına küçük bir huzur molası! Öğle vaktine {sure} kaldı. Seccaden seni bekliyor 🌿',
      'Biraz soluklanmaya ne dersin? Öğle vaktine {sure} kaldı, kalbine ferahlık dolsun ☀️'
    ],
    entered: [
      'Öğle vakti girdi! İşlere 5 dakikalık tatlı bir ara verip kalbini ferahlatmaya ne dersin? 🕌',
      'Haydi huzura! Öğle ezanı vakti geldi, birkaç dakika tüm yorgunluğunu alır ☀️'
    ],
    prayerKey: 'ogle',
    icon: '☀️'
  },
  ikindi: {
    approaching: [
      'İkindi serinliği yaklaşıyor ({sure} kaldı). Günün yorgunluğunu secdede bırakmaya hazırlan 💛',
      'Günün en bereketli anlarından biri yaklaşıyor! İkindi vaktine {sure} kaldı 🌤️'
    ],
    entered: [
      'İkindi vakti girdi! Meleklerin şahit olduğu bu güzel vakti kaçırma, birkaç dakika huzura ayır ✨',
      'İkindi vakti geldi! Günün yorgunluğunu tatlı bir secdeyle uğurla 🌤️'
    ],
    prayerKey: 'ikindi',
    icon: '🌤️'
  },
  aksam: {
    approaching: [
      'Akşam vakti yaklaşıyor ({sure} kaldı). Güneş batarken kalbini şükürle aydınlatmaya hazır mısın? 🌇',
      'Gün batımının huzuru geliyor... Akşam namazına {sure} kaldı, haydi abdeste 🌙'
    ],
    entered: [
      'Akşam vakti girdi! Vakti dar ama bereketi bol bu güzel namaz için haydi seccadeye 🤍',
      'Akşam ezanı vakti geldi! Günü şükürle taçlandırmanın tam zamanı 🌇'
    ],
    prayerKey: 'aksam',
    icon: '🌇'
  },
  yatsi: {
    approaching: [
      'Gecenin en huzurlu buluşmasına {sure} kaldı! Yatsı namazıyla günü en güzel şekilde uğurla ✨',
      'Günü huzurla kapatmaya hazır mısın? Yatsı vaktine {sure} kaldı 🌙'
    ],
    entered: [
      'Yatsı vakti girdi! Başını yastığa gönül rahatlığıyla koymak için haydi seccadeye 🕌',
      'Gecenin sükûneti geldi! Yatsı ve Vitir ile kalbine derin bir huzur dolsun 🌙'
    ],
    prayerKey: 'yatsi',
    icon: '🌙'
  }
};

export function formatDurationTR(totalMinutes) {
  const mins = Math.max(1, Math.round(totalMinutes || 0));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h} saat ${m} dk`;
  if (h > 0) return `${h} saat`;
  return `${m} dk`;
}

function pickMsg(arr, seed = 0) {
  if (!arr || arr.length === 0) return '';
  const day = new Date().getDate();
  return arr[(day + seed) % arr.length];
}

function getFiredMap() {
  try {
    const raw = JSON.parse(localStorage.getItem(FIRED_KEY) || '{}');
    const today = getTodayStr();
    // Sadece bugünün kayıtlarını tut
    const clean = {};
    for (const [k, v] of Object.entries(raw)) {
      if (k.startsWith(today)) clean[k] = v;
    }
    return clean;
  } catch {
    return {};
  }
}

function markFired(id) {
  const map = getFiredMap();
  map[id] = true;
  localStorage.setItem(FIRED_KEY, JSON.stringify(map));
}

/**
 * Uygulama içi tatlış yaklaşan vakit uyarısı üretir (sıradaki vakit belirlenen dakika içindeyse).
 */
export function getActiveSweetReminder(cityName, leadMinutes = 20) {
  const now = new Date();
  const info = getNextPrayerCountdown(now, cityName);
  const [hh, mm] = info.countdownStr.split(':').map(Number);
  const minsLeft = hh * 60 + mm;

  if (minsLeft > leadMinutes) return null;

  const pack = SWEET_MESSAGES[info.next.key] || SWEET_MESSAGES.ogle;
  const template = minsLeft <= 1 ? pickMsg(pack.entered) : pickMsg(pack.approaching);
  const message = template.replace('{sure}', formatDurationTR(minsLeft));

  return {
    vakitKey: info.next.key,
    prayerKey: pack.prayerKey,
    vakitLabel: info.next.label,
    vakitTime: info.next.timeStr,
    minsLeft,
    icon: pack.icon,
    title: minsLeft <= 1 ? `${info.next.label} Vakti Girdi!` : `${info.next.label} Vakti Yaklaşıyor`,
    message
  };
}

/**
 * Tarayıcı / Telefon bildirimi gönderir (Service Worker varsa onunla, yoksa Notification API ile).
 */
export async function sendSweetNotification(title, body, extra = {}) {
  const isSilent = Boolean(extra.silent);
  const tag = extra.tag || 'ibadet-takip-vakit';
  const nativeLn = getNativeLocalNotifications();

  if (nativeLn) {
    try {
      if (!(await hasNotificationPermission())) return false;
      await ensureNativeChannels(nativeLn);
      const id = getNativeNotifId(tag);
      await nativeLn.schedule({
        notifications: [
          {
            id,
            title,
            body,
            channelId: isSilent ? 'ibadet_vakit_silent' : 'ibadet_vakit',
            schedule: { at: new Date(Date.now() + 200), allowWhileIdle: true },
            ongoing: tag === 'ibadet-takip-lockbar',
            autoCancel: tag !== 'ibadet-takip-lockbar'
          }
        ]
      });
      if (tag === 'ibadet-takip-vakit') {
        _liveVakitNotifOpen = true;
        _lastVakitNotifBody = `${title}|${body}`;
      }
      return true;
    } catch {
      return false;
    }
  }

  if (!('Notification' in window) || Notification.permission !== 'granted') return false;

  const options = {
    body,
    icon: './icons/icon-512-circle.png?v=4',
    badge: './icons/badge-96.png?v=4',
    silent: isSilent,
    tag,
    renotify: extra.renotify !== undefined ? Boolean(extra.renotify) : !isSilent,
    requireInteraction: Boolean(extra.requireInteraction)
  };
  if (!isSilent) {
    options.vibrate = extra.vibrate || [120, 60, 120];
  }

  if (tag === 'ibadet-takip-vakit') {
    _liveVakitNotifOpen = true;
    _lastVakitNotifBody = `${title}|${body}`;
  }

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.showNotification) {
        await reg.showNotification(title, options);
        return true;
      }
    }
    const n = new Notification(title, options);
    if (tag === 'ibadet-takip-vakit') {
      n.onclose = () => {
        _liveVakitNotifOpen = false;
      };
    }
    return true;
  } catch {
    return false;
  }
}

async function hasOpenNotificationTag(tag) {
  const nativeLn = getNativeLocalNotifications();
  if (nativeLn) {
    try {
      const res = await nativeLn.getDeliveredNotifications();
      const targetId = getNativeNotifId(tag);
      const found = Boolean((res?.notifications || []).some((n) => Number(n.id) === targetId));
      if (tag === 'ibadet-takip-vakit') _liveVakitNotifOpen = found;
      return found;
    } catch {
      return _liveVakitNotifOpen;
    }
  }
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.getNotifications) {
        const list = await reg.getNotifications({ tag });
        if (Array.isArray(list)) {
          _liveVakitNotifOpen = list.length > 0;
          return list.length > 0;
        }
      }
    }
  } catch {
    // sessiz geç
  }
  return _liveVakitNotifOpen;
}

/**
 * Bildirim izni ister ve durumu döndürür.
 */
export async function requestReminderPermission() {
  const nativeLn = getNativeLocalNotifications();
  if (nativeLn) {
    try {
      const cur = await nativeLn.checkPermissions();
      if (cur?.display === 'granted') return 'granted';
      const next = await nativeLn.requestPermissions();
      return next?.display === 'granted' ? 'granted' : 'denied';
    } catch {
      return 'denied';
    }
  }
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

/**
 * Her dakika çağrılır: vakit yaklaştığında veya girdiğinde 1 kez tatlı bildirim gönderir.
 */
export async function checkAndFirePrayerReminder(settings, onPrayerEntered = null) {
  if (!settings?.remindersEnabled) return;
  if (!(await hasNotificationPermission())) return;
  const lead = Number(settings.reminderMinutes) || 15;
  const now = new Date();
  const info = getNextPrayerCountdown(now, settings.city, settings.district, settings.customCoords);
  const [hh, mm, ss = 0] = info.countdownStr.split(':').map(Number);
  const diffSec = hh * 3600 + mm * 60 + ss;
  const minsLeft = Math.max(1, Math.ceil(diffSec / 60));
  const today = getTodayStr();
  const fired = getFiredMap();
  const pack = SWEET_MESSAGES[info.next.key] || SWEET_MESSAGES.ogle;

  // 1) Vakit girdi bildirimi (mevcut vakit son 2 dk içinde girdiyse)
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const currDiff = nowMin - info.current.totalMinutes;
  const enteredId = `${today}_${info.current.key}_now`;
  if (currDiff >= 0 && currDiff <= 2 && !fired[enteredId]) {
    markFired(enteredId);
    const cPack = SWEET_MESSAGES[info.current.key] || SWEET_MESSAGES.ogle;
    await sendSweetNotification(`${cPack.icon} ${info.current.label} Vakti Girdi!`, 'Haydi huzura 🤍');
    if (settings.prayerSoundAlert && typeof onPrayerEntered === 'function') {
      onPrayerEntered(info.current);
    }
    return;
  }

  // 2) Yaklaşıyor bildirimi (ilk kez lead dk kaldığında ses/titreşimle)
  const approachingId = `${today}_${info.next.key}_pre_${lead}`;
  const title = `${pack.icon} ${info.next.label} Vakti (${info.next.timeStr})`;
  const body = `${formatDurationTR(minsLeft)} kaldı.`;

  if (diffSec > 0 && minsLeft <= lead && !fired[approachingId]) {
    markFired(approachingId);
    await sendSweetNotification(title, body);
    return;
  }

  // 3) Bildirim tepsisinde açık duran vakit bildirimini her dakika sessizce canlı güncelle
  const sig = `${title}|${body}`;
  if (sig !== _lastVakitNotifBody && (await hasOpenNotificationTag('ibadet-takip-vakit'))) {
    await sendSweetNotification(title, body, { silent: true, renotify: false });
  }
}

/**
 * Kullanıcının hemen görebilmesi için sıradaki vakte göre sade, net örnek bildirim üretir.
 */
export function buildSampleSweetReminder(cityName, districtName = '', customCoords = null) {
  const info = getNextPrayerCountdown(new Date(), cityName, districtName, customCoords);
  const [hh, mm, ss = 0] = info.countdownStr.split(':').map(Number);
  const minsLeft = Math.max(1, Math.ceil((hh * 3600 + mm * 60 + ss) / 60));
  const pack = SWEET_MESSAGES[info.next.key] || SWEET_MESSAGES.ogle;
  return {
    title: `${pack.icon} ${info.next.label} Vakti (${info.next.timeStr})`,
    body: `${formatDurationTR(minsLeft)} kaldı.`
  };
}

/**
 * Android / Masaüstü Kilit Ekranı Sabit Vakit Çubuğu (kullanıcının stüdyo widget düzeniyle senkron canlı bildirim).
 */
export async function updateLockScreenPrayerBar(settings, summary, state = null) {
  if (!settings?.lockScreenBar) return false;
  if (!(await hasNotificationPermission())) return false;

  const now = new Date();
  const info = getNextPrayerCountdown(now, settings.city, settings.district, settings.customCoords);
  const [hh, mm, ss = 0] = info.countdownStr.split(':').map(Number);
  const minsLeft = Math.max(1, Math.ceil((hh * 3600 + mm * 60 + ss) / 60));
  const slots = settings.widgetConfig?.slots || ['next_prayer', 'ring_prayer', 'ring_kaza'];

  const title = `${info.locationLabel} • ${info.next.label} ${info.next.timeStr} (${formatDurationTR(minsLeft)})`;

  const parts = [];
  for (const sid of slots) {
    if (sid === 'tahajjud') {
      const tInfo = getTahajjudInfo(now, settings.city, settings.district, settings.customCoords, settings.teheccutWakeMode || 'last_third');
      parts.push(`Seher ${tInfo.targetWakeStr}`);
    } else if (sid === 'ring_prayer' && summary) {
      parts.push(`${summary.todayDoneCount}/${summary.activeCount} Vakit`);
    } else if (sid === 'ring_kaza' && summary) {
      parts.push(`%${summary.prayerProgressPct} Kaza`);
    } else if (sid === 'ring_teheccut' && summary) {
      parts.push(`${summary.teheccutThisWeek || 0}/${summary.teheccutWeeklyGoal || 2} Seher`);
    } else if (sid === 'ring_zikir' && state) {
      const tz = state.zikir?.dailyTotals?.[getTodayStr()] || 0;
      parts.push(`${tz} Zikir`);
    } else if (sid === 'fast_hatim' && summary) {
      parts.push(`${summary.totalFastDebt || 0} gün oruç`);
    }
  }
  const body = parts.length > 0 ? parts.join(' • ') : `${formatDurationTR(minsLeft)} kaldı`;

  return sendSweetNotification(title, body, {
    tag: 'ibadet-takip-lockbar',
    silent: true,
    requireInteraction: true,
    renotify: false
  });
}

export async function clearLockScreenPrayerBar() {
  const nativeLn = getNativeLocalNotifications();
  if (nativeLn) {
    try {
      await nativeLn.cancel({ notifications: [{ id: getNativeNotifId('ibadet-takip-lockbar') }] });
    } catch {
      // sessiz geç
    }
    return;
  }
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.getNotifications) {
        const list = await reg.getNotifications({ tag: 'ibadet-takip-lockbar' });
        list.forEach((n) => n.close());
      }
    }
  } catch {
    // sessiz geç
  }
}

/**
 * Teheccüt için teşvik edici veya uyandırıcı bildirim gönderir.
 */
export async function sendTeheccutNotification(title, body, requireInteraction = false) {
  return sendSweetNotification(title, body, {
    tag: 'ibadet-takip-teheccut',
    vibrate: [180, 90, 220, 90, 260],
    requireInteraction
  });
}

/**
 * Her dakika çağrılır: Teheccüt aktifse akşam niyet/uyku, seher uyanış ve imsak son fırsat bildirimlerini gönderir.
 */
export function checkAndFireTeheccutReminder(settings, summary) {
  if (!settings?.teheccutEnabled) return;
  if (summary?.teheccutDoneTonight) return;

  const now = new Date();
  const nowMs = now.getTime();
  const info = getTahajjudInfo(
    now,
    settings.city,
    settings.district,
    settings.customCoords,
    settings.teheccutWakeMode || 'last_third'
  );
  const today = getTodayStr();
  const fired = getFiredMap();

  // 1) Akşam erken uyku & niyet hatırlatması
  if (settings.teheccutSleepReminder !== false) {
    const sleepDiffMin = (nowMs - info.suggestedSleepMs) / 60000;
    const sleepId = `${today}_teheccut_sleep`;
    if (sleepDiffMin >= 0 && sleepDiffMin <= 3 && !fired[sleepId]) {
      markFired(sleepId);
      const n = buildTeheccutNotification('sleep_prep', settings, summary);
      sendTeheccutNotification(n.title, n.body, false);
    }
  }

  // 2) Seçilen Teheccüt uyanış vakti çağrısı
  const wakeDiffMin = (nowMs - info.targetWakeMs) / 60000;
  const wakeId = `${today}_teheccut_wake`;
  if (wakeDiffMin >= 0 && wakeDiffMin <= 3 && !fired[wakeId]) {
    markFired(wakeId);
    const n = buildTeheccutNotification('wake_call', settings, summary);
    sendTeheccutNotification(n.title, n.body, true);
  }

  // 3) İmsak öncesi son 20 dakika teşvik çağrısı
  const imsakLeftMin = info.diffToImsakSec / 60;
  const lastId = `${today}_teheccut_last`;
  if (info.isInNight && imsakLeftMin >= 18 && imsakLeftMin <= 22 && !fired[lastId]) {
    markFired(lastId);
    const n = buildTeheccutNotification('last_chance', settings, summary);
    sendTeheccutNotification(n.title, n.body, false);
  }
}

export async function sendKuslukNotification(title, body, requireInteraction = false) {
  return sendSweetNotification(title, body, {
    tag: 'ibadet-takip-kusluk',
    vibrate: [140, 70, 180],
    requireInteraction
  });
}

/**
 * Her dakika çağrılır: Kuşluk (Duhâ) aktifse İşrak girişi, hedef Kuşluk saati ve kerahet öncesi son fırsat bildirimi gönderir.
 */
export function checkAndFireKuslukReminder(settings, summary) {
  if (!settings?.kuslukEnabled) return;
  if (summary?.kuslukDoneToday) return;

  const now = new Date();
  const nowMs = now.getTime();
  const info = getKuslukInfo(
    now,
    settings.city,
    settings.district,
    settings.customCoords,
    settings.kuslukWakeMode || 'optimal'
  );
  const today = getTodayStr();
  const fired = getFiredMap();

  const israkDiffMin = (nowMs - info.israkStartMs) / 60000;
  const israkId = `${today}_kusluk_israk`;
  if (israkDiffMin >= 0 && israkDiffMin <= 3 && !fired[israkId]) {
    markFired(israkId);
    const n = buildKuslukNotification('israk_enter', settings, summary);
    sendKuslukNotification(n.title, n.body, false);
  }

  const callDiffMin = (nowMs - info.targetWakeMs) / 60000;
  const callId = `${today}_kusluk_call`;
  if (callDiffMin >= 0 && callDiffMin <= 3 && !fired[callId]) {
    markFired(callId);
    const n = buildKuslukNotification('kusluk_call', settings, summary);
    sendKuslukNotification(n.title, n.body, true);
  }

  const endLeftMin = info.diffToEndSec / 60;
  const lastId = `${today}_kusluk_last`;
  if (info.isInKusluk && endLeftMin >= 18 && endLeftMin <= 22 && !fired[lastId]) {
    markFired(lastId);
    const n = buildKuslukNotification('kusluk_last', settings, summary);
    sendKuslukNotification(n.title, n.body, false);
  }
}
