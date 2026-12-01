import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../data/bible_repository.dart';
import '../../models/verse.dart';
import '../../shared/app_theme.dart';
import 'chapter_screen.dart';

class BooksScreen extends StatefulWidget {
  const BooksScreen({super.key});

  @override
  State<BooksScreen> createState() => _BooksScreenState();
}

class _BooksScreenState extends State<BooksScreen> {
  late Future<List<BibleBook>> _books;

  @override
  void initState() {
    super.initState();
    _books = context.read<BibleRepository>().getBooks();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Bibel')),
      body: FutureBuilder<List<BibleBook>>(
        future: _books,
        builder: (context, snapshot) {
          if (!snapshot.hasData) {
            return const Center(child: CircularProgressIndicator(color: AppColors.green));
          }
          final books = snapshot.data!;
          final at = books.where((b) => b.testament == 'AT').toList();
          final nt = books.where((b) => b.testament == 'NT').toList();
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              const _TestamentLabel('Altes Testament'),
              ...at.map((b) => _BookTile(book: b)),
              const SizedBox(height: 12),
              const _TestamentLabel('Neues Testament'),
              ...nt.map((b) => _BookTile(book: b)),
            ],
          );
        },
      ),
    );
  }
}

class _TestamentLabel extends StatelessWidget {
  final String text;
  const _TestamentLabel(this.text);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Text(text, style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.muted, fontSize: 13)),
    );
  }
}

class _BookTile extends StatelessWidget {
  final BibleBook book;
  const _BookTile({required this.book});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      elevation: 0,
      color: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: ListTile(
        title: Text(book.name),
        trailing: const Icon(Icons.chevron_right, color: AppColors.muted),
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute(builder: (_) => ChapterPickerScreen(book: book)),
        ),
      ),
    );
  }
}

class ChapterPickerScreen extends StatefulWidget {
  final BibleBook book;
  const ChapterPickerScreen({super.key, required this.book});

  @override
  State<ChapterPickerScreen> createState() => _ChapterPickerScreenState();
}

class _ChapterPickerScreenState extends State<ChapterPickerScreen> {
  late Future<int> _chapterCount;

  @override
  void initState() {
    super.initState();
    _chapterCount = context.read<BibleRepository>().getChapterCount(widget.book.code);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.book.name)),
      body: FutureBuilder<int>(
        future: _chapterCount,
        builder: (context, snapshot) {
          if (!snapshot.hasData) {
            return const Center(child: CircularProgressIndicator(color: AppColors.green));
          }
          final count = snapshot.data!;
          return GridView.builder(
            padding: const EdgeInsets.all(16),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 5,
              crossAxisSpacing: 10,
              mainAxisSpacing: 10,
            ),
            itemCount: count,
            itemBuilder: (context, i) {
              final chapter = i + 1;
              return InkWell(
                borderRadius: BorderRadius.circular(10),
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => ChapterScreen(book: widget.book, chapter: chapter, chapterCount: count),
                  ),
                ),
                child: Container(
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(10)),
                  alignment: Alignment.center,
                  child: Text('$chapter', style: const TextStyle(fontWeight: FontWeight.w600)),
                ),
              );
            },
          );
        },
      ),
    );
  }
}
