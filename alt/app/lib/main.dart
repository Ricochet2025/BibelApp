import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'data/bible_repository.dart';
import 'features/home/home_shell.dart';
import 'features/onboarding/onboarding_flow.dart';
import 'features/paywall/paywall_flow.dart';
import 'shared/app_theme.dart';
import 'state/app_state.dart';
import 'state/bible_state.dart';

void main() {
  runApp(const BibelApp());
}

class BibelApp extends StatelessWidget {
  const BibelApp({super.key});

  @override
  Widget build(BuildContext context) {
    final repository = BibleRepository();
    return MultiProvider(
      providers: [
        Provider<BibleRepository>.value(value: repository),
        ChangeNotifierProvider(create: (_) => BibleState(repository)..refreshMarks()),
        ChangeNotifierProvider(create: (_) => AppState()..load()),
      ],
      child: MaterialApp(
        title: 'Bibel-App',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.light(),
        home: const _StartupGate(),
      ),
    );
  }
}

/// Entscheidet beim Start, ob Onboarding, Paywall oder die eigentliche App
/// gezeigt wird.
class _StartupGate extends StatelessWidget {
  const _StartupGate();

  @override
  Widget build(BuildContext context) {
    return Consumer<AppState>(
      builder: (context, appState, _) {
        if (!appState.loaded) {
          return const Scaffold(
            backgroundColor: AppColors.green,
            body: Center(child: CircularProgressIndicator(color: AppColors.gold)),
          );
        }
        if (!appState.onboardingComplete) return const OnboardingFlow();
        if (!appState.paywallResolved) return const PaywallFlow();
        return const HomeShell();
      },
    );
  }
}
