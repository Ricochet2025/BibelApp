import Foundation
import Security

// This dedicated group contains only the calendar choice. The app's default keychain
// (including credentials from other modules) isn't shared with the extension.
enum WidgetCalendarPreference {
  static let kind = "DailyVerseWidget"
  static let fallback = "western"

  private static var query: [String: Any]? {
    guard let group = Bundle.main.object(forInfoDictionaryKey: "VerseCalendarKeychainGroup") as? String else { return nil }
    return [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrAccessGroup as String: group,
      kSecAttrService as String: "daily-verse-widget",
      kSecAttrAccount as String: "calendar"
    ]
  }

  static func read() -> String? {
    guard var query else { return nil }
    query[kSecReturnData as String] = true
    var item: CFTypeRef?
    guard SecItemCopyMatching(query as CFDictionary, &item) == errSecSuccess,
          let data = item as? Data else { return nil }
    return String(data: data, encoding: .utf8)
  }

  static func store(_ calendar: String) throws -> Bool {
    guard ["western", "orthodox", "none"].contains(calendar), var query else { return false }
    if read() == calendar { return false }
    let data = Data(calendar.utf8)
    var status = SecItemUpdate(query as CFDictionary, [kSecValueData as String: data] as CFDictionary)
    if status == errSecItemNotFound {
      query[kSecValueData as String] = data
      query[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
      status = SecItemAdd(query as CFDictionary, nil)
    }
    guard status == errSecSuccess else { throw NSError(domain: NSOSStatusErrorDomain, code: Int(status)) }
    return true
  }
}
