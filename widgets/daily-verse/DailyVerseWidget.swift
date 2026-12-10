import Foundation
import JavaScriptCore
import SwiftUI
import WidgetKit

private struct Reading {
  let reference: String
  let text: String
  let image: String?
  let url: URL
}

private struct Entry: TimelineEntry {
  let date: Date
  let reading: Reading?
}

private struct DailyPlan {
  let calendar: Calendar
  let preference: String
  private let selection: JSValue?

  init() {
    var civilCalendar = Calendar(identifier: .gregorian)
    civilCalendar.timeZone = .autoupdatingCurrent
    calendar = civilCalendar
    preference = WidgetCalendarPreference.read() ?? WidgetCalendarPreference.fallback
    let context = JSContext()
    if let url = Bundle.main.url(forResource: "DailyReadings", withExtension: "js"),
       let source = try? String(contentsOf: url, encoding: .utf8) {
      context?.evaluateScript(source, withSourceURL: url)
    }
    selection = context?.objectForKeyedSubscript("verseForDay")
  }

  func entry(at date: Date) -> Entry {
    let parts = calendar.dateComponents([.year, .month, .day], from: date)
    guard let year = parts.year, let month = parts.month, let day = parts.day,
          let record = selection?.call(withArguments: [year, month, day, preference])?.toDictionary(),
          let reference = record["ref"] as? String, let text = record["text"] as? String,
          let link = record["url"] as? String, let url = URL(string: link) else {
      return Entry(date: date, reading: nil)
    }
    return Entry(date: date, reading: Reading(reference: reference, text: text, image: record["image"] as? String, url: url))
  }
}

private struct VerseProvider: TimelineProvider {
  func placeholder(in context: Context) -> Entry { DailyPlan().entry(at: Date()) }

  func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) {
    completion(DailyPlan().entry(at: Date()))
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
    let plan = DailyPlan()
    let now = Date()
    let midnight = plan.calendar.startOfDay(for: now)
    let upcoming = (1...14).compactMap { plan.calendar.date(byAdding: .day, value: $0, to: midnight) }
    // WidgetKit can continue displaying the prepared days if it postpones the next refresh.
    let entries = [now] + upcoming
    completion(Timeline(entries: entries.map(plan.entry), policy: .after(upcoming.first ?? now.addingTimeInterval(3600))))
  }
}

private struct VerseView: View {
  let entry: Entry

  @ViewBuilder var body: some View {
    if #available(iOS 17.0, *) {
      content.containerBackground(for: .widget) { Color(uiColor: .systemBackground) }
    } else {
      content
    }
  }

  @Environment(\.widgetFamily) private var family

  @ViewBuilder private func artwork(_ reading: Reading, size: CGFloat) -> some View {
    if let name = reading.image,
       let bundle = Bundle.main.url(forResource: "VerseArt", withExtension: "bundle"),
       let image = UIImage(contentsOfFile: bundle.appendingPathComponent(name).path) {
      Image(uiImage: image).resizable().scaledToFill()
        .frame(width: size, height: size).clipped()
        .clipShape(RoundedRectangle(cornerRadius: family == .accessoryRectangular ? 4 : 9))
        .accessibilityHidden(true)
    }
  }

  private func words(_ reading: Reading) -> some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(verbatim: reading.reference).font(.caption.weight(.semibold)).lineLimit(1)
      Text(verbatim: reading.text).font(.system(family == .systemMedium ? .body : .caption, design: .serif))
        .lineLimit(family == .accessoryRectangular ? 2 : 4)
    }.frame(maxWidth: .infinity, alignment: .leading)
  }

  @ViewBuilder private var content: some View {
    Group {
      if let reading = entry.reading {
        if family == .systemSmall {
          VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 7) {
              artwork(reading, size: 48)
              Text(verbatim: reading.reference)
                .font(.caption.weight(.semibold))
                .lineLimit(3)
            }
            Text(verbatim: reading.text)
              .font(.system(.caption, design: .serif))
              .lineLimit(4)
          }
          .frame(maxWidth: .infinity, alignment: .leading)
        } else {
          HStack(spacing: family == .accessoryRectangular ? 5 : 12) {
            artwork(reading, size: family == .accessoryRectangular ? 38 : 92)
            words(reading)
          }
        }
      } else {
        Text("Tageslesung öffnen")
      }
    }.widgetURL(entry.reading?.url).accessibilityElement(children: .combine)
  }
}

@main
struct DailyVerseWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: WidgetCalendarPreference.kind, provider: VerseProvider()) { entry in
      VerseView(entry: entry)
    }
    .configurationDisplayName("Vers des Tages")
    .description("Die heutige Lesung und ihre Bibelstelle.")
    .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
  }
}
