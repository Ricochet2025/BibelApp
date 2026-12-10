import AVFoundation

// Media playback is independent of speech recognition. This path also serves
// replays after the microphone session has already been closed.
final class ReplyPlayback: NSObject, AVAudioPlayerDelegate, AVSpeechSynthesizerDelegate {
  private var audio: AVAudioPlayer?
  private let speech = AVSpeechSynthesizer()
  private var utterance: AVSpeechUtterance?
  private var completion: ((Bool) -> Void)?
  private var meter: Timer?

  func start(recording: URL?, text: String, level: @escaping (Float) -> Void,
             finished: @escaping (Bool) -> Void) throws {
    stop()
    let session = AVAudioSession.sharedInstance()
    if session.category == .record || session.category == .playAndRecord { try session.setActive(false) }
    try session.setCategory(.playback, mode: .spokenAudio)
    try session.setActive(true)
    completion = finished
    if let recording {
      let output = try AVAudioPlayer(contentsOf: recording)
      audio = output
      output.delegate = self
      output.isMeteringEnabled = true
      guard output.prepareToPlay(), output.play() else {
        throw NSError(domain: "VoiceConversation", code: 2, userInfo: [NSLocalizedDescriptionKey: "Audio konnte nicht starten."])
      }
      meter = Timer.scheduledTimer(withTimeInterval: 0.06, repeats: true) { _ in
        output.updateMeters()
        level(min(1, pow(10, output.averagePower(forChannel: 0) / 35)))
      }
    } else {
      let phrase = AVSpeechUtterance(string: text)
      phrase.voice = AVSpeechSynthesisVoice.speechVoices().filter { $0.language == "de-DE" && $0.gender == .male }
        .max(by: { $0.quality.rawValue < $1.quality.rawValue }) ?? AVSpeechSynthesisVoice(language: "de-DE")
      phrase.rate = 0.47
      speech.usesApplicationAudioSession = true
      speech.delegate = self
      utterance = phrase
      speech.speak(phrase)
    }
  }

  func stop() {
    completion = nil
    meter?.invalidate()
    meter = nil
    audio?.stop()
    audio = nil
    utterance = nil
    if speech.isSpeaking { speech.stopSpeaking(at: .immediate) }
  }

  private func finish(_ success: Bool) {
    let callback = completion
    stop()
    callback?(success)
  }
  func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
    if audio === player { finish(flag) }
  }
  func audioPlayerDecodeErrorDidOccur(_ player: AVAudioPlayer, error: Error?) {
    if audio === player { finish(false) }
  }
  func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish phrase: AVSpeechUtterance) {
    if utterance === phrase { finish(true) }
  }
  func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel phrase: AVSpeechUtterance) {
    if utterance === phrase { finish(false) }
  }
}

// Each reply owns its original waveform for the lifetime of the chat.
final class ReplyRecordings {
  private let directory = FileManager.default.temporaryDirectory.appendingPathComponent("VoiceReplies", isDirectory: true)

  init() { clear() }

  func store(_ encoded: String) throws -> String {
    guard let pcm = Data(base64Encoded: encoded), !pcm.isEmpty, pcm.count.isMultiple(of: 2) else {
      throw invalidRecording()
    }
    try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
    let id = UUID().uuidString
    try Self.wave(pcm).write(to: url(for: id), options: [.atomic, .completeFileProtection])
    return id
  }

  func url(for id: String) throws -> URL {
    guard let uuid = UUID(uuidString: id) else { throw invalidRecording() }
    return directory.appendingPathComponent(uuid.uuidString).appendingPathExtension("wav")
  }

  private func invalidRecording() -> NSError {
    NSError(domain: "VoiceConversation", code: 3, userInfo: [NSLocalizedDescriptionKey: "Die KI-Aufnahme konnte nicht geöffnet werden."])
  }

  func clear() { try? FileManager.default.removeItem(at: directory) }

  private static func wave(_ pcm: Data) -> Data {
    var data = Data()
    func tag(_ label: String) { data.append(contentsOf: label.utf8) }
    func number<T: FixedWidthInteger>(_ value: T) {
      withUnsafeBytes(of: value.littleEndian) { data.append(contentsOf: $0) }
    }
    tag("RIFF"); number(UInt32(36 + pcm.count)); tag("WAVE"); tag("fmt "); number(UInt32(16))
    number(UInt16(1)); number(UInt16(1)); number(UInt32(24000)); number(UInt32(48000))
    number(UInt16(2)); number(UInt16(16)); tag("data"); number(UInt32(pcm.count)); data.append(pcm)
    return data
  }
}
