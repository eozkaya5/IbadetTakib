# İbadet Takip — Android (Google Play) & iOS (App Store / TestFlight) Yayınlama ve Kurulum Rehberi

Bu proje **Capacitor 6** ile hem **yerel Android (`.apk` / `.aab`)** hem **yerel iOS (`.ipa`)** hem de **çevrimdışı PWA** olarak çalışacak şekilde yapılandırılmıştır.

* **Uygulama Kimliği (Package / Bundle ID):** `com.ibadettakip.app`
* **Uygulama Adı:** `İbadet Takip`

---

## Yöntem 1: GitHub Actions ile Otomatik Bulut Derleme (Windows'tan Android + iOS Paket Alma)

Bu bilgisayarda Android Studio veya Mac/Xcode kurulu olmasa bile, GitHub üzerindeki hazır [build-mobile.yml](./.github/workflows/build-mobile.yml) iş akışı sayesinde tek tıkla hem Android hem iOS paketleri oluşturabilirsiniz.

### Adım 1: Değişiklikleri GitHub Deposuna Gönderin
1. Bilgisayarınıza **GitHub Desktop** (veya **Git for Windows**) kurun ve `https://github.com/eozkaya5/IbadetTakib` deposunu açın.
2. Yapılan değişiklikleri commit edip `main` dalına **Push** edin.

### Adım 2: Paketleri İndirin (Test APK & Test IPA)
1. GitHub deponuzda üst menüden **Actions** sekmesine girin.
2. Soldan **Android & iOS Uygulama Derle (APK / AAB / IPA)** akışını seçin (push sonrası otomatik başlar, isterseniz **Run workflow** ile manuel de başlatabilirsiniz).
3. İşlem tamamlandığında sayfanın en altındaki **Artifacts** bölümünden şu dosyaları indirin:
   - **`ibadet-takip-android`:**
     - `ibadet-takip-v1.0.0-test.apk` → Android telefonunuza doğrudan indirip kurabileceğiniz test uygulaması.
     - `ibadet-takip-v1.0.0-playstore-unsigned.aab` → Google Play paketi (imzalama anahtarı eklendiğinde `-signed.aab` olarak çıkar).
   - **`ibadet-takip-ios`:**
     - `ibadet-takip-v1.0.0-unsigned-test.ipa` → Xcode Release derlemesi (kendi iPhone'unuzda test etmek için bilgisayarınızdan **Sideloadly** veya **AltStore** ile ücretsiz Apple ID kullanarak yükleyebilirsiniz).

---

## Yöntem 2: Geliştirici Hesapları Açıldığında Mağazalara Yayınlama

### A. Google Play Console (Tek Seferlik \$25)
1. **İmzalama Anahtarı (Keystore) Oluşturun:**
   ```bash
   keytool -genkey -v -keystore ibadet-takip-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias ibadettakip
   ```
2. Oluşan `.jks` dosyasını Base64 metne çevirin (PowerShell):
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("ibadet-takip-release.jks")) | Set-Clipboard
   ```
3. GitHub deponuzda **Settings → Secrets and variables → Actions → New repository secret** yolundan şu 4 değeri ekleyin:
   - `ANDROID_KEYSTORE_BASE64`
   - `ANDROID_KEYSTORE_PASSWORD`
   - `ANDROID_KEY_ALIAS` (`ibadettakip`)
   - `ANDROID_KEY_PASSWORD`
4. Workflow'u tekrar çalıştırdığınızda `ibadet-takip-v...-playstore-signed.aab` dosyanız otomatik üretilir.
5. **Google Play Console**'da yeni uygulama oluşturup `.aab` dosyasını, [feature-graphic-1024x500.png](./play-store/feature-graphic-1024x500.png) görselini ve GitHub Pages üzerinden yayınlanan `privacy.html` gizlilik politikası bağlantısını ekleyin.

### B. Apple App Store Connect & TestFlight (Yıllık \$99)
1. Apple Developer hesabınızdan **iOS Distribution Certificate (`.p12`)** ve `com.ibadettakip.app` App ID için **App Store Provisioning Profile (`.mobileprovision`)** oluşturun.
2. GitHub Secrets içine şu bilgileri ekleyin:
   - `APPLE_CERT_BASE64`, `APPLE_CERT_PASSWORD`
   - `APPLE_PROVISIONING_PROFILE_BASE64`
   - *(Opsiyonel — doğrudan TestFlight'a otomatik göndermek için)* `ASC_API_KEY_ID`, `ASC_API_ISSUER_ID`, `ASC_API_KEY_BASE64`
3. Workflow çalıştırıldığında imzalı `.ipa` dosyası üretilir ve API anahtarları tanımlıysa otomatik olarak **TestFlight**'a yüklenir.

> **App Store İnceleme Notu:** Uygulama içi giriş ekranında E-posta/Şifre ve yerel yedekleme sorunsuz çalışır. Uygulama içinde gömülü WebView üzerinden Google ile Giriş bazı cihazlarda Google politikası gereği kısıtlanabilir; App Store incelemesi öncesinde Google ile Giriş butonunu korumak isterseniz Apple Kural 4.8 gereği **Sign in with Apple** eklemeniz gerekir (veya mağaza sürümünde yalnızca E-posta/Şifre + Yerel Yedekleme kullanabilirsiniz).

---

## Yöntem 3: Mağaza Gerekmeden Anında Kurulum (PWA)

Herhangi bir mağaza veya derleme olmadan [pages.yml](./.github/workflows/pages.yml) ile GitHub Pages üzerinden yayınlanan bağlantıyı:
- **Android Chrome:** Sağ üst **⋮ → Uygulamayı yükle**
- **iPhone Safari:** Alt **Paylaş (⬆) → Ana Ekrana Ekle**
seçenekleriyle internetsiz tam ekran uygulama olarak telefonunuza kurabilirsiniz.

---

## Yerel Kurulum (Geliştiriciler İçin)

Bilgisayarınızda Node.js 20+, Java 17 ve Android Studio (veya Mac'te Xcode) kuruluysa:
```bash
npm install
npm run cap:add:android
npm run cap:setup:android
npm run cap:assets
npm run cap:sync
npm run cap:open:android
```
iOS için (macOS + Xcode gerekir):
```bash
npm install
npm run cap:add:ios
npm run cap:setup:ios
npm run cap:assets
npm run cap:sync
npm run cap:open:ios
```
