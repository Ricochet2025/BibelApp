import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../data/bible_repository.dart';
import '../../models/verse.dart';
import '../../shared/app_theme.dart';
import '../../state/bible_state.dart';
import 'verse_share_screen.dart';

class ChapterScreen extends StatefulWidget {
  final BibleBook book;
  final int chapter;
  final int chapterCount;

  const ChapterScreen({super.key, required this.book, required this.chapter, required this.chapterCount});

  @override
  State<ChapterScreen> createState() => _ChapterScreenState();
}

class _ChapterScreenState extends State<ChapterScreen> {
  late int _chapter;
  late Future<List<BibleVerse>> _verses;

  @override
  void initState() {
    super.initState();
    _chapter = widget.chapter;
    _load();
  }

  void _load() {
    _verses = context.read<BibleRepository>().getChapter(widget.book.code, _chapter);
  }

  void _goToChapter(int chapter) {
    if (chapter < 1 || chapter > widget.chapterCount) return;
    setState(() {
      _chapter = chapter;
      _load();
    });
  }

  @override
  Widget build(BuildContext context) {
    final bibleState = context.watch<BibleState>();
    return Scaffold(
      appBar: AppBar(
        title: Text('${widget.book.name} $_chapter'),
        actions: [
          IconButton(
            icon: const Icon(Icons.chevron_left),
            onPressed: _chapter > 1 ? () => _goToChapter(_chapter - 1) : null,
          ),
          IconButton(
            icon: const Icon(Icons.chevron_right),
            onPressed: _chapter < widget.chapterCount ? () => _goToChapter(_chapter + 1) : null,
          ),
        ],
      ),
      body: FutureBuilder<List<BibleVerse>>(
        future: _verses,
        builder: (context, snapshot) {
          if (!snapshot.hasData) {
            return const Center(child: CircularProgressIndicator(color: AppColors.green));
          }
          final verses = snapshot.data!;
          return ListView.builder(
            padding: const EdgeInsets.all(20),
            itemCount: verses.length,
            itemBuilder: (context, i) {
              final verse = verses[i];
              return _VerseRow(
                verse: verse,
                isBookmarked: bibleState.isBookmarked(verse),
                isFavorite: bibleState.isFavorite(verse),
              );
            },
          );
        },
      ),
    );
  }
}

class _VerseRow extends StatelessWidget {
  final BibleVerse verse;
  final bool isBookmarked;
  final bool isFavorite;

  const _VerseRow({required this.verse, required this.isBookmarked, required this.isFavorite});

  @override
  Widget build(BuildContext context) {
    final bibleState = context.read<BibleState>();
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 28,
            child: Text('${verse.verse}', style: const TextStyle(color: AppColors.gold, fontWeight: FontWeight.w700)),
          ),
          Expanded(
            child: Text(verse.text, style: const TextStyle(fontSize: 16, height: 1.5, color: AppColors.ink)),
          ),
          PopupMenuButton<String>(
            icon: Icon(
              isFavorite ? Icons.favorite : (isBookmarked ? Icons.bookmark : Icons.more_vert),
              color: isFavorite ? Colors.redAccent : (isBookmarked ? AppColors.green : AppColors.muted),
              size: 20,
            ),
            onSelected: (value) {
              switch (value) {
                case 'bookmark':
                  bibleState.toggleBookmark(verse);
                  break;
                case 'favorite':
                  bibleState.toggleFavorite(verse);
                  break;
                case 'share':
                  Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => VerseShareScreen(verse: verse), fullscreenDialog: true),
                  );
                  break;
              }
            },
            itemBuilder: (context) => [
              PopupMenuItem(value: 'bookmark', child: Text(isBookmarked ? 'Lesezeichen entfernen' : 'Lesezeichen setzen')),
              PopupMenuItem(value: 'favorite', child: Text(isFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen')),
              const PopupMenuItem(value: 'share', child: Text('Vers teilen')),
            ],
          ),
        ],
      ),
    );
  }
}
