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
    AsyncFunction("play") { (encoded: String) throws in
      guard self.active, let bytes = Data(base64Encoded: encoded) else { return }
      guard let format = AVAudioFormat(standardFormatWithSampleRate: 24000, channels: 1), bytes.count >= 2,
            let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(bytes.count / 2)),
            let samples = buffer.floatChannelData?[0] else { throw voiceError("Die Sprachausgabe war leer.") }
      buffer.frameLength = buffer.frameCapacity
      bytes.withUnsafeBytes { (raw: UnsafeRawBufferPointer) in
        for index in 0..<Int(buffer.frameLength) {
          samples[index] = Float(raw.loadUnaligned(fromByteOffset: index * 2, as: Int16.self)) / 32768
        }
      }
      try self.listen(playback: buffer)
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

  private func listen(playback: AVAudioPCMBuffer? = nil) throws {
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
        guard let self, let rendered = output.lastRenderTime, let moment = output.playerTime(forNodeTime: rendered),
              let samples = playback.floatChannelData?[0] else { return }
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
          if self.player != nil && result.bestTranscription.formattedString.isEmpty { return }
          self.text = result.bestTranscription.formattedString
          if self.player != nil && !self.text.isEmpty {
            self.stopOutput()
            self.sendEvent("voice", ["state": "listening"])
          }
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
    let wasActive = active
    active = false
    stopInput()
    stopOutput()
    if wasActive { try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation) }
  }
}
