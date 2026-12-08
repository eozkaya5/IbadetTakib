package com.ibadettakip.app

import android.app.WallpaperManager
import android.graphics.BitmapFactory
import android.os.Build
import android.util.Base64
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/**
 * Capacitor Yerel Duvar Kağıdı Köprüsü
 * AndroidManifest.xml içine <uses-permission android:name="android.permission.SET_WALLPAPER" /> ekleyin
 * ve MainActivity içinde registerPlugin(IbadetWallpaperPlugin.class) ile kaydedin.
 */
@CapacitorPlugin(name = "IbadetWallpaper")
class IbadetWallpaperPlugin : Plugin() {

    @PluginMethod
    fun setLockScreenWallpaper(call: PluginCall) {
        val base64 = call.getString("base64")
        if (base64.isNullOrEmpty()) {
            call.reject("base64 görsel verisi eksik.")
            return
        }

        try {
            val clean = base64.substringAfter("base64,", base64)
            val bytes = Base64.decode(clean, Base64.DEFAULT)
            val bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                ?: run {
                    call.reject("Görsel çözümlenemedi.")
                    return
                }

            val wm = WallpaperManager.getInstance(context)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                wm.setBitmap(bitmap, null, true, WallpaperManager.FLAG_LOCK)
            } else {
                wm.setBitmap(bitmap)
            }

            val ret = JSObject()
            ret.put("applied", true)
            call.resolve(ret)
        } catch (e: Exception) {
            call.reject("Duvar kağıdı uygulanamadı: ${e.message}")
        }
    }
}
