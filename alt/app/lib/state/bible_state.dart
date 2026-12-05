import 'package:flutter/foundation.dart';

import '../data/bible_repository.dart';
import '../models/verse.dart';

class BibleState extends ChangeNotifier {
  final BibleRepository repository;

  BibleState(this.repository);

  Set<String> bookmarkKeys = {};
  Set<String> favoriteKeys = {};

  String _key(BibleVerse v) => '${v.bookCode}:${v.chapter}:${v.verse}';

  bool isBookmarked(BibleVerse v) => bookmarkKeys.contains(_key(v));
  bool isFavorite(BibleVerse v) => favoriteKeys.contains(_key(v));

  Future<void> refreshMarks() async {
    bookmarkKeys = await repository.getBookmarkKeys();
    favoriteKeys = await repository.getFavoriteKeys();
    notifyListeners();
  }

  Future<void> toggleBookmark(BibleVerse v) async {
    await repository.toggleBookmark(v);
    await refreshMarks();
  }

  Future<void> toggleFavorite(BibleVerse v) async {
    await repository.toggleFavorite(v);
    await refreshMarks();
  }
}
