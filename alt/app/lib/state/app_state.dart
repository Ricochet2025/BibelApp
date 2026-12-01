import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

enum AcquisitionSource { instagram, tiktok, facebook, youtube, friends, other }

extension AcquisitionSourceLabel on AcquisitionSource {
  String get label {
    switch (this) {
      case AcquisitionSource.instagram:
        return 'Instagram';
      case AcquisitionSource.tiktok:
        return 'TikTok';
      case AcquisitionSource.facebook:
        return 'Facebook';
      case AcquisitionSource.youtube:
        return 'YouTube';
      case AcquisitionSource.friends:
        return 'Freunde / Empfehlung';
      case AcquisitionSource.other:
        return 'Sonstiges';
    }
  }
}

/// Freischaltstatus der App. [trial] laeuft automatisch nach [AppState.trialLengthDays]
/// Tagen ab Erststart aus; danach gilt [freeLimited], bis ein Kauf erfolgt.
enum Entitlement { trial, monthly, yearly, lifetime, freeLimited }

class AppState extends ChangeNotifier {
  static const trialLengthDays = 3;

  bool _loaded = false;
  bool onboardingComplete = false;
  bool paywallResolved = false;

  String userName = '';
  AcquisitionSource? acquisitionSource;

  int notificationsPerDay = 2;
  TimeOfDay notifyFrom = const TimeOfDay(hour: 8, minute: 0);
  TimeOfDay notifyTo = const TimeOfDay(hour: 20, minute: 0);
  bool notificationsPermissionGranted = false;

  Entitlement entitlement = Entitlement.trial;
  DateTime? trialStart;

  bool get loaded => _loaded;

  bool get hasPremiumAccess =>
      entitlement == Entitlement.monthly ||
      entitlement == Entitlement.yearly ||
      entitlement == Entitlement.lifetime ||
      (entitlement == Entitlement.trial && !isTrialExpired);

  bool get isTrialExpired {
    if (trialStart == null) return false;
    return DateTime.now().difference(trialStart!).inDays >= trialLengthDays;
  }

  DateTime? get trialEndsAt => trialStart?.add(const Duration(days: trialLengthDays));

  Future<void> load() async {
    final prefs = await SharedPreferences.getInstance();
    onboardingComplete = prefs.getBool('onboardingComplete') ?? false;
    paywallResolved = prefs.getBool('paywallResolved') ?? false;
    userName = prefs.getString('userName') ?? '';
    final sourceIndex = prefs.getInt('acquisitionSource');
    acquisitionSource = sourceIndex != null ? AcquisitionSource.values[sourceIndex] : null;
    notificationsPerDay = prefs.getInt('notificationsPerDay') ?? 2;
    notifyFrom = TimeOfDay(
      hour: prefs.getInt('notifyFromHour') ?? 8,
      minute: prefs.getInt('notifyFromMinute') ?? 0,
    );
    notifyTo = TimeOfDay(
      hour: prefs.getInt('notifyToHour') ?? 20,
      minute: prefs.getInt('notifyToMinute') ?? 0,
    );
    notificationsPermissionGranted = prefs.getBool('notificationsPermissionGranted') ?? false;
    final entitlementIndex = prefs.getInt('entitlement');
    entitlement = entitlementIndex != null ? Entitlement.values[entitlementIndex] : Entitlement.trial;
    final trialStartMillis = prefs.getInt('trialStart');
    if (trialStartMillis != null) {
      trialStart = DateTime.fromMillisecondsSinceEpoch(trialStartMillis);
    } else if (entitlement == Entitlement.trial) {
      trialStart = DateTime.now();
      await prefs.setInt('trialStart', trialStart!.millisecondsSinceEpoch);
    }
    _loaded = true;
    notifyListeners();
  }

  Future<void> completeOnboarding({
    required String name,
    required AcquisitionSource source,
    required int perDay,
    required TimeOfDay from,
    required TimeOfDay to,
  }) async {
    userName = name;
    acquisitionSource = source;
    notificationsPerDay = perDay;
    notifyFrom = from;
    notifyTo = to;
    onboardingComplete = true;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('userName', userName);
    await prefs.setInt('acquisitionSource', source.index);
    await prefs.setInt('notificationsPerDay', perDay);
    await prefs.setInt('notifyFromHour', from.hour);
    await prefs.setInt('notifyFromMinute', from.minute);
    await prefs.setInt('notifyToHour', to.hour);
    await prefs.setInt('notifyToMinute', to.minute);
    await prefs.setBool('onboardingComplete', true);
    trialStart ??= DateTime.now();
    await prefs.setInt('trialStart', trialStart!.millisecondsSinceEpoch);
    notifyListeners();
  }

  Future<void> setNotificationsPermissionGranted(bool granted) async {
    notificationsPermissionGranted = granted;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('notificationsPermissionGranted', granted);
    notifyListeners();
  }

  Future<void> choosePlan(Entitlement plan) async {
    entitlement = plan;
    paywallResolved = true;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('entitlement', plan.index);
    await prefs.setBool('paywallResolved', true);
    notifyListeners();
  }

  Future<void> continueWithFreeLimited() async {
    entitlement = Entitlement.freeLimited;
    paywallResolved = true;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('entitlement', Entitlement.freeLimited.index);
    await prefs.setBool('paywallResolved', true);
    notifyListeners();
  }
}
