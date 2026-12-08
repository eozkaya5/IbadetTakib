// Kimlik Doğrulama (E-posta/Şifre) ve Bulut/Yerel Senkronizasyon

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

function friendlyAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Geçerli bir e-posta adresi girin.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-posta veya şifre hatalı. Henüz hesabınız yoksa "Hesap Oluştur" sekmesinden kayıt olun.';
    case 'auth/email-already-in-use':
      return 'Bu e-posta adresi zaten kayıtlı. "Giriş Yap" sekmesinden giriş yapabilirsiniz.';
    case 'auth/weak-password':
      return 'Şifre en az 6 karakter olmalıdır.';
    case 'auth/too-many-requests':
      return 'Çok fazla deneme yapıldı. Lütfen birkaç dakika bekleyip tekrar deneyin.';
    case 'auth/network-request-failed':
      return 'İnternet bağlantısı kurulamadı.';
    case 'auth/configuration-not-found':
    case 'auth/operation-not-allowed':
      return 'Bulut girişi henüz aktif değil; yerel hesap kullanılıyor.';
    default:
      return err?.message || 'Giriş işlemi tamamlanamadı.';
  }
}

class AuthService {
  constructor() {
    this.user = null; // { uid, name, email, photoURL, provider: 'password' | 'local', isCloud: boolean }
    this.isCloudReady = false;
    this.lastSyncedAt = null;
    this.syncStatus = 'idle'; // 'idle' | 'syncing' | 'synced' | 'error'
    this.listeners = new Set();

    this._fbAuth = null;
    this._fbDb = null;
    this._fbMod = null;
    this._initPromise = null;
    this._syncDebounce = null;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    for (const fn of this.listeners) fn(this);
  }

  init(onCloudDataLoaded) {
    this._onCloudDataLoaded = onCloudDataLoaded;
    this._initPromise = this._doInit();
    return this._initPromise;
  }

  async _doInit() {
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
              provider: 'password',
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
      this.user = raw ? JSON.parse(raw) : null;
    } catch {
      this.user = null;
    }
  }

  async _registerLocal({ name, email, password }) {
    const accounts = loadLocalAccounts();
    if (accounts[email]) {
      throw new Error('Bu e-posta adresiyle kayıtlı bir hesap zaten var. "Giriş Yap" sekmesini deneyin.');
    }
    const passHash = await hashPassword(password);
    const newUser = {
      uid: `local_${Date.now()}`,
      name,
      email,
      photoURL: '',
      provider: 'local',
      isCloud: false
    };
    accounts[email] = { ...newUser, passHash, createdAt: new Date().toISOString() };
    saveLocalAccounts(accounts);
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(newUser));
    this.user = newUser;
    this._notify();
    return newUser;
  }

  async _loginLocal({ email, password }) {
    const accounts = loadLocalAccounts();
    const acc = accounts[email];
    if (!acc) {
      throw new Error('Bu e-posta ile kayıtlı hesap bulunamadı. "Hesap Oluştur" sekmesinden kayıt olabilirsiniz.');
    }
    const passHash = await hashPassword(password);
    if (acc.passHash !== passHash) {
      throw new Error('Şifre hatalı.');
    }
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

  // --- E-POSTA & ŞİFRE İLE HESAP OLUŞTUR ---
  async registerWithEmail({ name, email, password }) {
    if (this._initPromise) await this._initPromise;
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim() || cleanEmail.split('@')[0];
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Geçerli bir e-posta adresi girin.');
    if (!password || password.length < 6) throw new Error('Şifre en az 6 karakter olmalıdır.');

    if (this.isCloudReady && this._fbAuth && this._fbMod) {
      try {
        const { authMod } = this._fbMod;
        const cred = await authMod.createUserWithEmailAndPassword(this._fbAuth, cleanEmail, password);
        if (cleanName) {
          await authMod.updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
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
      } catch (err) {
        const code = err?.code || '';
        // Firebase Console'da E-posta/Şifre henüz açılmamışsa veya internet yoksa yerel hesaba geç
        if (
          code === 'auth/configuration-not-found' ||
          code === 'auth/operation-not-allowed' ||
          code === 'auth/network-request-failed'
        ) {
          return this._registerLocal({ name: cleanName, email: cleanEmail, password });
        }
        throw new Error(friendlyAuthError(err));
      }
    }

    return this._registerLocal({ name: cleanName, email: cleanEmail, password });
  }

  // --- E-POSTA & ŞİFRE İLE GİRİŞ ---
  async loginWithEmail({ email, password }) {
    if (this._initPromise) await this._initPromise;
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Geçerli bir e-posta adresi girin.');
    if (!password) throw new Error('Lütfen şifrenizi girin.');

    if (this.isCloudReady && this._fbAuth && this._fbMod) {
      try {
        const { authMod } = this._fbMod;
        const cred = await authMod.signInWithEmailAndPassword(this._fbAuth, cleanEmail, password);
        this.user = {
          uid: cred.user.uid,
          name: cred.user.displayName || cleanEmail.split('@')[0],
          email: cred.user.email || cleanEmail,
          photoURL: cred.user.photoURL || '',
          provider: 'password',
          isCloud: true
        };
        this._notify();
        return this.user;
      } catch (err) {
        const code = err?.code || '';
        // Yerel hesap daha önce oluşturulmuşsa kontrol et
        const localAcc = loadLocalAccounts()[cleanEmail];
        if (localAcc) {
          const passHash = await hashPassword(password);
          if (localAcc.passHash === passHash) {
            // Bulut sağlayıcısı açıksa sessizce buluta taşımayı dene
            if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
              try {
                const { authMod } = this._fbMod;
                const cred = await authMod.createUserWithEmailAndPassword(this._fbAuth, cleanEmail, password);
                if (localAcc.name) {
                  await authMod.updateProfile(cred.user, { displayName: localAcc.name }).catch(() => {});
                }
                this.user = {
                  uid: cred.user.uid,
                  name: localAcc.name || cleanEmail.split('@')[0],
                  email: cleanEmail,
                  photoURL: '',
                  provider: 'password',
                  isCloud: true
                };
                this._notify();
                return this.user;
              } catch {
                // Taşıma yapılamazsa yerel oturumla giriş yap
              }
            }
            return this._loginLocal({ email: cleanEmail, password });
          }
        }
        if (
          code === 'auth/configuration-not-found' ||
          code === 'auth/operation-not-allowed' ||
          code === 'auth/network-request-failed'
        ) {
          return this._loginLocal({ email: cleanEmail, password });
        }
        throw new Error(friendlyAuthError(err));
      }
    }

    return this._loginLocal({ email: cleanEmail, password });
  }

  // --- ŞİFRE SIFIRLAMA ---
  async resetPassword(email) {
    if (this._initPromise) await this._initPromise;
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Şifre sıfırlama bağlantısı için önce e-posta adresinizi yazın.');
    }
    if (this.isCloudReady && this._fbAuth && this._fbMod) {
      try {
        await this._fbMod.authMod.sendPasswordResetEmail(this._fbAuth, cleanEmail);
        return true;
      } catch (err) {
        throw new Error(friendlyAuthError(err));
      }
    }
    throw new Error('Yerel hesaplarda şifre sıfırlama için bulut bağlantısı gerekir.');
  }

  // --- ÇIKIŞ YAP ---
  async logout() {
    if (this.isCloudReady && this._fbAuth && this._fbMod) {
      await this._fbMod.authMod.signOut(this._fbAuth).catch(() => {});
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
