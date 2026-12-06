import ExpoModulesCore
import AVFoundation
import Speech
import UIKit

private func voiceError(_ message: String) -> NSError {
  NSError(domain: "VoiceConversation", code: 1, userInfo: [NSLocalizedDescriptionKey: message])
}

// All state transitions run on the main queue. A generation prevents callbacks from
// old recognizers and permission dialogs from reactivating a closed conversation.
public final class VoiceConversationModule: Module {
  private var engine: AVAudioEngine?
  private var request: SFSpeechAudioBufferRecognitionRequest?
  private var recognition: SFSpeechRecognitionTask?
  private var player: AVAudioPlayerNode?
  private let media = ReplyPlayback()
  private var reading = false
  private var timer: Timer?
  private var silence: Timer?
  private var generation = 0
  private var text = ""
  private var active = false

  public func definition() -> ModuleDefinition {
    Name("VoiceConversation")
    Events("voice")
    AsyncFunction("start") { (promise: Promise) in
      self.close()
      let generation = self.generation
      SFSpeechRecognizer.requestAuthorization { status in
        AVAudioSession.sharedInstance().requestRecordPermission { allowed in
          DispatchQueue.main.async {
            guard self.generation == generation else { promise.resolve(false); return }
            guard status == .authorized && allowed else {
              promise.reject("VOICE_PERMISSION", "Bitte erlaube Mikrofon und Spracherkennung in den iPhone-Einstellungen."); return
            }
            do {
              self.active = true
              try self.listen()
              promise.resolve(true)
            } catch {
              self.close()
              promise.reject("VOICE_INPUT", error.localizedDescription)
            }
          }
        }
      }
    }.runOnQueue(.main)
    AsyncFunction("readAloud") { (text: String, encoded: String?) throws in
      self.close()
      try self.independentPlayback(encoded.flatMap { Data(base64Encoded: $0) }, text: text)
    }.runOnQueue(.main)
    AsyncFunction("play") { (encoded: String, text: String) throws in
      guard self.active else { throw voiceError("Das Sprachgespräch wurde beendet.") }
      guard !encoded.isEmpty, let bytes = Data(base64Encoded: encoded), bytes.count.isMultiple(of: 2) else {
        try self.independentPlayback(nil, text: text)
        return
      }
      guard let format = AVAudioFormat(standardFormatWithSampleRate: 24000, channels: 1), bytes.count >= 2,
            let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(bytes.count / 2)),
            let samples = buffer.floatChannelData?[0] else { throw voiceError("Die Sprachausgabe war leer.") }
      buffer.frameLength = buffer.frameCapacity
      bytes.withUnsafeBytes { (raw: UnsafeRawBufferPointer) in
        for index in 0..<Int(buffer.frameLength) {
          samples[index] = Float(raw.loadUnaligned(fromByteOffset: index * 2, as: Int16.self)) / 32768
        }
      }
      do { try self.listen(playback: buffer, spokenText: text, pcm: bytes) }
      catch { try self.independentPlayback(bytes, text: text) }
    }.runOnQueue(.main)
    AsyncFunction("listen") { self.resumeListening() }.runOnQueue(.main)
    AsyncFunction("pause") {
      self.stopInput()
      self.stopOutput()
    }.runOnQueue(.main)
    AsyncFunction("stop") { self.close() }.runOnQueue(.main)
    OnAppEntersBackground { DispatchQueue.main.async { self.close() } }
    OnDestroy { DispatchQueue.main.async { self.close() } }
  }

  private func independentPlayback(_ pcm: Data?, text: String) throws {
    stopOutput()
    stopInput()
    reading = true
    do {
      try media.start(pcm: pcm, text: text, level: { [weak self] value in
        self?.sendEvent("voice", ["level": value])
      }, finished: { [weak self] success in
        guard let self else { return }
        self.reading = false
        if !success {
          self.close()
          self.sendEvent("voice", ["error": "Die Wiedergabe wurde unterbrochen.", "reading": false])
        } else if self.active { self.resumeListening() }
        else {
          try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
          self.sendEvent("voice", ["reading": false])
        }
      })
      sendEvent("voice", active ? ["state": "speaking"] : ["reading": true])
    } catch { close(); throw error }
  }

  private func listen(playback: AVAudioPCMBuffer? = nil, spokenText: String = "", pcm: Data? = nil) throws {
    stopOutput()
    stopInput()
    guard active else { return }
    guard let recognizer = SFSpeechRecognizer(locale: Locale(identifier: "de-DE")),
          recognizer.isAvailable, recognizer.supportsOnDeviceRecognition else {
      throw voiceError("Die deutsche Spracherkennung auf diesem Gerät ist nicht verfügbar. Du kannst im Textchat weiterschreiben.")
    }
    let session = AVAudioSession.sharedInstance()
    try session.setCategory(.playAndRecord, mode: .voiceChat, options: [.defaultToSpeaker, .allowBluetoothHFP])
    try session.setActive(true)
    if session.currentRoute.outputs.contains(where: { $0.portType == .builtInReceiver }) {
      try session.overrideOutputAudioPort(.speaker)
    }
    let inputEngine = AVAudioEngine()
    let node = inputEngine.inputNode
    // Put microphone and playback in the same voice-processing graph so the
    // recognizer can hear interruptions without transcribing the speaker.
    try node.setVoiceProcessingEnabled(true)
    if #available(iOS 17.0, *) {
      node.voiceProcessingOtherAudioDuckingConfiguration = .init(enableAdvancedDucking: false, duckingLevel: .min)
    }
    if let playback {
      let output = AVAudioPlayerNode()
      inputEngine.attach(output)
      inputEngine.connect(output, to: inputEngine.mainMixerNode, format: playback.format)
      player = output
    }
    let format = node.outputFormat(forBus: 0)
    guard format.sampleRate > 0 && format.channelCount > 0 else { throw voiceError("Es ist kein Mikrofon verfügbar.") }
    let input = SFSpeechAudioBufferRecognitionRequest()
    input.shouldReportPartialResults = true
    input.requiresOnDeviceRecognition = true
    request = input
    engine = inputEngine
    text = ""
    node.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in input.append(buffer) }
    try inputEngine.start()
    let playbackStarted = ProcessInfo.processInfo.systemUptime
    if let playback, let output = player {
      output.scheduleBuffer(playback, completionCallbackType: .dataPlayedBack) { [weak self, weak output] _ in
        DispatchQueue.main.async {
          guard let self, let output, self.player === output else { return }
          self.resumeListening()
        }
      }
      output.play()
      sendEvent("voice", ["state": "speaking"])
      timer = Timer.scheduledTimer(withTimeInterval: 0.06, repeats: true) { [weak self] _ in
        guard let self, self.player === output else { return }
        guard let rendered = output.lastRenderTime, let moment = output.playerTime(forNodeTime: rendered),
              moment.sampleRate > 0, moment.sampleTime > 0, let samples = playback.floatChannelData?[0] else {
          if ProcessInfo.processInfo.systemUptime - playbackStarted > 1 {
            do { try self.independentPlayback(pcm, text: spokenText) }
            catch { self.sendEvent("voice", ["error": "Die Stimme konnte nicht abgespielt werden."]) }
          }
          return
        }
        let start = max(0, Int(Double(moment.sampleTime) * playback.format.sampleRate / moment.sampleRate))
        let end = min(start + 1024, Int(playback.frameLength))
        guard start < end else { return }
        var energy: Float = 0
        for index in start..<end { energy += samples[index] * samples[index] }
        let strength = min(1, sqrt(energy / Float(end - start)) * 4)
        self.sendEvent("voice", ["level": strength])
      }
    } else { sendEvent("voice", ["state": "listening"]) }
    recognition = recognizer.recognitionTask(with: input) { [weak self] result, error in
      DispatchQueue.main.async {
        guard let self, self.request === input, self.active else { return }
        if let result {
          let heard = result.bestTranscription.formattedString
          if self.player != nil {
            // Reject loudspeaker echo and spurious first hypotheses. Explicit
            // stop commands can still interrupt the reply with a single word.
            let words = Self.words(heard)
            let command = ["stopp", "stop", "halt", "warte"].contains(words)
            guard !words.isEmpty, command || (ProcessInfo.processInfo.systemUptime - playbackStarted > 0.45
                  && words.split(separator: " ").count >= 2 && !(" " + Self.words(spokenText) + " ").contains(" " + words + " "))
            else { return }
            self.stopOutput()
            self.sendEvent("voice", ["state": "listening"])
          }
          self.text = heard
          self.sendEvent("voice", ["partial": self.text])
          self.silence?.invalidate()
          if result.isFinal { self.finishInput(); return }
          self.silence = Timer.scheduledTimer(withTimeInterval: 1.45, repeats: false) { [weak self] _ in self?.finishInput() }
        } else if error != nil {
          // A silent microphone can time out during a long answer.
          if self.player != nil && self.text.isEmpty { return }
          if self.text.isEmpty {
            self.close()
            self.sendEvent("voice", ["error": "Spracherkennung beendet. Starte das Gespräch bei Bedarf erneut."])
          } else { self.finishInput() }
        }
      }
    }
  }

  private static func words(_ value: String) -> String {
    value.lowercased().split(whereSeparator: { !$0.isLetter && !$0.isNumber }).joined(separator: " ")
  }

  private func finishInput() {
    guard request != nil else { return }
    let transcript = text.trimmingCharacters(in: .whitespacesAndNewlines)
    stopInput()
    if transcript.isEmpty { resumeListening() }
    else { sendEvent("voice", ["utterance": transcript]) }
  }

  private func stopInput() {
    silence?.invalidate()
    silence = nil
    let previous = request
    request = nil
    if let engine {
      engine.stop()
      engine.inputNode.removeTap(onBus: 0)
    }
    engine = nil
    previous?.endAudio()
    recognition?.cancel()
    recognition = nil
  }

  private func stopOutput() {
    media.stop()
    reading = false
    timer?.invalidate()
    timer = nil
    let previous = player
    player = nil
    previous?.stop()
  }

  private func resumeListening() {
    guard active else { return }
    do { try listen() }
    catch {
      close()
      sendEvent("voice", ["error": error.localizedDescription])
    }
  }

  private func close() {
    generation += 1
    let wasActive = active || reading
    active = false
    stopInput()
    stopOutput()
    if wasActive { try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation) }
  }
}
