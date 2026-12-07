// Firebase Bulut Senkronizasyon & Google ile Giriş Yapılandırması
// Ücretsiz Firebase projenizi https://console.firebase.google.com adresinden oluşturup
// Web App ayarlarındaki değerleri aşağıya yapıştırdığınızda Google ile Giriş ve
// gerçek zamanlı bulut yedekleme (Firestore) otomatik olarak aktif olur.

export const DEFAULT_FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: ''
};

const CUSTOM_CFG_KEY = 'ibadet_takip_firebase_cfg_v1';

export function getFirebaseConfig() {
  try {
    const saved = localStorage.getItem(CUSTOM_CFG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.apiKey && parsed?.projectId) return parsed;
    }
  } catch {
    // sessiz geç
  }
  if (DEFAULT_FIREBASE_CONFIG.apiKey && DEFAULT_FIREBASE_CONFIG.projectId) {
    return DEFAULT_FIREBASE_CONFIG;
  }
  return null;
}

export function saveCustomFirebaseConfig(cfg) {
  if (!cfg || !cfg.apiKey || !cfg.projectId) {
    throw new Error('apiKey ve projectId alanları zorunludur.');
  }
  localStorage.setItem(CUSTOM_CFG_KEY, JSON.stringify(cfg));
}

export function clearCustomFirebaseConfig() {
  localStorage.removeItem(CUSTOM_CFG_KEY);
}
