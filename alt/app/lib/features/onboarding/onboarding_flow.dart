import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../data/notifications_service.dart';
import '../../shared/app_theme.dart';
import '../../state/app_state.dart';
import '../paywall/paywall_flow.dart';

class OnboardingFlow extends StatefulWidget {
  const OnboardingFlow({super.key});

  @override
  State<OnboardingFlow> createState() => _OnboardingFlowState();
}

class _OnboardingFlowState extends State<OnboardingFlow> {
  final _pageController = PageController();
  final _nameController = TextEditingController();
  int _step = 0;

  AcquisitionSource? _source;
  int _perDay = 2;
  TimeOfDay _from = const TimeOfDay(hour: 8, minute: 0);
  TimeOfDay _to = const TimeOfDay(hour: 20, minute: 0);
  bool _requestingPermission = false;

  static const _totalSteps = 4;

  @override
  void dispose() {
    _pageController.dispose();
    _nameController.dispose();
    super.dispose();
  }

  void _goTo(int step) {
    setState(() => _step = step);
    _pageController.animateToPage(step, duration: const Duration(milliseconds: 280), curve: Curves.easeOut);
  }

  bool get _canContinueFromCurrentStep {
    switch (_step) {
      case 0:
        return _nameController.text.trim().isNotEmpty;
      case 1:
        return _source != null;
      default:
        return true;
    }
  }

  Future<void> _finishOnboarding() async {
    final appState = context.read<AppState>();
    await appState.completeOnboarding(
      name: _nameController.text.trim(),
      source: _source!,
      perDay: _perDay,
      from: _from,
      to: _to,
    );

    setState(() => _requestingPermission = true);
    final notifications = NotificationsService();
    final granted = await notifications.requestPermission();
    await appState.setNotificationsPermissionGranted(granted);
    if (granted) {
      await notifications.scheduleDailyReminders(perDay: _perDay, from: _from, to: _to);
      final trialEnd = appState.trialEndsAt;
      if (trialEnd != null) {
        await notifications.scheduleTrialEndingReminder(trialEnd);
      }
    }

    if (!mounted) return;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => const PaywallFlow()),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(24, 16, 24, 0),
              child: Row(
                children: List.generate(_totalSteps, (i) {
                  return Expanded(
                    child: Container(
                      margin: const EdgeInsets.symmetric(horizontal: 3),
                      height: 4,
                      decoration: BoxDecoration(
                        color: i <= _step ? AppColors.green : AppColors.green.withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                  );
                }),
              ),
            ),
            Expanded(
              child: PageView(
                controller: _pageController,
                physics: const NeverScrollableScrollPhysics(),
                children: [
                  _NameStep(controller: _nameController, onChanged: () => setState(() {})),
                  _SourceStep(selected: _source, onSelect: (s) => setState(() => _source = s)),
                  _NotificationSettingsStep(
                    perDay: _perDay,
                    from: _from,
                    to: _to,
                    onPerDayChanged: (v) => setState(() => _perDay = v),
                    onFromChanged: (v) => setState(() => _from = v),
                    onToChanged: (v) => setState(() => _to = v),
                  ),
                  _PermissionStep(requesting: _requestingPermission),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
              child: Row(
                children: [
                  if (_step > 0 && _step < _totalSteps - 1)
                    TextButton(
                      onPressed: () => _goTo(_step - 1),
                      child: const Text('Zurück'),
                    ),
                  const Spacer(),
                  SizedBox(
                    width: 180,
                    child: ElevatedButton(
                      onPressed: !_canContinueFromCurrentStep || _requestingPermission
                          ? null
                          : () {
                              if (_step < _totalSteps - 1) {
                                _goTo(_step + 1);
                              } else {
                                _finishOnboarding();
                              }
                            },
                      child: Text(_step == _totalSteps - 1 ? 'Benachrichtigungen erlauben' : 'Weiter'),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _StepScaffold extends StatelessWidget {
  final String title;
  final String? subtitle;
  final Widget child;

  const _StepScaffold({required this.title, this.subtitle, required this.child});

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(24, 32, 24, 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w700, color: AppColors.ink)),
          if (subtitle != null) ...[
            const SizedBox(height: 8),
            Text(subtitle!, style: const TextStyle(fontSize: 15, color: AppColors.muted)),
          ],
          const SizedBox(height: 28),
          child,
        ],
      ),
    );
  }
}

class _NameStep extends StatelessWidget {
  final TextEditingController controller;
  final VoidCallback onChanged;

  const _NameStep({required this.controller, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return _StepScaffold(
      title: 'Schön, dass du da bist',
      subtitle: 'Wie dürfen wir dich ansprechen?',
      child: TextField(
        controller: controller,
        autofocus: true,
        onChanged: (_) => onChanged(),
        textCapitalization: TextCapitalization.words,
        decoration: InputDecoration(
          hintText: 'Dein Name',
          filled: true,
          fillColor: Colors.white,
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
        ),
      ),
    );
  }
}

class _SourceStep extends StatelessWidget {
  final AcquisitionSource? selected;
  final ValueChanged<AcquisitionSource> onSelect;

  const _SourceStep({required this.selected, required this.onSelect});

  @override
  Widget build(BuildContext context) {
    return _StepScaffold(
      title: 'Woher kennst du uns?',
      subtitle: 'Das hilft uns zu verstehen, wie Menschen die App finden.',
      child: Wrap(
        spacing: 10,
        runSpacing: 10,
        children: AcquisitionSource.values.map((source) {
          final isSelected = source == selected;
          return ChoiceChip(
            label: Text(source.label),
            selected: isSelected,
            onSelected: (_) => onSelect(source),
            selectedColor: AppColors.green,
            labelStyle: TextStyle(color: isSelected ? AppColors.paper : AppColors.ink),
            backgroundColor: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          );
        }).toList(),
      ),
    );
  }
}

class _NotificationSettingsStep extends StatelessWidget {
  final int perDay;
  final TimeOfDay from;
  final TimeOfDay to;
  final ValueChanged<int> onPerDayChanged;
  final ValueChanged<TimeOfDay> onFromChanged;
  final ValueChanged<TimeOfDay> onToChanged;

  const _NotificationSettingsStep({
    required this.perDay,
    required this.from,
    required this.to,
    required this.onPerDayChanged,
    required this.onFromChanged,
    required this.onToChanged,
  });

  Future<void> _pickTime(BuildContext context, TimeOfDay initial, ValueChanged<TimeOfDay> onPicked) async {
    final picked = await showTimePicker(context: context, initialTime: initial);
    if (picked != null) onPicked(picked);
  }

  @override
  Widget build(BuildContext context) {
    return _StepScaffold(
      title: 'Wie oft möchtest du erinnert werden?',
      subtitle: 'Lege fest, wie viele Erinnerungen du pro Tag bekommst und in welchem Zeitraum.',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('$perDay × am Tag', style: const TextStyle(fontWeight: FontWeight.w600)),
          Slider(
            value: perDay.toDouble(),
            min: 1,
            max: 6,
            divisions: 5,
            activeColor: AppColors.green,
            label: '$perDay',
            onChanged: (v) => onPerDayChanged(v.round()),
          ),
          const SizedBox(height: 16),
          const Text('Zeitraum', style: TextStyle(fontWeight: FontWeight.w600)),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: _TimeTile(label: 'Von', time: from, onTap: () => _pickTime(context, from, onFromChanged)),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _TimeTile(label: 'Bis', time: to, onTap: () => _pickTime(context, to, onToChanged)),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _TimeTile extends StatelessWidget {
  final String label;
  final TimeOfDay time;
  final VoidCallback onTap;

  const _TimeTile({required this.label, required this.time, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 16),
        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
            const SizedBox(height: 4),
            Text(time.format(context), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          ],
        ),
      ),
    );
  }
}

class _PermissionStep extends StatelessWidget {
  final bool requesting;

  const _PermissionStep({required this.requesting});

  @override
  Widget build(BuildContext context) {
    return _StepScaffold(
      title: 'Fast geschafft',
      subtitle:
          'Im nächsten Schritt fragt dein Gerät, ob die Bibel-App dir Benachrichtigungen senden darf. '
          'Bestätige das, damit deine Erinnerungen ankommen.',
      child: requesting
          ? const Padding(
              padding: EdgeInsets.only(top: 24),
              child: Center(child: CircularProgressIndicator(color: AppColors.green)),
            )
          : const SizedBox.shrink(),
    );
  }
}
