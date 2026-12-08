package com.ibadettakip.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

/**
 * Android Ana Ekran & Kilit Ekranı Araç Takımı (AppWidgetProvider)
 * Kullanım: `npm run cap:add:android` sonrası `android/app/src/main/java/com/ibadettakip/app/` içine ekleyin.
 */
class PrayerWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        val prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE)
        val location = prefs.getString("widget_location", "İstanbul") ?: "İstanbul"
        val nextPrayer = prefs.getString("widget_next_prayer", "Öğle") ?: "Öğle"
        val nextTime = prefs.getString("widget_next_time", "13:01") ?: "13:01"
        val remaining = prefs.getString("widget_remaining", "Vakit yaklaşıyor") ?: ""

        for (appWidgetId in appWidgetIds) {
            val views = RemoteViews(context.packageName, R.layout.widget_prayer)
            views.setTextViewText(R.id.widget_location, location)
            views.setTextViewText(R.id.widget_prayer_name, "$nextPrayer • $nextTime")
            views.setTextViewText(R.id.widget_remaining, remaining)

            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val pendingIntent = PendingIntent.getActivity(
                    context,
                    0,
                    launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)
            }

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
