// Profesyonel Kimlik Doğrulama (Google ile Giriş + E-posta/Şifre) ve Bulut/Yerel Senkronizasyon

import { getFirebaseConfig } from './firebase-config.js';

const LOCAL_ACCOUNTS_KEY = 'ibadet_takip_local_accounts_v1';
const LOCAL_SESSION_KEY = 'ibadet_takip_local_session_v1';

async function hashPassword(str) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return btoa(unescape(encodeURIComponent(str)));
  }
}

function loadLocalAccounts() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ACCOUNTS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveLocalAccounts(map) {
  localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(map));
}

class AuthService {
  constructor() {
    this.user = null; // { uid, name, email, photoURL, provider: 'google' | 'password' | 'local', isCloud: boolean }
    this.isCloudReady = false;
    this.lastSyncedAt = null;
    this.syncStatus = 'idle'; // 'idle' | 'syncing' | 'synced' | 'error'
    this.listeners = new Set();

    // Firebase runtime refs
    this._fbAuth = null;
    this._fbDb = null;
    this._fbMod = null;
    this._syncDebounce = null;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    for (const fn of this.listeners) fn(this);
  }

  async init(onCloudDataLoaded) {
    this._onCloudDataLoaded = onCloudDataLoaded;
    const cfg = getFirebaseConfig();

    if (cfg) {
      try {
        const [appMod, authMod, fsMod] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js'),
          import('https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js')
        ]);

        const fbApp = appMod.getApps().length ? appMod.getApps()[0] : appMod.initializeApp(cfg);
        this._fbAuth = authMod.getAuth(fbApp);
        this._fbDb = fsMod.getFirestore(fbApp);
        this._fbMod = { authMod, fsMod };
        this.isCloudReady = true;

        authMod.onAuthStateChanged(this._fbAuth, async (fbUser) => {
          if (fbUser) {
            this.user = {
              uid: fbUser.uid,
              name: fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'Kullanıcı'),
              email: fbUser.email || '',
              photoURL: fbUser.photoURL || '',
              provider: fbUser.providerData?.[0]?.providerId === 'google.com' ? 'google' : 'password',
              isCloud: true
            };
            this._notify();
            await this.pullFromCloud();
          } else {
            this._restoreLocalSession();
            this._notify();
          }
        });
        this._notify();
        return;
      } catch (err) {
        console.warn('Firebase başlatılamadı, yerel hesap moduna geçiliyor:', err);
        this.isCloudReady = false;
      }
    }

    this._restoreLocalSession();
    this._notify();
  }

  _restoreLocalSession() {
    try {
      const raw = localStorage.getItem(LOCAL_SESSION_KEY);
      if (raw) {
        this.user = JSON.parse(raw);
      } else {
        this.user = null;
      }
    } catch {
      this.user = null;
    }
  }

  // --- GOOGLE İLE GİRİŞ ---
  async signInWithGoogle() {
    if (!this.isCloudReady || !this._fbAuth || !this._fbMod) {
      const err = new Error('FIREBASE_NOT_CONFIGURED');
      err.code = 'FIREBASE_NOT_CONFIGURED';
      throw err;
    }
    const { authMod } = this._fbMod;
    const provider = new authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await authMod.signInWithPopup(this._fbAuth, provider);
    } catch (e) {
      if (e?.code === 'auth/popup-blocked') {
        await authMod.signInWithRedirect(this._fbAuth, provider);
      } else {
        throw e;
      }
    }
  }

  // --- E-POSTA & ŞİFRE İLE HESAP OLUŞTUR ---
  async registerWithEmail({ name, email, password }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim() || cleanEmail.split('@')[0];
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Geçerli bir e-posta adresi girin.');
    if (!password || password.length < 6) throw new Error('Şifre en az 6 karakter olmalıdır.');

    if (this.isCloudReady && this._fbAuth && this._fbMod) {
      const { authMod } = this._fbMod;
      const cred = await authMod.createUserWithEmailAndPassword(this._fbAuth, cleanEmail, password);
      if (cleanName) {
        await authMod.updateProfile(cred.user, { displayName: cleanName });
      }
      this.user = {
        uid: cred.user.uid,
        name: cleanName,
        email: cleanEmail,
        photoURL: '',
        provider: 'password',
        isCloud: true
      };
      this._notify();
      return this.user;
    }

    // Yerel hesap oluşturma
    const accounts = loadLocalAccounts();
    if (accounts[cleanEmail]) {
      throw new Error('Bu e-posta adresiyle kayıtlı bir hesap zaten var.');
    }
    const passHash = await hashPassword(password);
    const newUser = {
      uid: `local_${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      photoURL: '',
      provider: 'local',
      isCloud: false
    };
    accounts[cleanEmail] = { ...newUser, passHash, createdAt: new Date().toISOString() };
    saveLocalAccounts(accounts);
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(newUser));
    this.user = newUser;
    this._notify();
    return newUser;
  }

  // --- E-POSTA & ŞİFRE İLE GİRİŞ ---
  async loginWithEmail({ email, password }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !password) throw new Error('E-posta ve şifre gereklidir.');

    if (this.isCloudReady && this._fbAuth && this._fbMod) {
      const { authMod } = this._fbMod;
      await authMod.signInWithEmailAndPassword(this._fbAuth, cleanEmail, password);
      return this.user;
    }

    const accounts = loadLocalAccounts();
    const acc = accounts[cleanEmail];
    if (!acc) throw new Error('Bu e-posta ile kayıtlı hesap bulunamadı.');
    const passHash = await hashPassword(password);
    if (acc.passHash !== passHash) throw new Error('Şifre hatalı.');

    const sessionUser = {
      uid: acc.uid,
      name: acc.name,
      email: acc.email,
      photoURL: '',
      provider: 'local',
      isCloud: false
    };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionUser));
    this.user = sessionUser;
    this._notify();
    return sessionUser;
  }

  // --- ÇIKIŞ YAP ---
  async logout() {
    if (this.isCloudReady && this._fbAuth && this._fbMod) {
      await this._fbMod.authMod.signOut(this._fbAuth);
    }
    localStorage.removeItem(LOCAL_SESSION_KEY);
    this.user = null;
    this.syncStatus = 'idle';
    this._notify();
  }

  // --- BULUT SENKRONİZASYON (FIRESTORE) ---
  scheduleCloudSave(appStateSnapshot) {
    if (!this.user?.isCloud || !this._fbDb || !this._fbMod) return;
    if (this._syncDebounce) clearTimeout(this._syncDebounce);
    this._syncDebounce = setTimeout(() => {
      this.pushToCloud(appStateSnapshot);
    }, 1500);
  }

  async pushToCloud(appStateSnapshot) {
    if (!this.user?.isCloud || !this._fbDb || !this._fbMod) return false;
    try {
      this.syncStatus = 'syncing';
      this._notify();
      const { fsMod } = this._fbMod;
      const ref = fsMod.doc(this._fbDb, 'users', this.user.uid);
      await fsMod.setDoc(
        ref,
        {
          profile: { name: this.user.name, email: this.user.email },
          data: appStateSnapshot,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
      this.lastSyncedAt = new Date().toISOString();
      this.syncStatus = 'synced';
      this._notify();
      return true;
    } catch (e) {
      console.error('Bulut kaydı başarısız:', e);
      this.syncStatus = 'error';
      this._notify();
      return false;
    }
  }

  async pullFromCloud() {
    if (!this.user?.isCloud || !this._fbDb || !this._fbMod) return false;
    try {
      this.syncStatus = 'syncing';
      this._notify();
      const { fsMod } = this._fbMod;
      const ref = fsMod.doc(this._fbDb, 'users', this.user.uid);
      const snap = await fsMod.getDoc(ref);
      if (snap.exists() && snap.data()?.data && typeof this._onCloudDataLoaded === 'function') {
        this._onCloudDataLoaded(snap.data().data);
      }
      this.lastSyncedAt = new Date().toISOString();
      this.syncStatus = 'synced';
      this._notify();
      return true;
    } catch (e) {
      console.error('Buluttan veri okunamadı:', e);
      this.syncStatus = 'error';
      this._notify();
      return false;
    }
  }

  getInitials() {
    const name = this.user?.name || '';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return 'İT';
  }
}

export const auth = new AuthService();
