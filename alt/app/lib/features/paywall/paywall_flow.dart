import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../shared/app_theme.dart';
import '../../state/app_state.dart';
import '../home/home_shell.dart';

enum _Plan { monthly, yearly }

/// Vier Screens: drei Teaser-Screens, dann die eigentliche Paywall.
/// Schließt der Nutzer die Paywall (X), folgt ein einmaliges Rescue-Angebot;
/// schließt er auch das, kommt er mit eingeschränktem Funktionsumfang in die App.
///
/// Hinweis: Die "Käufe" hier setzen nur lokal den Freischaltstatus (kein
/// echtes StoreKit/Play-Billing). Für den Store-Release muss das durch eine
/// echte In-App-Purchase-Anbindung ersetzt werden.
class PaywallFlow extends StatefulWidget {
  const PaywallFlow({super.key});

  @override
  State<PaywallFlow> createState() => _PaywallFlowState();
}

class _PaywallFlowState extends State<PaywallFlow> {
  final _pageController = PageController();
  int _page = 0;
  _Plan _selectedPlan = _Plan.yearly;

  static const _introPages = [
    _IntroContent(
      icon: Icons.favorite_outline,
      title: 'Wir möchten, dass du näher zu Gott kommst.',
      subtitle: 'Tägliche Impulse, Bibeltexte und Begleitung – für jeden Moment deines Alltags.',
    ),
    _IntroContent(
      icon: Icons.menu_book_outlined,
      title: 'Nutze die Bibel-App in der Testphase kostenlos.',
      subtitle: 'Teste alle Funktionen ${AppState.trialLengthDays} Tage lang ohne Kosten.',
    ),
    _IntroContent(
      icon: Icons.notifications_active_outlined,
      title: 'Wir erinnern dich 24 Stunden, bevor die Testphase abläuft.',
      subtitle: 'Du behältst jederzeit den Überblick und entscheidest in Ruhe.',
    ),
  ];

  void _goToPricing() {
    setState(() => _page = 3);
    _pageController.animateToPage(3, duration: const Duration(milliseconds: 280), curve: Curves.easeOut);
  }

  Future<void> _confirmPlan() async {
    final appState = context.read<AppState>();
    await appState.choosePlan(_selectedPlan == _Plan.monthly ? Entitlement.monthly : Entitlement.yearly);
    _enterApp();
  }

  void _enterApp() {
    if (!mounted) return;
    Navigator.of(context).pushAndRemoveUntil(
      MaterialPageRoute(builder: (_) => const HomeShell()),
      (route) => false,
    );
  }

  Future<void> _showRescueOffer() async {
    final appState = context.read<AppState>();
    await showDialog(
      context: context,
      barrierDismissible: false,
      builder: (dialogContext) => _RescueOfferDialog(
        onBuyLifetime: () async {
          await appState.choosePlan(Entitlement.lifetime);
          if (dialogContext.mounted) Navigator.of(dialogContext).pop();
          _enterApp();
        },
        onDecline: () async {
          await appState.continueWithFreeLimited();
          if (dialogContext.mounted) Navigator.of(dialogContext).pop();
          _enterApp();
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.green,
      body: SafeArea(
        child: PageView(
          controller: _pageController,
          physics: const NeverScrollableScrollPhysics(),
          children: [
            for (final content in _introPages)
              _IntroScreen(content: content, onNext: () {
                if (_page < 2) {
                  setState(() => _page += 1);
                  _pageController.animateToPage(_page, duration: const Duration(milliseconds: 280), curve: Curves.easeOut);
                } else {
                  _goToPricing();
                }
              }),
            _PricingScreen(
              selectedPlan: _selectedPlan,
              onSelectPlan: (plan) => setState(() => _selectedPlan = plan),
              onConfirm: _confirmPlan,
              onClose: _showRescueOffer,
            ),
          ],
        ),
      ),
    );
  }
}

class _IntroContent {
  final IconData icon;
  final String title;
  final String subtitle;

  const _IntroContent({required this.icon, required this.title, required this.subtitle});
}

class _IntroScreen extends StatelessWidget {
  final _IntroContent content;
  final VoidCallback onNext;

  const _IntroScreen({required this.content, required this.onNext});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(28, 48, 28, 28),
      child: Column(
        children: [
          const Spacer(),
          Container(
            width: 120,
            height: 120,
            decoration: BoxDecoration(color: AppColors.paper.withValues(alpha: 0.12), shape: BoxShape.circle),
            child: Icon(content.icon, size: 56, color: AppColors.gold),
          ),
          const SizedBox(height: 40),
          Text(
            content.title,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w700, color: AppColors.paper, height: 1.25),
          ),
          const SizedBox(height: 16),
          Text(
            content.subtitle,
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 15, color: AppColors.paper.withValues(alpha: 0.8)),
          ),
          const Spacer(flex: 2),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: onNext,
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.gold, foregroundColor: AppColors.greenDark),
              child: const Text('Weiter'),
            ),
          ),
          const SizedBox(height: 8),
        ],
      ),
    );
  }
}

class _PricingScreen extends StatelessWidget {
  final _Plan selectedPlan;
  final ValueChanged<_Plan> onSelectPlan;
  final VoidCallback onConfirm;
  final VoidCallback onClose;

  const _PricingScreen({
    required this.selectedPlan,
    required this.onSelectPlan,
    required this.onConfirm,
    required this.onClose,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(24, 8, 24, 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Align(
            alignment: Alignment.topRight,
            child: IconButton(
              onPressed: onClose,
              icon: const Icon(Icons.close, color: AppColors.paper),
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            'Dein Zugang zur Bibel-App',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: AppColors.paper),
          ),
          const SizedBox(height: 6),
          Text(
            '${AppState.trialLengthDays} Tage kostenlos testen, danach jederzeit kündbar.',
            style: TextStyle(fontSize: 14, color: AppColors.paper.withValues(alpha: 0.75)),
          ),
          const SizedBox(height: 24),
          _PlanTile(
            title: 'Jährlich',
            price: '29,99 € / Jahr',
            badge: 'Beliebt · nur 0,58 €/Woche',
            selected: selectedPlan == _Plan.yearly,
            onTap: () => onSelectPlan(_Plan.yearly),
          ),
          const SizedBox(height: 12),
          _PlanTile(
            title: 'Monatlich',
            price: '3,99 € / Monat',
            badge: null,
            selected: selectedPlan == _Plan.monthly,
            onTap: () => onSelectPlan(_Plan.monthly),
          ),
          const Spacer(),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: onConfirm,
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.gold, foregroundColor: AppColors.greenDark),
              child: const Text('3 Tage kostenlos testen'),
            ),
          ),
          const SizedBox(height: 10),
          Center(
            child: Text(
              'Automatische Verlängerung, jederzeit kündbar',
              style: TextStyle(fontSize: 12, color: AppColors.paper.withValues(alpha: 0.6)),
            ),
          ),
        ],
      ),
    );
  }
}

class _PlanTile extends StatelessWidget {
  final String title;
  final String price;
  final String? badge;
  final bool selected;
  final VoidCallback onTap;

  const _PlanTile({
    required this.title,
    required this.price,
    required this.badge,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: selected ? AppColors.gold.withValues(alpha: 0.15) : AppColors.paper.withValues(alpha: 0.06),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: selected ? AppColors.gold : AppColors.paper.withValues(alpha: 0.2), width: 2),
        ),
        child: Row(
          children: [
            Icon(
              selected ? Icons.radio_button_checked : Icons.radio_button_off,
              color: selected ? AppColors.gold : AppColors.paper.withValues(alpha: 0.6),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(color: AppColors.paper, fontWeight: FontWeight.w700, fontSize: 16)),
                  if (badge != null) ...[
                    const SizedBox(height: 2),
                    Text(badge!, style: const TextStyle(color: AppColors.gold, fontSize: 12, fontWeight: FontWeight.w600)),
                  ],
                ],
              ),
            ),
            Text(price, style: const TextStyle(color: AppColors.paper, fontWeight: FontWeight.w700)),
          ],
        ),
      ),
    );
  }
}

class _RescueOfferDialog extends StatelessWidget {
  final VoidCallback onBuyLifetime;
  final VoidCallback onDecline;

  const _RescueOfferDialog({required this.onBuyLifetime, required this.onDecline});

  @override
  Widget build(BuildContext context) {
    return Dialog(
      backgroundColor: AppColors.greenDark,
      insetPadding: const EdgeInsets.all(20),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(24, 28, 24, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.workspace_premium_outlined, color: AppColors.gold, size: 48),
            const SizedBox(height: 16),
            const Text(
              'Letztes Angebot',
              style: TextStyle(color: AppColors.paper, fontSize: 20, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 10),
            Text(
              'Zahle jetzt einmalig 39,99 € und schalte alle Premium-Funktionen für immer frei – ohne Abo.',
              textAlign: TextAlign.center,
              style: TextStyle(color: AppColors.paper.withValues(alpha: 0.8), fontSize: 14),
            ),
            const SizedBox(height: 22),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: onBuyLifetime,
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.gold, foregroundColor: AppColors.greenDark),
                child: const Text('Einmalig 39,99 € zahlen'),
              ),
            ),
            const SizedBox(height: 10),
            TextButton(
              onPressed: onDecline,
              child: Text('Ohne Premium fortfahren', style: TextStyle(color: AppColors.paper.withValues(alpha: 0.7))),
            ),
          ],
        ),
      ),
    );
  }
}
