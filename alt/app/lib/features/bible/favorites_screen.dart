import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../data/bible_repository.dart';
import '../../models/verse.dart';
import '../../shared/app_theme.dart';
import '../../state/bible_state.dart';

class FavoritesScreen extends StatefulWidget {
  const FavoritesScreen({super.key});

  @override
  State<FavoritesScreen> createState() => _FavoritesScreenState();
}

class _FavoritesScreenState extends State<FavoritesScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Favoriten & Lesezeichen'),
        bottom: TabBar(
          controller: _tabController,
          labelColor: AppColors.green,
          unselectedLabelColor: AppColors.muted,
          indicatorColor: AppColors.green,
          tabs: const [Tab(text: 'Favoriten'), Tab(text: 'Lesezeichen')],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: const [_FavoriteList(), _BookmarkList()],
      ),
    );
  }
}

class _FavoriteList extends StatefulWidget {
  const _FavoriteList();
  @override
  State<_FavoriteList> createState() => _FavoriteListState();
}

class _FavoriteListState extends State<_FavoriteList> {
  late Future<List<BibleVerse>> _future;

  @override
  void initState() {
    super.initState();
    _future = context.read<BibleRepository>().getFavoriteVerses();
  }

  @override
  Widget build(BuildContext context) {
    return _VerseFutureList(
      future: _future,
      emptyText: 'Noch keine Favoriten. Markiere Verse beim Lesen mit dem Herz-Symbol.',
      onToggle: (v) async {
        await context.read<BibleState>().toggleFavorite(v);
        setState(() => _future = context.read<BibleRepository>().getFavoriteVerses());
      },
    );
  }
}

class _BookmarkList extends StatefulWidget {
  const _BookmarkList();
  @override
  State<_BookmarkList> createState() => _BookmarkListState();
}

class _BookmarkListState extends State<_BookmarkList> {
  late Future<List<BibleVerse>> _future;

  @override
  void initState() {
    super.initState();
    _future = context.read<BibleRepository>().getBookmarkedVerses();
  }

  @override
  Widget build(BuildContext context) {
    return _VerseFutureList(
      future: _future,
      emptyText: 'Noch keine Lesezeichen gesetzt.',
      onToggle: (v) async {
        await context.read<BibleState>().toggleBookmark(v);
        setState(() => _future = context.read<BibleRepository>().getBookmarkedVerses());
      },
    );
  }
}

class _VerseFutureList extends StatelessWidget {
  final Future<List<BibleVerse>> future;
  final String emptyText;
  final ValueChanged<BibleVerse> onToggle;

  const _VerseFutureList({required this.future, required this.emptyText, required this.onToggle});

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<BibleVerse>>(
      future: future,
      builder: (context, snapshot) {
        if (!snapshot.hasData) {
          return const Center(child: CircularProgressIndicator(color: AppColors.green));
        }
        final verses = snapshot.data!;
        if (verses.isEmpty) {
          return Center(
            child: Padding(
              padding: const EdgeInsets.all(32),
              child: Text(emptyText, textAlign: TextAlign.center, style: const TextStyle(color: AppColors.muted)),
            ),
          );
        }
        return ListView.builder(
          padding: const EdgeInsets.all(16),
          itemCount: verses.length,
          itemBuilder: (context, i) {
            final verse = verses[i];
            return Card(
              margin: const EdgeInsets.only(bottom: 10),
              elevation: 0,
              color: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              child: ListTile(
                title: Text(verse.reference, style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.green)),
                subtitle: Text(verse.text),
                trailing: IconButton(
                  icon: const Icon(Icons.close, color: AppColors.muted),
                  onPressed: () => onToggle(verse),
                ),
              ),
            );
          },
        );
      },
    );
  }
}
