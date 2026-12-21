import AVFoundation
import ExpoModulesCore
import Foundation

#if canImport(AlarmKit)
import AlarmKit
import AppIntents
import SwiftUI
#endif

/// AlarmKit (iOS 26+) rings like the Clock app: full screen, even in silent mode or with a Focus on.
/// On older iOS versions every function is a no-op and JS falls back to notifications.
public final class DeboutAlarmModule: Module {
  /// Plays a ringtone in the picker (onboarding and settings).
  private var previewPlayer: AVAudioPlayer?

  public func definition() -> ModuleDefinition {
    Name("DeboutAlarm")

    // The sleep activity's push token, for the server that moves the marmot during the night.
    Events("onSleepActivityToken")

    Function("isSupported") { () -> Bool in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) { return true }
      #endif
      return false
    }

    AsyncFunction("requestAuthorizationAsync") { () async throws -> Bool in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) { return try await DeboutAlarmScheduler.requestAuthorization() }
      #endif
      return false
    }

    /// "authorized", "denied", "notDetermined" or "unsupported": shown in the settings to explain a silent alarm.
    Function("authorizationState") { () -> String in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) {
        switch AlarmManager.shared.authorizationState {
        case .authorized: return "authorized"
        case .denied: return "denied"
        case .notDetermined: return "notDetermined"
        @unknown default: return "unknown"
        }
      }
      #endif
      return "unsupported"
    }

    Function("isAuthorized") { () -> Bool in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) { return AlarmManager.shared.authorizationState == .authorized }
      #endif
      return false
    }

    /// Replaces every planned alarm by one alarm per timestamp (milliseconds since 1970), each with its title.
    AsyncFunction("scheduleAsync") { (timestamps: [Double], titles: [String]) async throws in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) { try await DeboutAlarmScheduler.schedule(timestamps: timestamps, titles: titles) }
      #endif
    }

    // --- Lock screen "sleep" Live Activity (see app/targets/sleep) ---

    Function("areLiveActivitiesEnabled") { () -> Bool in
      SleepActivityController.isEnabled
    }

    /// Shows the sleeping marmot and the countdown to the alarm on the lock screen and in the Dynamic Island.
    Function("startSleepActivity") { (alarmTimestamp: Double, challenge: String, withPush: Bool) throws -> Bool in
      try SleepActivityController.start(
        alarm: Date(timeIntervalSince1970: alarmTimestamp / 1000),
        challenge: challenge,
        withPush: withPush
      ) { [weak self] token in
        self?.sendEvent("onSleepActivityToken", ["token": token])
      }
    }

    Function("refreshSleepActivity") {
      SleepActivityController.refreshProgress()
    }

    Function("endSleepActivity") {
      SleepActivityController.endAll()
    }

    /// The ringtone: a sound file bundled with the app ("debout-aube.caf"), or "" for the iPhone's default.
    /// Read by every alarm planned afterwards.
    Function("setAlarmSound") { (name: String) in
      UserDefaults.standard.set(name, forKey: "debout.sound")
    }

    /// Plays a bundled ringtone so it can be heard before choosing it, even in silent mode.
    Function("previewSound") { [weak self] (name: String) in
      self?.previewPlayer?.stop()
      self?.previewPlayer = nil
      guard !name.isEmpty, let url = Bundle.main.url(forResource: name, withExtension: nil) else { return }
      let session = AVAudioSession.sharedInstance()
      try? session.setCategory(.playback, mode: .default, options: [.duckOthers])
      try? session.setActive(true)
      let player = try? AVAudioPlayer(contentsOf: url)
      player?.play()
      self?.previewPlayer = player
    }

    Function("stopSoundPreview") { [weak self] in
      guard self?.previewPlayer != nil else { return }
      self?.previewPlayer?.stop()
      self?.previewPlayer = nil
      try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }

    /// Cancels the planned alarms between two timestamps, e.g. the rest of today once the challenge is done.
    Function("cancelBetween") { (start: Double, end: Double) in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) { DeboutAlarmScheduler.cancel { $0 >= start && $0 < end } }
      #endif
    }

    Function("scheduledCount") { () -> Int in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) { return DeboutAlarmScheduler.scheduledCount }
      #endif
      return 0
    }

    Function("cancelAll") {
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) { DeboutAlarmScheduler.cancelAll() }
      #endif
    }
  }
}

#if canImport(AlarmKit)
@available(iOS 26.0, *)
struct DeboutAlarmMetadata: AlarmMetadata {}

@available(iOS 26.0, *)
enum DeboutAlarmScheduler {
  /// AlarmKit only knows ids, so we remember when each of our alarms rings: [uuid: timestamp ms].
  private static let storeKey = "debout.alarms"

  private static var store: [String: Double] {
    get { UserDefaults.standard.dictionary(forKey: storeKey) as? [String: Double] ?? [:] }
    set { UserDefaults.standard.set(newValue, forKey: storeKey) }
  }

  // Dawn orange from the app theme (#FF7A45).
  private static let tint = Color(red: 1, green: 0.478, blue: 0.271)

  /// The ringtone chosen in the app, if its file is in this build; otherwise nil (the iPhone's default sound).
  private static var soundName: String? {
    guard let name = UserDefaults.standard.string(forKey: "debout.sound"), !name.isEmpty,
          Bundle.main.url(forResource: name, withExtension: nil) != nil else { return nil }
    return name
  }

  /// Alarms AlarmKit really has planned (not just the ones we asked for).
  static var scheduledCount: Int {
    ((try? AlarmManager.shared.alarms) ?? []).count
  }

  static func requestAuthorization() async throws -> Bool {
    let manager = AlarmManager.shared
    switch manager.authorizationState {
    case .authorized: return true
    case .denied: return false
    case .notDetermined: return try await manager.requestAuthorization() == .authorized
    @unknown default: return false
    }
  }

  static func schedule(timestamps: [Double], titles: [String]) async throws {
    cancelAll()
    let manager = AlarmManager.shared
    guard manager.authorizationState == .authorized else { return }

    var planned: [String: Double] = [:]
    for (index, timestamp) in timestamps.enumerated() {
      let id = UUID()
      let title = index < titles.count ? titles[index] : "Debout !"
      let date = Date(timeIntervalSince1970: timestamp / 1000)
      do {
        try await schedule(id: id, date: date, title: title, withChallengeButton: true)
      } catch {
        // Plan B: if iOS refuses the "Mes pompes" button (its App Intent), ring with "Arrêter" only.
        try await schedule(id: id, date: date, title: title, withChallengeButton: false)
      }
      planned[id.uuidString] = timestamp
    }
    store = planned
  }

  private static func schedule(id: UUID, date: Date, title: String, withChallengeButton: Bool) async throws {
    let stop = AlarmButton(text: "Arrêter", textColor: .white, systemImageName: "xmark")
    let alert = withChallengeButton
      ? AlarmPresentation.Alert(
        title: LocalizedStringResource(stringLiteral: title),
        stopButton: stop,
        secondaryButton: AlarmButton(text: "Mes pompes", textColor: .white, systemImageName: "figure.strengthtraining.functional"),
        secondaryButtonBehavior: .custom
      )
      : AlarmPresentation.Alert(title: LocalizedStringResource(stringLiteral: title), stopButton: stop)
    let attributes = AlarmAttributes<DeboutAlarmMetadata>(
      presentation: AlarmPresentation(alert: alert),
      metadata: DeboutAlarmMetadata(),
      tintColor: tint
    )
    let secondaryIntent = withChallengeButton ? OpenChallengeIntent(alarmID: id.uuidString) : nil
    let configuration: AlarmManager.AlarmConfiguration<DeboutAlarmMetadata>
    if let name = soundName {
      configuration = AlarmManager.AlarmConfiguration(
        schedule: .fixed(date),
        attributes: attributes,
        secondaryIntent: secondaryIntent,
        sound: .named(name)
      )
    } else {
      configuration = AlarmManager.AlarmConfiguration(
        schedule: .fixed(date),
        attributes: attributes,
        secondaryIntent: secondaryIntent,
        sound: .default
      )
    }
    _ = try await AlarmManager.shared.schedule(id: id, configuration: configuration)
  }

  static func cancel(where shouldCancel: (Double) -> Bool) {
    var planned = store
    for (key, timestamp) in planned where shouldCancel(timestamp) {
      if let id = UUID(uuidString: key) { try? AlarmManager.shared.cancel(id: id) }
      planned.removeValue(forKey: key)
    }
    store = planned
  }

  static func cancelAll() {
    // Also catches alarms left over from an older install whose ids we no longer have.
    for alarm in (try? AlarmManager.shared.alarms) ?? [] {
      try? AlarmManager.shared.cancel(id: alarm.id)
    }
    store = [:]
  }
}

/// The "Mes pompes" button: stops the ringing and opens the app, which shows the challenge
/// because an alarm is due and today's challenge isn't done yet (see `useAlarmResponse`).
@available(iOS 26.0, *)
struct OpenChallengeIntent: LiveActivityIntent {
  static let title: LocalizedStringResource = "Faire mes pompes"
  static let openAppWhenRun = true

  @Parameter(title: "Alarme")
  var alarmID: String

  init() {}

  init(alarmID: String) {
    self.alarmID = alarmID
  }

  func perform() async throws -> some IntentResult {
    if let id = UUID(uuidString: alarmID) {
      try? AlarmManager.shared.stop(id: id)
    }
    return .result()
  }
}
#endif
