import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const platformFlagIndex = args.indexOf('--platform');
const requestedPlatform = platformFlagIndex >= 0 ? args[platformFlagIndex + 1] : 'all';

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const capCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'capacitor.config.json'), 'utf8'));
const appVersion = pkg.version || '1.0.0';
const appId = capCfg.appId || 'com.elif.ibadettakibi';
const appPackagePath = appId.replace(/\./g, '/');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeIfChanged(filePath, content) {
  ensureDir(path.dirname(filePath));
  if (fs.existsSync(filePath) && fs.readFileSync(filePath, 'utf8') === content) return;
  fs.writeFileSync(filePath, content, 'utf8');
}

const IBADET_WALLPAPER_PLUGIN_JAVA = `package ${appId};

import android.app.WallpaperManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "IbadetWallpaper")
public class IbadetWallpaperPlugin extends Plugin {

    @PluginMethod
    public void setLockScreenWallpaper(PluginCall call) {
        String base64 = call.getString("base64");
        if (base64 == null || base64.isEmpty()) {
            call.reject("base64 gorsel verisi eksik.");
            return;
        }

        try {
            int marker = base64.indexOf("base64,");
            String clean = marker >= 0 ? base64.substring(marker + 7) : base64;
            byte[] bytes = Base64.decode(clean, Base64.DEFAULT);
            Bitmap bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
            if (bitmap == null) {
                call.reject("Gorsel cozumlenemedi.");
                return;
            }

            WallpaperManager wm = WallpaperManager.getInstance(getContext());
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                wm.setBitmap(bitmap, null, true, WallpaperManager.FLAG_LOCK);
            } else {
                wm.setBitmap(bitmap);
            }

            JSObject ret = new JSObject();
            ret.put("applied", true);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Duvar kagidi uygulanamadi: " + e.getMessage());
        }
    }
}
`;

const PRAYER_WIDGET_PROVIDER_JAVA = `package ${appId};

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class PrayerWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        String location = prefs.getString("widget_location", "Istanbul");
        String nextPrayer = prefs.getString("widget_next_prayer", "Ogle");
        String nextTime = prefs.getString("widget_next_time", "13:01");
        String remaining = prefs.getString("widget_remaining", "Vakit yaklasiyor");

        for (int appWidgetId : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_prayer);
            views.setTextViewText(R.id.widget_location, location != null ? location : "Istanbul");
            views.setTextViewText(R.id.widget_prayer_name, (nextPrayer != null ? nextPrayer : "Ogle") + " • " + (nextTime != null ? nextTime : "13:01"));
            views.setTextViewText(R.id.widget_remaining, remaining != null ? remaining : "");

            Intent launchIntent = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
            if (launchIntent != null) {
                PendingIntent pendingIntent = PendingIntent.getActivity(
                    context,
                    0,
                    launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );
                views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);
            }

            appWidgetManager.updateAppWidget(appWidgetId, views);
        }
    }
}
`;

const PRAYER_WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="180dp"
    android:minHeight="64dp"
    android:targetCellWidth="3"
    android:targetCellHeight="1"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/widget_prayer"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen|keyguard" />
`;

const MAIN_ACTIVITY_JAVA = `package ${appId};

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(IbadetWallpaperPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`;

function setupAndroid() {
  const androidDir = path.join(ROOT, 'android');
  if (!fs.existsSync(androidDir)) {
    console.log('[setup-native] android/ klasoru bulunamadi, atlaniyor.');
    return;
  }

  const javaPkgDir = path.join(androidDir, 'app/src/main/java', appPackagePath);
  writeIfChanged(path.join(javaPkgDir, 'IbadetWallpaperPlugin.java'), IBADET_WALLPAPER_PLUGIN_JAVA);
  writeIfChanged(path.join(javaPkgDir, 'PrayerWidgetProvider.java'), PRAYER_WIDGET_PROVIDER_JAVA);
  writeIfChanged(path.join(javaPkgDir, 'MainActivity.java'), MAIN_ACTIVITY_JAVA);

  const widgetLayoutSrc = path.join(ROOT, 'native-widgets/android/widget_prayer.xml');
  if (fs.existsSync(widgetLayoutSrc)) {
    const layoutXml = fs.readFileSync(widgetLayoutSrc, 'utf8');
    writeIfChanged(path.join(androidDir, 'app/src/main/res/layout/widget_prayer.xml'), layoutXml);
  }
  writeIfChanged(path.join(androidDir, 'app/src/main/res/xml/prayer_widget_info.xml'), PRAYER_WIDGET_INFO_XML);

  // AndroidManifest.xml izin ve widget receiver kayitlari
  const manifestPath = path.join(androidDir, 'app/src/main/AndroidManifest.xml');
  if (fs.existsSync(manifestPath)) {
    let manifest = fs.readFileSync(manifestPath, 'utf8');

    const permissions = [
      '<uses-permission android:name="android.permission.SET_WALLPAPER" />',
      '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />'
    ];
    for (const perm of permissions) {
      if (!manifest.includes(perm)) {
        manifest = manifest.replace('<application', `    ${perm}\n\n    <application`);
      }
    }

    if (!manifest.includes('PrayerWidgetProvider')) {
      const receiverBlock = `        <receiver
            android:name=".PrayerWidgetProvider"
            android:exported="true">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/prayer_widget_info" />
        </receiver>\n    </application>`;
      manifest = manifest.replace('</application>', receiverBlock);
    }

    fs.writeFileSync(manifestPath, manifest, 'utf8');
  }

  // app/build.gradle surum ve opsiyonel release imzalama ayarlari
  const appGradlePath = path.join(androidDir, 'app/build.gradle');
  if (fs.existsSync(appGradlePath)) {
    let gradle = fs.readFileSync(appGradlePath, 'utf8');

    gradle = gradle.replace(
      /versionCode\s+\d+/,
      'versionCode (System.getenv("ANDROID_VERSION_CODE") ?: "1").toInteger()'
    );
    gradle = gradle.replace(
      /versionName\s+"[^"]+"/,
      `versionName (System.getenv("ANDROID_VERSION_NAME") ?: "${appVersion}")`
    );

    if (!gradle.includes('ANDROID_KEYSTORE_PATH')) {
      gradle = gradle.replace(
        /buildTypes\s*\{\s*\r?\n\s*release\s*\{/,
        `signingConfigs {
        release {
            def storePath = System.getenv("ANDROID_KEYSTORE_PATH")
            if (storePath) {
                storeFile file(storePath)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
    }
    buildTypes {
        release {
            if (System.getenv("ANDROID_KEYSTORE_PATH")) {
                signingConfig signingConfigs.release
            }`
      );
    }

    fs.writeFileSync(appGradlePath, gradle, 'utf8');
  }

  console.log('[setup-native] Android yerel yapilandirmasi tamamlandi.');
}

function upsertPlistKey(plist, key, valueXml) {
  const keyPattern = new RegExp(`<key>${key}<\\/key>\\s*<(?:string|true|false)[^>]*\\/?>|<key>${key}<\\/key>\\s*<string>[\\s\\S]*?<\\/string>`);
  if (keyPattern.test(plist)) {
    return plist.replace(keyPattern, `<key>${key}</key>\n\t${valueXml}`);
  }
  return plist.replace('</dict>', `\t<key>${key}</key>\n\t${valueXml}\n</dict>`);
}

function setupIos() {
  const iosDir = path.join(ROOT, 'ios');
  if (!fs.existsSync(iosDir)) {
    console.log('[setup-native] ios/ klasoru bulunamadi, atlaniyor.');
    return;
  }

  const infoPlistPath = path.join(iosDir, 'App/App/Info.plist');
  if (fs.existsSync(infoPlistPath)) {
    let plist = fs.readFileSync(infoPlistPath, 'utf8');
    plist = upsertPlistKey(plist, 'CFBundleDisplayName', '<string>İbadet Takip</string>');
    plist = upsertPlistKey(plist, 'ITSAppUsesNonExemptEncryption', '<false/>');
    plist = upsertPlistKey(
      plist,
      'NSPhotoLibraryAddUsageDescription',
      '<string>Kilit ekranı duvar kağıdını fotoğraf arşivinize kaydetmek için izin gerekir.</string>'
    );
    plist = upsertPlistKey(
      plist,
      'NSLocationWhenInUseUsageDescription',
      '<string>Bulunduğunuz şehre göre namaz vakitlerini seçebilmeniz için konum bilgisi kullanılır.</string>'
    );
    fs.writeFileSync(infoPlistPath, plist, 'utf8');
  }

  console.log('[setup-native] iOS Info.plist yapilandirmasi tamamlandi.');
}

if (requestedPlatform === 'all' || requestedPlatform === 'android') {
  setupAndroid();
}
if (requestedPlatform === 'all' || requestedPlatform === 'ios') {
  setupIos();
}
