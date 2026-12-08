import WidgetKit
import SwiftUI

// iOS Kilit Ekranı & Ana Ekran Araç Takımı (WidgetKit)
// Kullanım: `npm run cap:add:ios` sonrası Xcode içinde
// File -> New -> Target -> Widget Extension ekleyip bu dosyayı kullanın.

struct PrayerEntry: TimelineEntry {
    let date: Date
    let location: String
    let nextPrayer: String
    let nextTime: String
    let progress: Double
    let doneCount: Int
    let totalCount: Int
}

struct IbadetTimelineProvider: TimelineProvider {
    func placeholder(in context: Context) -> PrayerEntry {
        PrayerEntry(
            date: Date(),
            location: "İstanbul / Küçükçekmece",
            nextPrayer: "Öğle",
            nextTime: "13:01",
            progress: 0.55,
            doneCount: 3,
            totalCount: 6
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (PrayerEntry) -> Void) {
        completion(loadSharedEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerEntry>) -> Void) {
        let entry = loadSharedEntry()
        let nextRefresh = Calendar.current.date(byAdding: .minute, value: 15, to: Date()) ?? Date()
        completion(Timeline(entries: [entry], policy: .after(nextRefresh)))
    }

    private func loadSharedEntry() -> PrayerEntry {
        let defaults = UserDefaults(suiteName: "group.com.ibadettakip.app")
        return PrayerEntry(
            date: Date(),
            location: defaults?.string(forKey: "widget_location") ?? "İstanbul",
            nextPrayer: defaults?.string(forKey: "widget_next_prayer") ?? "Öğle",
            nextTime: defaults?.string(forKey: "widget_next_time") ?? "13:01",
            progress: defaults?.double(forKey: "widget_progress") ?? 0.5,
            doneCount: defaults?.integer(forKey: "widget_done_count") ?? 0,
            totalCount: defaults?.integer(forKey: "widget_total_count") ?? 6
        )
    }
}

struct IbadetLockScreenWidgetView: View {
    @Environment(\.widgetFamily) var family
    var entry: PrayerEntry

    var body: some View {
        switch family {
        case .accessoryCircular:
            Gauge(value: entry.progress) {
                Text(entry.nextPrayer)
                    .font(.system(size: 9, weight: .semibold))
            } currentValueLabel: {
                Text(entry.nextTime)
                    .font(.system(size: 13, weight: .bold))
            }
            .gaugeStyle(.accessoryCircular)

        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 3) {
                Label(entry.location.uppercased(), systemImage: "moon.stars.fill")
                    .font(.system(size: 11, weight: .bold))
                    .lineLimit(1)
                HStack {
                    Text("\(entry.nextPrayer.uppercased()) • \(entry.nextTime)")
                        .font(.system(size: 13, weight: .heavy))
                    Spacer()
                    Text("\(entry.doneCount)/\(entry.totalCount)")
                        .font(.system(size: 11, weight: .semibold))
                }
                ProgressView(value: entry.progress)
            }

        case .accessoryInline:
            Text("\(entry.nextPrayer) \(entry.nextTime) • \(entry.location)")

        default:
            VStack(alignment: .leading, spacing: 6) {
                Text(entry.location)
                    .font(.caption.bold())
                    .foregroundColor(.yellow)
                Text("\(entry.nextPrayer) Vakti")
                    .font(.headline.bold())
                Text(entry.nextTime)
                    .font(.title.bold())
                ProgressView(value: entry.progress)
                    .tint(.yellow)
            }
            .padding()
            .containerBackground(Color(red: 0.055, green: 0.11, blue: 0.173), for: .widget)
        }
    }
}

@main
struct IbadetTakipWidget: Widget {
    let kind: String = "IbadetTakipWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: IbadetTimelineProvider()) { entry in
            IbadetLockScreenWidgetView(entry: entry)
        }
        .configurationDisplayName("İbadet Takip Vakitleri")
        .description("Kilit ekranında ve ana ekranda sıradaki namaz vaktini ve günlük takibi gösterir.")
        .supportedFamilies([
            .accessoryCircular,
            .accessoryRectangular,
            .accessoryInline,
            .systemSmall,
            .systemMedium
        ])
    }
}
