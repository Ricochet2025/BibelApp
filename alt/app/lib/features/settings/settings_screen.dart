import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../data/notifications_service.dart';
import '../../shared/app_theme.dart';
import '../../state/app_state.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  String _entitlementLabel(Entitlement e) {
    switch (e) {
      case Entitlement.trial:
        return 'Testphase';
      case Entitlement.monthly:
        return 'Monatsabo';
      case Entitlement.yearly:
        return 'Jahresabo';
      case Entitlement.lifetime:
        return 'Lebenslang (einmalig gekauft)';
      case Entitlement.freeLimited:
        return 'Kostenlos (eingeschränkt)';
    }
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Einstellungen')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Card(
            elevation: 0,
            color: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            child: ListTile(
              leading: const Icon(Icons.workspace_premium_outlined, color: AppColors.gold),
              title: const Text('Mitgliedschaft'),
              subtitle: Text(_entitlementLabel(appState.entitlement)),
            ),
          ),
          const SizedBox(height: 16),
          const Text('Benachrichtigungen', style: TextStyle(fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          Card(
            elevation: 0,
            color: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            child: Column(
              children: [
                ListTile(
                  title: const Text('Anzahl pro Tag'),
                  trailing: Text('${appState.notificationsPerDay}'),
                ),
                ListTile(
                  title: const Text('Zeitraum'),
                  trailing: Text('${appState.notifyFrom.format(context)} – ${appState.notifyTo.format(context)}'),
                ),
                ListTile(
                  title: const Text('Berechtigung'),
                  trailing: Icon(
                    appState.notificationsPermissionGranted ? Icons.check_circle : Icons.cancel,
                    color: appState.notificationsPermissionGranted ? AppColors.green : Colors.redAccent,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          OutlinedButton(
            onPressed: () async {
              final notifications = NotificationsService();
              final granted = await notifications.requestPermission();
              await appState.setNotificationsPermissionGranted(granted);
              if (granted) {
                await notifications.scheduleDailyReminders(
                  perDay: appState.notificationsPerDay,
                  from: appState.notifyFrom,
                  to: appState.notifyTo,
                );
              }
            },
            child: const Text('Erinnerungen neu planen'),
          ),
        ],
      ),
    );
  }
}
