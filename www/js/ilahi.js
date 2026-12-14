// İlahi Arama, Dinleme ve Çevrimdışı İndirme (Internet Archive Açık MP3 Arşivi)

export const ILAHI_COLLECTIONS = [
  {
    id: 'muziksiz',
    label: 'Müziksiz İlahiler',
    archiveId: 'muziksizilahiler',
    artist: 'Müziksiz İlahi Seçkisi'
  },
  {
    id: 'enguzel',
    label: 'En Güzel İlahiler',
    archiveId: 'EnGzelIlahiler',
    artist: 'Seçme İlahiler'
  },
  {
    id: 'abdurrahman',
    label: 'Abdurrahman Önül',
    archiveId: 'Radyoislam.comAbdurrahmanOnul-kapinaGeldim',
    artist: 'Abdurrahman Önül'
  },
  {
    id: 'hasandursun',
    label: 'Hasan Dursun',
    archiveId: 'HasanDursun-ismi_nur_efendim',
    artist: 'Hasan Dursun'
  },
  {
    id: 'sedatucan',
    label: 'Sedat Uçan',
    archiveId: 'UcakSedat',
    artist: 'Sedat Uçan'
  }
];

const ILAHI_META_CACHE = new Map();
const ILAHI_OFFLINE_BUCKET = 'ibadet-takip-ilahi-v1';

export function formatTrackDuration(sec = 0) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (!s) return '--:--';
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function formatTrackSizeMB(bytes = 0) {
  const b = Number(bytes) || 0;
  if (!b) return '';
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

function toTitleCaseTR(str) {
  return String(str || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1))
    .join(' ');
}

export function normalizeIlahiTitle(rawTitle, fileName, fallbackArtist = 'Tasavvuf & İlahi') {
  let base = (rawTitle || '').trim();
  if (!base || /Ã|Å|Þ|Ä/.test(base)) {
    base = String(fileName || '')
      .replace(/\.mp3$/i, '')
      .replace(/[_-]+/g, ' ');
  }
  base = base
    .replace(/ilahi(si(ni)?)?\s*(dinle|indir).*$/i, '')
    .replace(/ilahileri.*$/i, '')
    .replace(/mekkefm\.com|radyoislam\.com/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  // CamelCase bitişik dosya adlarını ayır
  if (!base.includes(' ') && base.length > 8) {
    base = base.replace(/([a-zığüşöç])([A-ZİĞÜŞÖÇ])/g, '$1 $2').trim();
  }

  return {
    title: toTitleCaseTR(base || 'İlahi'),
    artist: fallbackArtist
  };
}

function normalizeSearchTR(str) {
  return String(str || '')
    .toLocaleLowerCase('tr-TR')
    .replaceAll('â', 'a')
    .replaceAll('î', 'i')
    .replaceAll('û', 'u')
    .replaceAll('ş', 's')
    .replaceAll('ı', 'i')
    .replaceAll('ğ', 'g')
    .replaceAll('ü', 'u')
    .replaceAll('ö', 'o')
    .replaceAll('ç', 'c');
}

export async function fetchArchiveItemTracks(archiveId, fallbackArtist = 'İlahi Arşivi', limit = 30) {
  if (!archiveId) return [];
  if (ILAHI_META_CACHE.has(archiveId)) {
    return ILAHI_META_CACHE.get(archiveId).slice(0, limit);
  }

  const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(archiveId)}/files`);
  if (!res.ok) {
    throw new Error(`İlahi listesi alınamadı (${res.status}).`);
  }
  const json = await res.json();
  const files = Array.isArray(json?.result) ? json.result : [];
  const tracks = [];

  for (const f of files) {
    if (!f?.name || !/\.mp3$/i.test(f.name)) continue;
    const sizeBytes = Number(f.size) || 0;
    if (sizeBytes > 0 && sizeBytes < 80000) continue; // Çok küçük bozuk klipleri atla
    const meta = normalizeIlahiTitle(f.title, f.name, f.creator || fallbackArtist);
    const url = `https://archive.org/download/${encodeURIComponent(archiveId)}/${encodeURIComponent(f.name).replace(/%2F/g, '/')}`;
    tracks.push({
      id: `${archiveId}::${f.name}`,
      archiveId,
      fileName: f.name,
      title: meta.title,
      artist: meta.artist,
      durationSec: Number(f.length) || 0,
      sizeBytes,
      url
    });
    if (tracks.length >= 60) break;
  }

  ILAHI_META_CACHE.set(archiveId, tracks);
  return tracks.slice(0, limit);
}

export async function searchIlahisArchive(query) {
  const clean = String(query || '').trim();
  if (!clean) {
    return fetchArchiveItemTracks(ILAHI_COLLECTIONS[0].archiveId, ILAHI_COLLECTIONS[0].artist, 30);
  }

  // Önce tüm ön tanımlı koleksiyonlarda paralel arama yap (hızlı ve yüksek Türkçe doğruluk)
  const settledPresets = await Promise.allSettled(
    ILAHI_COLLECTIONS.map((c) => fetchArchiveItemTracks(c.archiveId, c.artist, 40))
  );
  const presetPool = [];
  for (const r of settledPresets) {
    if (r.status === 'fulfilled') presetPool.push(...r.value);
  }

  const tokens = normalizeSearchTR(clean).split(/\s+/).filter((t) => t.length >= 2);
  const presetMatches = presetPool.filter((tr) => {
    const hay = normalizeSearchTR(`${tr.title} ${tr.artist} ${tr.fileName}`);
    return tokens.every((tk) => hay.includes(tk));
  });

  // Archive.org genel araması (Türkçe ilahi/tasavvuf/salavat kapsamını genişlet)
  const qExpr = `(${clean}) AND (ilahi OR ilahiler OR tasavvuf OR salavat OR mevlid OR kaside OR "abdurrahman" OR "sedat") AND mediatype:(audio) -zaheer -ehsan -urdu`;
  const searchUrl =
    `https://archive.org/advancedsearch.php?q=${encodeURIComponent(qExpr)}` +
    `&fl[]=identifier,title,creator&sort[]=downloads+desc&rows=5&output=json`;

  let archiveTracks = [];
  try {
    const sRes = await fetch(searchUrl);
    if (sRes.ok) {
      const sJson = await sRes.json();
      const docs = sJson?.response?.docs || [];
      const docTracks = await Promise.allSettled(
        docs.slice(0, 4).map((d) =>
          fetchArchiveItemTracks(d.identifier, d.creator || d.title || 'İlahi Arşivi', 12)
        )
      );
      for (const dt of docTracks) {
        if (dt.status === 'fulfilled') archiveTracks.push(...dt.value);
      }
    }
  } catch {
    // Genel arama zaman aşımına uğrarsa yerel önizleme sonuçlarını koru
  }

  const combined = [...presetMatches];
  const seenIds = new Set(combined.map((t) => t.id));

  // Önce yeni arşivden direkt başlık eşleşmelerini ekle, sonra kalan ilgili kayıtları
  const archiveMatchedFirst = [
    ...archiveTracks.filter((tr) => {
      const hay = normalizeSearchTR(`${tr.title} ${tr.artist} ${tr.fileName}`);
      return tokens.some((tk) => hay.includes(tk));
    }),
    ...archiveTracks
  ];

  for (const tr of archiveMatchedFirst) {
    if (!seenIds.has(tr.id)) {
      seenIds.add(tr.id);
      combined.push(tr);
    }
    if (combined.length >= 45) break;
  }

  return combined;
}

export async function downloadIlahiTrack(track) {
  if (!track?.url) throw new Error('İndirilecek ses adresi bulunamadı.');

  const res = await fetch(track.url);
  if (!res.ok) {
    throw new Error(`Dosya indirilemedi (${res.status}).`);
  }
  const blob = await res.blob();

  // Çevrimdışı dinleme için Cache Storage'a kaydet
  if (typeof caches !== 'undefined') {
    try {
      const box = await caches.open(ILAHI_OFFLINE_BUCKET);
      await box.put(
        track.url,
        new Response(blob.slice(0), {
          headers: { 'Content-Type': blob.type || 'audio/mpeg' }
        })
      );
    } catch {
      // Depolama kotası doluysa yine de cihaza indirmeye devam et
    }
  }

  // Tarayıcı / telefon İndirilenler klasörüne MP3 olarak indir
  const safeName = `${String(track.title || 'ilahi')
    .replace(/[^\p{L}\p{N}\s_-]+/gu, '')
    .trim()
    .replace(/\s+/g, '_') || 'ilahi'}.mp3`;
  const objUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objUrl;
  a.download = safeName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(objUrl), 5000);

  return {
    id: track.id,
    title: track.title,
    artist: track.artist || 'İlahi',
    durationSec: track.durationSec || 0,
    sizeBytes: blob.size || track.sizeBytes || 0,
    url: track.url,
    downloadedAt: new Date().toISOString()
  };
}

export async function getOfflineIlahiPlaybackUrl(trackUrl) {
  if (!trackUrl || typeof caches === 'undefined') return null;
  try {
    const box = await caches.open(ILAHI_OFFLINE_BUCKET);
    const match = await box.match(trackUrl);
    if (!match) return null;
    const blob = await match.blob();
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function removeOfflineIlahiCache(trackUrl) {
  if (!trackUrl || typeof caches === 'undefined') return;
  try {
    const box = await caches.open(ILAHI_OFFLINE_BUCKET);
    await box.delete(trackUrl);
  } catch {
    // yoksay
  }
}
