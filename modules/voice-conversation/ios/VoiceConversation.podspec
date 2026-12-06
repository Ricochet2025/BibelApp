Pod::Spec.new do |s|
  s.name = 'VoiceConversation'
  s.version = '1.0.0'
  s.summary = 'On-device German speech recognition and metered voice playback'
  s.author = 'Bibel-App'
  s.license = 'MIT'
  s.homepage = 'https://github.com/Ricochet2025/BibelApp'
  s.source = { :git => s.homepage + '.git' }
  s.platform = :ios, '16.4'
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '*.swift'
  s.frameworks = 'Speech', 'AVFoundation'
end
