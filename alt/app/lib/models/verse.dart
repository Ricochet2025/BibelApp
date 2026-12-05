class BibleBook {
  final String code;
  final String name;
  final String testament;
  final int order;

  BibleBook({required this.code, required this.name, required this.testament, required this.order});

  factory BibleBook.fromRow(Map<String, Object?> row) => BibleBook(
        code: row['code'] as String,
        name: row['name'] as String,
        testament: row['testament'] as String,
        order: row['book_order'] as int,
      );
}

class BibleVerse {
  final int id;
  final String bookCode;
  final String bookName;
  final int chapter;
  final int verse;
  final String text;

  BibleVerse({
    required this.id,
    required this.bookCode,
    required this.bookName,
    required this.chapter,
    required this.verse,
    required this.text,
  });

  String get reference => '$bookName $chapter,$verse';

  factory BibleVerse.fromRow(Map<String, Object?> row) => BibleVerse(
        id: row['id'] as int,
        bookCode: row['book_code'] as String,
        bookName: (row['book_name'] as String?) ?? row['book_code'] as String,
        chapter: row['chapter'] as int,
        verse: row['verse'] as int,
        text: row['text'] as String,
      );
}
