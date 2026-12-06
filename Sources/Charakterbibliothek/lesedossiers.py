"""Verbindet eigenständige Lesetexte mit den belegten Daten für die App."""
import json

from beleglinks import attach_evidence_links


def fields(record, names):
    return {key: record[key] for key in names if key in record}


def relation_key(relation):
    return relation['target'], relation['kind'], relation['ref']


def build_reader_dossiers(here, entries, artwork, verse, refkey, redirects, identity_records):
    data_dir = here.parent.parent / 'src/data'
    texts = json.loads((here / 'Lesetexte.json').read_text(encoding='utf-8'))
    identifiers = {p['id'] for p in entries}
    if identifiers != texts.keys():
        raise ValueError(f'Figuren ohne passenden Lesetext: {identifiers ^ texts.keys()}')

    identity_notes = {entry['primary']: entry['note'] for entry in identity_records}
    dossiers = []
    for person in entries:
        reader = texts[person['id']]
        dossier = fields(person, ('id', 'name', 'aliases', 'type', 'role', 'refs',
                                 'incoming', 'artwork', 'parallelRefs', 'basisEdition'))
        dossier.update(fields(reader, ('name', 'description', 'identityNote', 'additionalNotes')))
        if person['id'] in identity_notes:
            dossier['identityNote'] = identity_notes[person['id']]
        dossier['phases'] = [fields(phase, ('label', 'ref', 'text')) for phase in reader.get('phases', [])]
        notes = {relation_key(r): r['note'] for r in reader.get('relationNotes', [])}
        dossier['family'] = []
        for relation in person['family']:
            item = fields(relation, ('target', 'kind', 'ref', 'uncertain'))
            if relation_key(relation) in notes:
                item['note'] = notes[relation_key(relation)]
            dossier['family'].append(item)

        # Der Verswortlaut stammt aus der jeweiligen Leseausgabe.
        excerpt = person['refExcerpt']
        dossier['refExcerpt'] = {'ref': excerpt['ref'], 'text': verse(excerpt['ref'])} if excerpt else ''
        dossiers.append(dossier)

    # Links innerhalb von Zitaten hängen von den Zeichenpositionen der Lesefassung ab.
    attach_evidence_links(dossiers, data_dir, verse, refkey)
    for dossier in dossiers:
        dossier.pop('basisEdition', None)
    motifs = {key: fields(motif, ('title', 'reference', 'description')) for key, motif in artwork.items()}
    content = json.dumps({'figuren': dossiers, 'motive': motifs, 'redirects': redirects}, ensure_ascii=False, separators=(',', ':'))
    (data_dir / 'figureDossiers.json').write_text(content + '\n', encoding='utf-8')
