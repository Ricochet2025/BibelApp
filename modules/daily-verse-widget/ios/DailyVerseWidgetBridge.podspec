Pod::Spec.new do |s|
  s.name = 'DailyVerseWidgetBridge'
  s.version = '1.0.0'
  s.summary = 'Local calendar preference for the daily verse Lock Screen widget'
  s.author = 'Bibel-App'
  s.license = 'MIT'
  s.homepage = 'https://github.com/Ricochet2025/BibelApp'
  s.source = { :git => s.homepage + '.git' }
  s.platform = :ios, '16.4'
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '*.swift'
  s.frameworks = 'WidgetKit', 'Security'
end
