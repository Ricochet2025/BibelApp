import 'dart:io';

import 'package:flutter/services.dart' show rootBundle;
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:sqflite/sqflite.dart';

import '../models/verse.dart';

/// Kapselt den Zugriff auf die gebündelte Bibeltext-Datenbank (Lutherbibel 1912,
/// gemeinfrei) sowie die lokalen Nutzerdaten (Lesezeichen, Favoriten).
class BibleRepository {
  Database? _db;

  Future<Database> get db async => _db ??= await _open();

  Future<Database> _open() async {
    final docsDir = await getApplicationDocumentsDirectory();
    final dbPath = p.join(docsDir.path, 'bibel.sqlite');
    if (!await File(dbPath).exists()) {
      final bytes = await rootBundle.load('assets/bibel.sqlite');
      await File(dbPath).writeAsBytes(
        bytes.buffer.asUint8List(bytes.offsetInBytes, bytes.lengthInBytes),
        flush: true,
      );
    }
    final database = await openDatabase(dbPath, version: 1, onOpen: _ensureUserTables);
    await _ensureUserTables(database);
    return database;
  }

  Future<void> _ensureUserTables(Database database) async {
    await database.execute('''
      CREATE TABLE IF NOT EXISTS bookmarks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_code TEXT NOT NULL,
        chapter INTEGER NOT NULL,
        verse INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        UNIQUE(book_code, chapter, verse)
      )
    ''');
    await database.execute('''
      CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_code TEXT NOT NULL,
        chapter INTEGER NOT NULL,
        verse INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        UNIQUE(book_code, chapter, verse)
      )
    ''');
  }

  Future<List<BibleBook>> getBooks() async {
    final database = await db;
    final rows = await database.query('books', orderBy: 'book_order');
    return rows.map(BibleBook.fromRow).toList();
  }

  Future<int> getChapterCount(String bookCode) async {
    final database = await db;
    final result = await database.rawQuery(
      'SELECT MAX(chapter) as m FROM verses WHERE book_code = ?',
      [bookCode],
    );
    return (result.first['m'] as int?) ?? 0;
  }

  Future<List<BibleVerse>> getChapter(String bookCode, int chapter) async {
    final database = await db;
    final rows = await database.rawQuery('''
      SELECT verses.id, verses.book_code, books.name as book_name, verses.chapter, verses.verse, verses.text
      FROM verses JOIN books ON books.code = verses.book_code
      WHERE verses.book_code = ? AND verses.chapter = ?
      ORDER BY verses.verse
    ''', [bookCode, chapter]);
    return rows.map(BibleVerse.fromRow).toList();
  }

  Future<List<BibleVerse>> search(String query, {int limit = 100}) async {
    final database = await db;
    final sanitized = query.replaceAll('"', ' ').trim();
    if (sanitized.isEmpty) return [];
    final rows = await database.rawQuery('''
      SELECT verses.id, verses.book_code, books.name as book_name, verses.chapter, verses.verse, verses.text
      FROM verses_fts
      JOIN verses ON verses.id = verses_fts.rowid
      JOIN books ON books.code = verses.book_code
      WHERE verses_fts MATCH ?
      ORDER BY verses.book_order, verses.chapter, verses.verse
      LIMIT ?
    ''', ['"$sanitized"*', limit]);
    return rows.map(BibleVerse.fromRow).toList();
  }

  Future<void> toggleBookmark(BibleVerse verse) async {
    final database = await db;
    final existing = await database.query(
      'bookmarks',
      where: 'book_code = ? AND chapter = ? AND verse = ?',
      whereArgs: [verse.bookCode, verse.chapter, verse.verse],
    );
    if (existing.isNotEmpty) {
      await database.delete('bookmarks', where: 'id = ?', whereArgs: [existing.first['id']]);
    } else {
      await database.insert('bookmarks', {
        'book_code': verse.bookCode,
        'chapter': verse.chapter,
        'verse': verse.verse,
        'created_at': DateTime.now().millisecondsSinceEpoch,
      });
    }
  }

  Future<void> toggleFavorite(BibleVerse verse) async {
    final database = await db;
    final existing = await database.query(
      'favorites',
      where: 'book_code = ? AND chapter = ? AND verse = ?',
      whereArgs: [verse.bookCode, verse.chapter, verse.verse],
    );
    if (existing.isNotEmpty) {
      await database.delete('favorites', where: 'id = ?', whereArgs: [existing.first['id']]);
    } else {
      await database.insert('favorites', {
        'book_code': verse.bookCode,
        'chapter': verse.chapter,
        'verse': verse.verse,
        'created_at': DateTime.now().millisecondsSinceEpoch,
      });
    }
  }

  Future<Set<String>> getBookmarkKeys() async {
    final database = await db;
    final rows = await database.query('bookmarks');
    return rows.map((r) => '${r['book_code']}:${r['chapter']}:${r['verse']}').toSet();
  }

  Future<Set<String>> getFavoriteKeys() async {
    final database = await db;
    final rows = await database.query('favorites');
    return rows.map((r) => '${r['book_code']}:${r['chapter']}:${r['verse']}').toSet();
  }

  Future<List<BibleVerse>> getBookmarkedVerses() async {
    final database = await db;
    final rows = await database.rawQuery('''
      SELECT verses.id, verses.book_code, books.name as book_name, verses.chapter, verses.verse, verses.text
      FROM bookmarks
      JOIN verses ON verses.book_code = bookmarks.book_code
        AND verses.chapter = bookmarks.chapter AND verses.verse = bookmarks.verse
      JOIN books ON books.code = verses.book_code
      ORDER BY bookmarks.created_at DESC
    ''');
    return rows.map(BibleVerse.fromRow).toList();
  }

  Future<List<BibleVerse>> getFavoriteVerses() async {
    final database = await db;
    final rows = await database.rawQuery('''
      SELECT verses.id, verses.book_code, books.name as book_name, verses.chapter, verses.verse, verses.text
      FROM favorites
      JOIN verses ON verses.book_code = favorites.book_code
        AND verses.chapter = favorites.chapter AND verses.verse = favorites.verse
      JOIN books ON books.code = verses.book_code
      ORDER BY favorites.created_at DESC
    ''');
    return rows.map(BibleVerse.fromRow).toList();
  }
}
