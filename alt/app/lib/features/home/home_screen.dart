import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../data/bible_repository.dart';
import '../../models/verse.dart';
import '../../shared/app_theme.dart';
import '../../state/app_state.dart';
import '../bible/books_screen.dart';
import '../bible/favorites_screen.dart';
import '../bible/search_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late Future<List<BibleVerse>> _verseOfTheDay;

  @override
  void initState() {
    super.initState();
    _verseOfTheDay = context.read<BibleRepository>().getChapter('PSA', 23);
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Bibel-App')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Text('Hallo${appState.userName.isNotEmpty ? ', ${appState.userName}' : ''}',
              style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          const Text('Was beschäftigt dich heute?', style: TextStyle(color: AppColors.muted)),
          const SizedBox(height: 18),
          if (appState.entitlement == Entitlement.trial && !appState.isTrialExpired)
            _TrialBanner(endsAt: appState.trialEndsAt),
          const SizedBox(height: 12),
          _NavCard(
            icon: Icons.menu_book_outlined,
            title: 'Bibel lesen',
            subtitle: 'Bücher, Kapitel und Lesezeichen',
            onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => const BooksScreen())),
          ),
          _NavCard(
            icon: Icons.search,
            title: 'Bibel durchsuchen',
            subtitle: 'Nach Wörtern und Schlagwörtern suchen',
            onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => const SearchScreen())),
          ),
          _NavCard(
            icon: Icons.favorite_outline,
            title: 'Favoriten & Lesezeichen',
            subtitle: 'Deine gespeicherten Verse',
            onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => const FavoritesScreen())),
          ),
          _NavCard(
            icon: Icons.school_outlined,
            title: 'Bible Studio',
            subtitle: 'Bald verfügbar',
            locked: true,
            onTap: () => _showComingSoon(context, 'Bible Studio'),
          ),
          _NavCard(
            icon: Icons.chat_bubble_outline,
            title: 'Die Bibel fragen',
            subtitle: 'Bald verfügbar',
            locked: true,
            onTap: () => _showComingSoon(context, 'Der Bibel-Chat'),
          ),
          _NavCard(
            icon: Icons.volunteer_activism_outlined,
            title: 'Beichte & Vergebung',
            subtitle: 'Bald verfügbar',
            locked: true,
            onTap: () => _showComingSoon(context, 'Die Beichte-Begleitung'),
          ),
          const SizedBox(height: 20),
          FutureBuilder<List<BibleVerse>>(
            future: _verseOfTheDay,
            builder: (context, snapshot) {
              if (!snapshot.hasData || snapshot.data!.isEmpty) return const SizedBox.shrink();
              final verse = snapshot.data![0];
              return Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(color: AppColors.green, borderRadius: BorderRadius.circular(16)),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(verse.text, style: const TextStyle(color: AppColors.paper, fontSize: 15, height: 1.5)),
                    const SizedBox(height: 8),
                    Text(verse.reference, style: const TextStyle(color: AppColors.gold, fontWeight: FontWeight.w600)),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  void _showComingSoon(BuildContext context, String feature) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('$feature kommt in einer späteren Ausbaustufe.')),
    );
  }
}

class _TrialBanner extends StatelessWidget {
  final DateTime? endsAt;
  const _TrialBanner({required this.endsAt});

  @override
  Widget build(BuildContext context) {
    if (endsAt == null) return const SizedBox.shrink();
    final daysLeft = endsAt!.difference(DateTime.now()).inDays;
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: AppColors.gold.withValues(alpha: 0.2), borderRadius: BorderRadius.circular(12)),
      child: Row(
        children: [
          const Icon(Icons.timer_outlined, color: AppColors.green),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              daysLeft > 0 ? 'Noch $daysLeft Tag(e) kostenlose Testphase' : 'Deine Testphase endet heute',
              style: const TextStyle(color: AppColors.ink, fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }
}

class _NavCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final bool locked;
  final VoidCallback onTap;

  const _NavCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
    this.locked = false,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      elevation: 0,
      color: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      child: ListTile(
        leading: Icon(icon, color: AppColors.green),
        title: Text(title),
        subtitle: Text(subtitle, style: TextStyle(color: locked ? AppColors.gold : AppColors.muted)),
        trailing: locked ? const Icon(Icons.lock_outline, color: AppColors.gold, size: 18) : const Icon(Icons.chevron_right),
        onTap: onTap,
      ),
    );
  }
}
