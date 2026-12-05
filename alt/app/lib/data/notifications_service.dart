import 'package:flutter/material.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:timezone/data/latest_all.dart' as tz_data;
import 'package:timezone/timezone.dart' as tz;

/// Fragt die native iOS/Android-Berechtigung ab und plant die vom Nutzer
/// im Onboarding gewaehlten taeglichen Erinnerungen sowie die
/// "Testphase laeuft ab"-Erinnerung.
class NotificationsService {
  final _plugin = FlutterLocalNotificationsPlugin();
  bool _initialized = false;

  Future<void> _ensureInitialized() async {
    if (_initialized) return;
    tz_data.initializeTimeZones();
    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosSettings = DarwinInitializationSettings();
    await _plugin.initialize(
      const InitializationSettings(android: androidSettings, iOS: iosSettings),
    );
    _initialized = true;
  }

  /// Zeigt den nativen System-Dialog zur Benachrichtigungserlaubnis.
  Future<bool> requestPermission() async {
    await _ensureInitialized();
    final iosGranted = await _plugin
        .resolvePlatformSpecificImplementation<IOSFlutterLocalNotificationsPlugin>()
        ?.requestPermissions(alert: true, badge: true, sound: true);
    final androidGranted = await _plugin
        .resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>()
        ?.requestNotificationsPermission();
    return (iosGranted ?? androidGranted ?? false);
  }

  Future<void> scheduleDailyReminders({
    required int perDay,
    required TimeOfDay from,
    required TimeOfDay to,
  }) async {
    await _ensureInitialized();
    await _plugin.cancelAll();

    final fromMinutes = from.hour * 60 + from.minute;
    final toMinutes = to.hour * 60 + to.minute;
    final span = (toMinutes - fromMinutes).clamp(0, 24 * 60);
    final step = perDay <= 1 ? 0 : span / (perDay - 1);

    const texts = [
      'Nimm dir einen Moment für einen Vers des Tages.',
      'Ein kurzer Blick in die Bibel – was spricht dich heute an?',
      'Zeit für ein kleines Innehalten mit einem Bibelwort.',
      'Dein Vers des Tages wartet auf dich.',
    ];

    for (var i = 0; i < perDay; i++) {
      final minutes = fromMinutes + (step * i).round();
      final hour = (minutes ~/ 60).clamp(0, 23);
      final minute = minutes % 60;
      await _plugin.zonedSchedule(
        100 + i,
        'Bibel-App',
        texts[i % texts.length],
        _nextInstanceOf(hour, minute),
        const NotificationDetails(
          android: AndroidNotificationDetails('daily_reminders', 'Tägliche Erinnerungen'),
          iOS: DarwinNotificationDetails(),
        ),
        androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
        matchDateTimeComponents: DateTimeComponents.time,
      );
    }
  }

  Future<void> scheduleTrialEndingReminder(DateTime trialEndsAt) async {
    await _ensureInitialized();
    final fireAt = trialEndsAt.subtract(const Duration(hours: 24));
    if (fireAt.isBefore(DateTime.now())) return;
    await _plugin.zonedSchedule(
      999,
      'Deine Testphase läuft bald ab',
      'In 24 Stunden endet deine kostenlose Testphase der Bibel-App.',
      tz.TZDateTime.from(fireAt, tz.local),
      const NotificationDetails(
        android: AndroidNotificationDetails('trial_reminder', 'Testphase-Erinnerung'),
        iOS: DarwinNotificationDetails(),
      ),
      androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
    );
  }

  tz.TZDateTime _nextInstanceOf(int hour, int minute) {
    final now = tz.TZDateTime.now(tz.local);
    var scheduled = tz.TZDateTime(tz.local, now.year, now.month, now.day, hour, minute);
    if (scheduled.isBefore(now)) {
      scheduled = scheduled.add(const Duration(days: 1));
    }
    return scheduled;
  }
}
