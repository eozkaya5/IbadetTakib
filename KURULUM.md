# İbadet Takip — Android ve iOS Kurulum Rehberi

Bu proje hem **çevrimdışı çalışan mobil PWA (Progressive Web App)** hem de **Capacitor ile yerel Android (.apk/.aab) ve iOS (.ipa) uygulaması** olarak kurulabilecek şekilde hazırlanmıştır.

---

## Yöntem 1: En Hızlı Kurulum (Android & iOS — Mağaza Gerekmeden, 2 Dakikada)

Uygulamanın `www` klasörü tamamen statiktir ve çevrimdışı çalışır (`sw.js` + `manifest.webmanifest`).

1. **Ücretsiz HTTPS yayına alın** (birini seçin):
   - **Netlify Drop:** https://app.netlify.com/drop adresine gidin ve yalnızca `www` klasörünü sürükleyip bırakın. Size anında bir `https://...netlify.app` linki verir.
   - **GitHub Pages / Vercel / Cloudflare Pages:** `www` klasörünü yükleyin.
2. **Android Telefona Kurulum:**
   - Oluşan linki **Google Chrome** ile açın.
   - Ekranda çıkan **"Kur"** butonuna veya sağ üstteki **⋮ → Uygulamayı yükle** seçeneğine dokunun.
   - Uygulama kendi ikonuyla ana ekrana kurulur ve **internetsiz** çalışır.
3. **iPhone / iPad (iOS) Kurulum:**
   - Oluşan linki **Safari** ile açın.
   - Alt ortadaki **Paylaş (⬆)** simgesine dokunun → **"Ana Ekrana Ekle"** → **"Ekle"**.
   - Uygulama tam ekran, iOS durum çubuğu uyumlu ve **internetsiz** çalışır.

---

## Yöntem 2: Yerel Mağaza Paketi (Android APK / Google Play & iOS App Store)

Native Android `.apk`/`.aab` veya iOS `.ipa` çıktısı almak için bilgisayarınızda **Node.js (LTS)** kurulu olmalıdır.

### Android (.apk / .aab) Oluşturma
1. Proje klasöründe terminali açın:
   ```bash
   npm install
   npm run cap:add:android
   npm run cap:sync
   npm run cap:open:android
   ```
2. Açılan **Android Studio** penceresinde **Build → Build Bundle(s) / APK(s) → Build APK(s)** ile `.apk` dosyanızı oluşturup doğrudan Android telefonunuza kurabilirsiniz.

### iOS (.ipa / App Store) Oluşturma (macOS + Xcode gerekir)
```bash
npm install
npm run cap:add:ios
npm run cap:sync
npm run cap:open:ios
```
Açılan **Xcode** üzerinden kendi iPhone cihazınıza yükleyebilir veya App Store Connect'e gönderebilirsiniz.

---

## Veri Güvenliği
- Tüm namaz ve oruç kayıtlarınız yalnızca telefonunuzda yerel olarak saklanır (`localStorage`).
- **Ayarlar → Yedeği İndir** ile tüm verilerinizi `.json` dosyası olarak yedekleyebilir, yeni telefona geçerken **Yedek Yükle** ile aktarabilirsiniz.
