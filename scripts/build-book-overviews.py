"""Compile the editorial book summaries to the offline catalog used by Metro."""

import argparse
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'Sources/Buchueberblicke.md'
OUTPUT = ROOT / 'src/data/bookOverviews.json'
BOOK = re.compile(r'^### .+? <!-- ([a-z0-9. ]+) -->$')
REFERENCE = re.compile(r'[1-9]\d*(?:,[1-9]\d*(?:–[1-9]\d*)?)?')


def compile_overviews():
    overviews = {}
    for block in re.split(r'(?=^#{2,3} )', SOURCE.read_text(encoding='utf-8'), flags=re.M):
        heading, _, body = block.partition('\n')
        if not heading.startswith('### '):
            continue
        match = BOOK.fullmatch(heading)
        prose, marker, citations = body.strip().partition('\n\n**Zum Nachlesen** ')
        refs = citations.split(' · ')
        if not match or not marker or not prose or not all(REFERENCE.fullmatch(ref) for ref in refs):
            raise ValueError(f'Unvollständiger Überblick: {heading}')
        content = {'text': prose, 'references': refs}
        for key in match[1].split():
            if key in overviews:
                raise ValueError(f'Doppelte Kennung: {key}')
            overviews[key] = content
    return json.dumps(overviews, ensure_ascii=False, indent=2) + '\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Prüft den vorhandenen App-Export')
    options = parser.parse_args()
    result = compile_overviews()
    if options.check:
        if not OUTPUT.is_file() or OUTPUT.read_text(encoding='utf-8') != result:
            parser.exit(1, 'Der Buchüberblick-Export entspricht nicht der Dokumentation.\n')
    else:
        OUTPUT.write_text(result, encoding='utf-8')
