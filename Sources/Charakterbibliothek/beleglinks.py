"""Editionstreue Namenslinks für wörtliche Zitate in allen Ansichten der Dossiers."""
from collections import defaultdict
from functools import lru_cache
import json
import re


def utf16(text):
    return len(text.encode("utf-16-le")) // 2


def attach_evidence_links(entries, data, luther_text, luther_key):
    def read(path):
        return json.loads(path.read_text(encoding="utf-8"))

    @lru_cache(maxsize=None)
    def mentions(edition):
        # Bei einem Erstaufbau entstehen die Namenstabellen aus dem Register.
        # Der anschließende Lauf bindet ihre Links auch in die Dossiers ein.
        path = data / 'figureMentions' / (edition + '.json')
        return read(path) if path.is_file() else {}

    chapters = defaultdict(list)
    for edition, books in read(data / 'editions/index.json').items():
        for book in books:
            for index, label in enumerate(book['sections']):
                if label.startswith('Kapitel '):
                    chapters[(edition, book['name'], label[8:])].append((book['id'], index))

    @lru_cache(maxsize=None)
    def sections(edition):
        return read(data / 'editions' / (edition + '.json'))

    @lru_cache(maxsize=None)
    def historical_verses(edition, ref):
        reference = re.fullmatch(r'(.+) (\d+),(\d+[a-z]?)', ref)
        if not reference:
            return []
        book, chapter, verse = reference.groups()
        locations = chapters[(edition, 'Psalmen' if book == 'Psalm' else book, chapter)]
        result = []
        # Manche Menge-Kapitel sind auf mehrere gleich betitelte Abschnitte
        # verteilt. Erst Versnummer und wörtliches Zitat entscheiden.
        for book_id, index in locations:
            section = sections(edition)[book_id][index]
            for marker in re.finditer(r'^' + verse + r'[ \t]+', section, re.MULTILINE):
                next_verse = re.search(r'^\d+[a-z]?(?:[-–]\d+[a-z]?)?[ \t]+', section[marker.end():], re.MULTILINE)
                end = marker.end() + next_verse.start() if next_verse else len(section)
                text = section[marker.end():end].rstrip()
                result.append((text, utf16(section[:marker.end()]), book_id, index))
        return result

    @lru_cache(maxsize=None)
    def quoted_links(text, ref):
        # Der letzte ausgewiesene Beleg kann einem redaktionellen Abschnittstitel
        # folgen, der ebenfalls in Anführungszeichen steht.
        quoted = re.search(r'„([^„“]*)“\.?$', text)
        if not quoted:
            return []
        before = text[:quoted.start()]
        if before.endswith("Menge (Verswortlaut) "):
            edition = 'menge'
        elif before.endswith("Griechischer Verswortlaut "):
            edition = 'septuaginta'
        elif before.startswith("Luther 1912 nennt "):
            edition = 'luther'
        else:
            return []
        if edition == 'luther':
            candidates = [(luther_text(ref), 0, luther_key(ref))]
        else:
            candidates = [(original, start, f'{book_id}.{index}')
                          for original, start, book_id, index in historical_verses(edition, ref)]
        display = quoted[1].removeprefix('… ').removesuffix(' …')
        needle = re.sub(r'\s', ' ', display)
        if not needle:
            return []
        matches = []
        for source, verse_offset, key in candidates:
            normalized = re.sub(r'\s', ' ', source)
            first = normalized.find(needle)
            if first < 0:
                continue
            if normalized.find(needle, first + 1) != -1:
                return []
            matches.append((verse_offset + utf16(source[:first]), key))
        if len(matches) != 1:
            return []
        source_start, key = matches[0]
        source_end = source_start + utf16(display)
        target_start = utf16(text[:quoted.start(1) + quoted[1].index(display)])
        return [[a - source_start + target_start, b - source_start + target_start, pid]
                for a, b, pid in mentions(edition).get(key, []) if source_start <= a and b <= source_end]

    for person in entries:
        edition = person.get('basisEdition')
        if edition:
            ref = person['refs'][0]
            options = historical_verses(edition, ref)
            if len(options) != 1:
                raise ValueError(f'Einzelbeleg für {person["id"]} in {edition}, {ref} nicht eindeutig.')
            text, offset, book_id, index = options[0]
            excerpt = dict(ref=ref, text=text, edition=edition, bookId=book_id, section=index)
            spans = [[a-offset, b-offset, pid] for a, b, pid in mentions(edition).get(f'{book_id}.{index}', [])
                     if offset <= a and b <= offset + utf16(text)]
            if spans:
                excerpt['links'] = spans
            person['refExcerpt'] = excerpt
        else:
            excerpt = person['refExcerpt']
            if excerpt and excerpt['text'] == luther_text(excerpt['ref']):
                found = mentions('luther').get(luther_key(excerpt['ref']))
                if found:
                    excerpt['links'] = found
        links = quoted_links(person['description'], person['refs'][0])
        if links:
            person['descriptionLinks'] = links
        for phase in person['phases']:
            links = quoted_links(phase['text'], phase['ref'])
            if links:
                phase['textLinks'] = links
