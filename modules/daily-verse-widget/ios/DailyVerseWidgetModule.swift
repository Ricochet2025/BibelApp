import ExpoModulesCore
import WidgetKit

public final class DailyVerseWidgetModule: Module {
  public func definition() -> ModuleDefinition {
    Name("DailyVerseWidgetBridge")
    AsyncFunction("setCalendar") { (calendar: String) throws in
      if try WidgetCalendarPreference.store(calendar) {
        WidgetCenter.shared.reloadTimelines(ofKind: WidgetCalendarPreference.kind)
      }
    }
  }
}
