import ExpoModulesCore
import AVFoundation
import OSLog
import Speech
import UIKit

private func voiceError(_ message: String) -> NSError {
  NSError(domain: "VoiceConversation", code: 1, userInfo: [NSLocalizedDescriptionKey: message])
}

// All state transitions run on the main queue. A generation prevents callbacks from
// old recognizers and permission dialogs from reactivating a closed conversation.
public final class VoiceConversationModule: Module {
  private let logger = Logger(subsystem: "de.bibelapp.voice", category: "microphone")
  private var engine: AVAudioEngine?
  private var request: SFSpeechAudioBufferRecognitionRequest?
  private var recognition: SFSpeechRecognitionTask?
  private let recordings = ReplyRecordings()
  private let media = ReplyPlayback()
  private var reading = false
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
            self.active = true
            self.startListening(promise: promise)
          }
        }
      }
    }.runOnQueue(.main)
    AsyncFunction("keepRecording") { (encoded: String) throws -> String in
      try self.recordings.store(encoded)
    }.runOnQueue(.main)
    AsyncFunction("clearRecordings") { self.recordings.clear() }.runOnQueue(.main)
    AsyncFunction("readAloud") { (text: String, recording: String?) throws in
      self.close()
      try self.playReply(recording.map { try self.recordings.url(for: $0) }, text: text)
    }.runOnQueue(.main)
    AsyncFunction("play") { (recording: String) throws in
      guard self.active else { throw voiceError("Das Sprachgespräch wurde beendet.") }
      try self.playReply(self.recordings.url(for: recording), text: "")
    }.runOnQueue(.main)
    AsyncFunction("listen") { self.resumeListening() }.runOnQueue(.main)
    AsyncFunction("pause") {
      self.generation += 1
      self.stopInput()
      self.stopOutput()
    }.runOnQueue(.main)
    AsyncFunction("stop") { self.close() }.runOnQueue(.main)
    OnAppEntersBackground { DispatchQueue.main.async { self.close() } }
    OnDestroy { DispatchQueue.main.async { self.close() } }
  }

  private func playReply(_ recording: URL?, text: String) throws {
    stopOutput()
    stopInput()
    reading = true
    do {
      try media.start(recording: recording, text: text, level: { [weak self] value in
        self?.sendEvent("voice", ["level": value])
      }, finished: { [weak self] success in
        guard let self else { return }
        if !success {
          self.close()
          self.sendEvent("voice", ["error": "Die Wiedergabe wurde unterbrochen.", "reading": false])
        } else if self.active { self.resumeListening() }
        else {
          self.reading = false
          try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
          self.sendEvent("voice", ["reading": false])
        }
      })
      sendEvent("voice", active ? ["state": "speaking"] : ["reading": true])
    } catch { close(); throw error }
  }

  private func listen() throws {
    stopOutput()
    stopInput()
    guard active else { return }
    guard let recognizer = SFSpeechRecognizer(locale: Locale(identifier: "de-DE")),
          recognizer.isAvailable, recognizer.supportsOnDeviceRecognition else {
      throw voiceError("Die deutsche Spracherkennung auf diesem Gerät ist nicht verfügbar. Du kannst im Textchat weiterschreiben.")
    }
    let session = AVAudioSession.sharedInstance()
    // Replies use a separate playback session. Recognition only needs microphone input.
    if session.category == .playback { try session.setActive(false) }
    try session.setCategory(.record, mode: .default, options: [.allowBluetoothHFP])
    try session.setActive(true)
    let inputEngine = AVAudioEngine()
    let node = inputEngine.inputNode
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
    sendEvent("voice", ["state": "listening"])
    recognition = recognizer.recognitionTask(with: input) { [weak self] result, error in
      DispatchQueue.main.async {
        guard let self, self.request === input, self.active else { return }
        if let result {
          let heard = result.bestTranscription.formattedString
          self.text = heard
          self.sendEvent("voice", ["partial": self.text])
          self.silence?.invalidate()
          if result.isFinal { self.finishInput(); return }
          self.silence = Timer.scheduledTimer(withTimeInterval: 1.45, repeats: false) { [weak self] _ in self?.finishInput() }
        } else if error != nil {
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
    media.stop()
    reading = false
  }

  private func resumeListening() {
    guard active else { return }
    startListening()
  }

  private func startListening(promise: Promise? = nil) {
    generation += 1
    let token = generation
    func attempt(_ remaining: Int) {
      guard active, token == generation else { promise?.resolve(false); return }
      var message = "Öffne die Bibel-App im Vordergrund und tippe erneut auf Sprachchat."
      if UIApplication.shared.applicationState == .active {
        do {
          try listen()
          promise?.resolve(true)
          return
        } catch {
          let failure = error as NSError
          logger.error("Mikrofonstart: \(failure.domain, privacy: .public) / \(failure.code)")
          if failure.domain == "VoiceConversation" {
            finish(failure.localizedDescription)
            return
          }
          let busy = [AVAudioSession.ErrorCode.insufficientPriority, .cannotInterruptOthers, .siriIsRecording]
          let occupied = busy.contains { $0.rawValue == failure.code }
          message = occupied
            ? "Das Mikrofon ist gerade belegt. Beende gegebenenfalls den Anruf oder die Spracheingabe und tippe erneut auf Sprachchat."
            : "Das Mikrofon konnte nicht starten. Prüfe den Audioeingang deines iPhones und tippe erneut auf Sprachchat."
          stopInput()
          try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        }
      }
      // A permission sheet or a route change can briefly hold the audio session.
      if remaining > 0 {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { attempt(remaining - 1) }
      } else {
        finish(message)
      }
    }
    func finish(_ message: String) {
      close()
      if let promise { promise.reject("VOICE_INPUT", message) }
      else { sendEvent("voice", ["error": message]) }
    }
    attempt(4)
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
