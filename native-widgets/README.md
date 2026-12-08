# Android & iOS Kilit Ekranı ve Ana Ekran Araç Takımları (Widgets)

> **Önemli Bilgi:** Web/PWA uygulamaları (Safari veya Chrome'dan Ana Ekrana Ekle) telefonun işletim sistemi gereği doğrudan iOS `WidgetKit` veya Android `AppWidget` kilit ekranı araç takımı kaydedemez. Bunun için uygulamanın Capacitor ile derlenmiş **yerel (native) paketine** aşağıdaki hazır dosyaları eklemek gerekir.

## 1. iOS Kilit Ekranı Araç Takımı (WidgetKit)
1. `npm install && npm run cap:add:ios && npm run cap:open:ios` ile projeyi **Xcode**'da açın.
2. **File → New → Target → Widget Extension** seçin (ör. `IbadetTakipWidget`).
3. Oluşan Swift dosyasını [IbadetWidget.swift](./ios/IbadetWidget.swift) ile değiştirin.
4. Ana uygulama ve Widget Extension hedefinde **Signing & Capabilities → App Groups** ekleyip `group.com.ibadettakip.app` grubunu seçin.
5. Böylece iOS Kilit Ekranında **Duvar Kağıdını Özelleştir → Araç Takımı Ekle** menüsünde **İbadet Takip Vakitleri** (Dairesel, Dikdörtgen ve Satır içi) görünür.

## 2. Android Ana Ekran / Kilit Ekranı Araç Takımı & Tek Dokunuş Duvar Kağıdı
1. `npm install && npm run cap:add:android && npm run cap:open:android` ile projeyi **Android Studio**'da açın.
2. [PrayerWidgetProvider.kt](./android/PrayerWidgetProvider.kt) ve [IbadetWallpaperPlugin.kt](./android/IbadetWallpaperPlugin.kt) dosyalarını `android/app/src/main/java/com/ibadettakip/app/` klasörüne, [widget_prayer.xml](./android/widget_prayer.xml) dosyasını `res/layout/` klasörüne kopyalayın.
3. `AndroidManifest.xml` içine `<uses-permission android:name="android.permission.SET_WALLPAPER" />` izni ve `<receiver android:name=".PrayerWidgetProvider" ...>` kaydını ekleyin.
4. `MainActivity` içinde `registerPlugin(IbadetWallpaperPlugin::class.java)` kaydını eklediğinizde **"Kilit Ekranına Uygula"** butonu doğrudan sistem kilit ekranı duvar kağıdını günceller.

## 3. Hemen Bugün Kullanabileceğiniz Seçenekler (Derleme Gerektirmez)
- **Uygulama İçi → Diğer → Araç Takımı & Duvar Kağıdı:** Kilit ekranı duvar kağıdınız için (isterseniz kendi fotoğrafınızla) vakit araç takımlarının yerleştirildiği yüksek çözünürlüklü **1170×2532 Kilit Ekranı Duvar Kağıdı** oluşturup telefonunuza indirebilirsiniz.
- **Android Kilit Ekranı Sabit Vakit Çubuğu:** Ayarlardan açtığınızda Android kilit ekranınızda ve bildirim çubuğunuzda sıradaki namaz vaktini ve kalan süreyi sürekli gösterir.
