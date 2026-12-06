"""Erzeugt die eigenständig lesbare Offline-Bibliothek aus den redaktionellen Quellen."""
import base64
import csv
from itertools import chain
import hashlib
import json
import re
import unicodedata
from collections import defaultdict

from beleglinks import attach_evidence_links
from identitaeten import bereinigen
from lesedossiers import build_reader_dossiers
from portraetseiten_bauen import build_app_data, portrait_records
from portraetseiten_html import build_html
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parent.parent

def read(path):
    return json.loads(path.read_text())

def key(s):
    s = s.casefold().replace("ß", "ss")
    return re.sub(r"[^a-z0-9]+", "", "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c)))

def slug(s):
    s = "".join(c for c in unicodedata.normalize("NFKD", s.casefold()) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", s.replace("ß", "ss")).strip("-")

def unique(items):
    return list(dict.fromkeys(x for x in items if x))

def lines(filename, count):
    for n, line in enumerate((HERE / filename).read_text().splitlines(), 1):
        if line.strip() and not line.startswith("#"):
            fields = line.split("|")
            if len(fields) != count:
                raise ValueError(f"{filename}:{n} – {len(fields)} statt {count} Felder")
            yield fields

names = read(PROJECT / "src/data/bookNames.json")
bible = read(PROJECT / "src/data/luther1912.json")
books = {key(v[0]): k for k, v in names.items()}
books.update({key(k): v for k, v in {"Psalm":"psa","Esther":"est","Ruth":"rut","Ezechiel":"eze","Offenbarung des Johannes":"rev","Hohelied":"sol","Kohelet":"ecc","Jesaja":"isa"}.items()})

def verse_ref(ref):
    m = re.match(r"^(.+?)\s+(\d+),(\d+)",ref.strip())
    if not m or ref.strip()[m.end():m.end()+1].isalpha() or key(m[1]) not in books:
        return None
    return (books[key(m[1])], int(m[2]), int(m[3]))
def refkey(ref):
    t = verse_ref(ref)
    return ".".join(map(str,t)) if t else ""
def verse(ref):
    t = verse_ref(ref)
    if t and t[0] in bible and 0 < t[1] <= len(bible[t[0]]) and 0 < t[2] <= len(bible[t[0]][t[1]-1]):
        return bible[t[0]][t[1]-1][t[2]-1]
    return ""

people = {}
register = read(HERE / "Personenregister.json")
ids_by_name = defaultdict(set)
def index(p):
    for n in [p["name"], *p.get("aliases",[]), p.get("sourceName",""), p.get("originalName","")]:
        if n: ids_by_name[key(n)].add(p["id"])
def identify(labels, ref):
    labels=unique([part for s in labels if s for part in (s, re.split(r" [(]|,",s)[0])])
    matches=set()
    for s in labels:
        matches |= ids_by_name[key(s)]
    rk=refkey(ref)
    if rk and matches:
        exact=[i for i in matches if rk in people[i].get("sourceRefs",())]
        if len(exact)==1:return exact[0]
        if not exact:
            near=[i for i in matches if any(r.rsplit(".",1)[0]==rk.rsplit(".",1)[0] for r in people[i].get("sourceRefs",()))]
            if len(near)==1:return near[0]
    for s in labels:
        candidates=ids_by_name[key(s)]
        if len(candidates)==1:return next(iter(candidates))
    return next(iter(matches)) if len(matches)==1 else None
for p in register:
    p=dict(p); p["originalName"]=p["name"];p["type"]="Namenlose Person" if p.get("unnamed") else "Person";p["origin"]=["Personenregister"];p["phases"]=[];p["links"]=[];people[p["id"]]=p;index(p)

bereinigen(people)
ids_by_name.clear()
for person in people.values():
    index(person)

def add_record(pid, name, kind, origin):
    p=dict(id=pid,name=name,aliases=[],type=kind,origin=[origin],refs=[],sourceRefs=[],relations=[],phases=[],links=[])
    if pid in people: raise ValueError(pid)
    people[pid]=p;index(p)
    return p

def attach(p, data, origin, rename=False):
    if rename and data['name']!=p['name']:
        p['aliases']=unique([p['name'],*p['aliases'],*data.get('aliases',[])])
        p['name']=data['name']
    else:p['aliases']=unique([*p['aliases'],*data.get('aliases',[])])
    p['origin']=unique([*p['origin'],origin]);index(p)
    if data.get('description'):
        if p.get('description') and p['description']!=data['description']:p.setdefault('additionalNotes',[]).append(data['description'])
        else:p['description']=data['description']
    if data.get('basisEdition'):
        p['basisEdition']=data['basisEdition']
    if data.get('identityNote'):
        p['identityNote']=data['identityNote']
    if data.get('designNote'):
        p['designNote']=data['designNote']
    if data.get('parallelRefs'):
        p['parallelRefs']=unique([*p.get('parallelRefs',[]),*data['parallelRefs']])
    for phase in data.get('phases',[]):
        if not all(phase.get(k) for k in ('label','ref','look','presence','reason')):raise ValueError((p['id'],phase))
        p['phases'].append(dict(phase,text=phase.get('text') or data['description']))
    p['links']+=data.get('relations',[])
    p.setdefault('artwork',[]).extend(data.get('artwork') or [])
    p['refs']=unique([*p['refs'],data.get('basisRef',''),*data.get('refs',[]),*[q.strip() for ph in data.get('phases',[]) for q in ph['ref'].split(';') if q.strip()]])

def split_refs(pid,book):
    p=people[pid]
    p['refs']=[r for r in p['refs'] if not (verse_ref(r) and verse_ref(r)[0]==book)]
    p['sourceRefs']=[r for r in p['sourceRefs'] if r.split('.')[0]!=book]
split_refs('tipnr-G2491H','rev')
split_refs('tipnr-G1216','3jo')
split_refs('tipnr-G4613I','luk')
people['tipnr-G2491H']['identityNote']='Der Seher Johannes hat ein eigenes Dossier. Die Gleichsetzung ist in der Auslegung umstritten.'
people['tipnr-G2424G']['identityNote']='Einige alttestamentliche Registerverweise sind christologische Lesarten. Die Evangelien erzählen die Lebensgeschichte Jesu.'
people['tipnr-G1216']['identityNote']='Der im dritten Johannesbrief empfohlene Demetrius hat ein eigenes Dossier. Eine Gleichsetzung ist ungesichert.'
people['tipnr-G4613I']['identityNote']='Der Gastgeber in Betanien und der Pharisäer in Lukas 7 werden hier getrennt geführt.'
# Leicht verwechslungsfähige Namen und szenische Deutungen mit expliziter Handzuordnung.
curated_map={'Johannes, Seher der Offenbarung':'red-johannes-patmos','Priska':'tipnr-G4252','Johannes der Täufer':'tipnr-G2491G','Johannes, Sohn des Zebedäus':'tipnr-G2491H','Jakobus, Sohn des Zebedäus':'tipnr-G2385G','Josef, Mann Marias':'tipnr-G2501G','Jesus von Nazareth':'tipnr-G2424G','Maria, Mutter Jesu':'tipnr-G3137G','Maria von Betanien':'tipnr-G3137J','Maria Magdalena':'tipnr-G3137I','Markus':'tipnr-G3138'}
for filename in ('Portraets-AT.json','Portraets-NT.json','Alter-Belegstellen.json'):
    if not (HERE / filename).exists():continue
    for d in read(HERE / filename):
        pid=d.get('id') or curated_map.get(d['name']) or identify([d['name'],*d.get('aliases',[])], d['basisRef'])
        if pid=='red-johannes-patmos' and pid not in people:add_record(pid,d['name'],'Person','Porträt')
        if pid not in people:raise ValueError(('Porträt nicht zugeordnet',d['name'],d['basisRef'],pid))
        attach(people[pid],d,'Porträt',rename=filename.startswith('Portraets-'))

for pid, ref, description, look, presence, reason in chain(lines("Bildnotizen-AT.txt",6),lines("Bildnotizen-NT.txt",6)):
    p=people[pid]
    attach(p,dict(name=p['name'],description=description,phases=[dict(label='In der Erzählung oder im Brief',ref=ref,text=description,look=look,presence=presence,reason=reason)]),'Porträt')

scene_map={'Tochter des Pharao':'tipnr-H6547O','Frau Hesekiels':'tipnr-H3168I','Michael, der Engelfürst':'tipnr-H4317Q','Geliebte im Hohenlied':'tipnr-H7759','Tochter Jakobs, Dina':'tipnr-H1783'}
scene_map.update({p['originalName']:p['id'] for p in people.values() if p.get('unnamed')})
scene_map.update({'Adrammelech, Gott von Sefarwajim':'tipnr-H0152G','Anammelech, Gott von Sefarwajim':'tipnr-H6048','Baal-Sebub von Ekron':'tipnr-H1176'})
scene_map.update({'Ältere Tochter Lots':'tipnr-H3876H','Jüngere Tochter Lots':'tipnr-H3876I'})
for fn in ('Szenenfiguren.txt','Szenen-Ergaenzung.txt'):
    if not (HERE / fn).exists(): continue
    for kind,name,refs,desc,look,pose,why in lines(fn,7):
        pid=scene_map.get(name)
        if not pid:
            exact=ids_by_name[key(name)]
            pid=next(iter(exact)) if len(exact)==1 else 'sz-'+slug(name)
        p=people.get(pid) or add_record(pid,name,kind,'Szenenregister')
        if kind in ('Vision','Personifikation','Tierfigur','Kollektiv','Gleichnis','Kultgestalt','Kultbild','Gruppe'):p['type']=kind
        attach(p,dict(name=name,description=desc,refs=[s.strip() for s in refs.split(';')],phases=[dict(label='In der Szene',ref=refs,text=desc,look=look,presence=pose,reason=why)]),'Szenenregister',rename=name in ('Adrammelech, Gott von Sefarwajim','Anammelech, Gott von Sefarwajim','Baal-Sebub von Ekron'))

extra_xref={}
for d in read(HERE/'Ergaenzungsbuecher.json'):
    pid=d['id']
    if d.get('externalNames') or d.get('coreRef'):
        matched=identify([*d.get('externalNames',[]),d['name']],d.get('coreRef',''))
        if not matched:raise ValueError(('Zusatzbezug offen',pid,d.get('externalNames'),d.get('coreRef')))
        pid=matched
    extra_xref[d['id']]=pid
    p=people.get(pid) or add_record(pid,d['name'],d.get('type','Person'),'Ergänzungsbücher')
    attach(p,d,'Ergänzungsbücher')
    if d['name']!=p['name']:p['aliases']=unique([*p['aliases'],d['name']]);index(p)
    if d.get('coreRef'):p['refs']=unique([*p['refs'],d['coreRef']])

scene_phase_ids={'Ahija von Silo':'tipnr-H0281H','Tochter Jakobs, Dina':'tipnr-H1783'}
replace_phases=defaultdict(list)
for name,label,ref,t,l,p,r in lines('Szenenphasen.txt',7):
    pid=scene_phase_ids.get(name) or scene_map.get(name) or identify([name],ref)
    if not pid:raise ValueError(('Szenenphase',name))
    replace_phases[pid].append(dict(label=label,ref=ref,text=t,look=l,presence=p,reason=r))
for pid,phases in replace_phases.items():
    people[pid]['phases']=phases
    people[pid]['refs']=unique([*people[pid]['refs'],*[x.strip() for ph in phases for x in ph['ref'].split(';')]])
    if pid=='tipnr-H0281H':people[pid]['aliases'].append('Ahija von Silo')

if (HERE / 'Altersnachtrag.json').is_file():
    for record in read(HERE / 'Altersnachtrag.json'):
        pid = record['id']
        if pid not in people and pid.startswith('red-'):
            add_record(pid,record['name'],record['type'],'Porträt')
        person=people[pid]
        attach(person,record,'Porträt')
        for phase in person['phases'][:]:
            if 'beforeLabel' in phase:
                before=phase.pop('beforeLabel')
                person['phases'].remove(phase)
                position=next(i for i,other in enumerate(person['phases']) if other['label']==before)
                person['phases'].insert(position,phase)

for record in read(HERE / 'Lesarten.json'):
    person = add_record(record['id'], record['name'], record['type'], 'Ausgabenspezifische Lesart')
    attach(person, record, 'Ausgabenspezifische Lesart')

for pid, numbers in lines('Bildbezuege.txt',2):
    people[pid].setdefault('artwork',[]).extend(int(n) for n in numbers.split(','))

for a,kind,b,ref in lines('Beziehungen-Szenen.txt',4):
    pid=scene_map.get(a) or identify([a],ref)
    if not pid:raise ValueError(('Szenenbeziehung',a))
    people[pid]['links'].append(dict(kind=kind,targetName=b,ref=ref))
if (HERE/'Szenenfamilien.json').exists():
    for d in read(HERE/'Szenenfamilien.json'):
        pid=identify([d['a']],d['ref'])
        if not pid:raise ValueError(('Szenenfamilie',d))
        people[pid]['links'].append(dict(kind=d['kind'],targetName=d['b'],ref=d['ref']))

# Verschiedene redaktionelle Bezeichnungen derselben belegten Szene oder Person.
# ID-Verweise in den Quellen bleiben auch nach der Zusammenführung auflösbar.
retired={}
identity_records = read(HERE / 'Personengleichsetzungen.json')
merged_ids = {item['primary'] for item in identity_records}
reader_texts = read(HERE / 'Lesetexte.json')
for item in [*read(HERE / 'Szenengleichsetzungen.json'), *identity_records]:
    primary,secondary=item['primary'],item['secondary']
    target=people[primary]
    alternate=people.pop(secondary)
    if primary in retired or secondary in retired or secondary in retired.values():
        raise ValueError(f'Ungültige Weiterleitung von {secondary} nach {primary}')
    retired[secondary]=primary
    target['aliases']=unique([*target.get('aliases',[]),alternate['name'],*alternate.get('aliases',[])])
    if 'note' in item:
        target['aliases'] = unique([target['name'], *target['aliases'], *item['aliases']])
        target['name'] = item['name']
        target['identityNote'] = item['note']
    target['origin']=unique([*target['origin'],*alternate['origin']])
    for field in ('refs','sourceRefs','artwork','parallelRefs'):
        target[field]=unique([*target.get(field,[]),*alternate.get(field,[])])
    if 'note' in item:
        target['description'] = reader_texts[primary]['description']
    elif not target.get('description'):
        target['description']=alternate.get('description','')
    elif alternate.get('description') and target['description']!=alternate['description']:
        target.setdefault('additionalNotes',[]).append(alternate['description'])
    target.setdefault('additionalNotes',[]).extend(alternate.get('additionalNotes',[]))
    target['additionalNotes']=unique(target['additionalNotes'])
    target['links'].extend(alternate.get('links',[]))
    target['relations'].extend(alternate.get('relations',[]))
    if not target['phases']:
        target['phases']=alternate['phases']
    else:
        for phase in alternate['phases']:
            if phase['label']!='In der Szene' and phase not in target['phases']:
                target['phases'].append(phase)
    if alternate.get('identityNote') and 'note' not in item:
        target.setdefault('additionalNotes',[]).append(alternate['identityNote'])
for person in people.values():
    for r in person.get('relations',[]):
        r['target']=retired.get(r['target'],r['target'])
ids_by_name.clear()
for person in people.values():
    index(person)
extra_xref={k:retired.get(v,v) for k,v in extra_xref.items()}

for pid, names_text in lines('Szenennamen.txt',2):
    person=people[pid]
    person['aliases']=unique([*person['aliases'],*names_text.split(';')])
    index(person)

# Die Importbezeichnungen nennen die Rolle der Zielperson. Kuratierte Texte
# können die Richtung entweder aus Sicht der Haupt- oder der Zielperson formulieren.
relation_label={'vater':'Vater','mutter':'Mutter','kind':'Kind','geschwister':'Geschwister','partner':'Eheverbindung','vorfahr':'Vorfahr','nachkomme':'Nachkomme','schwiegermutter':'Schwiegermutter','schwiegertochter':'Schwiegertochter','adoptivmutter':'Adoptivmutter','adoptivsohn':'Adoptivsohn','schwiegersohn':'Schwiegersohn'}
def relation_group(kind):
    if any(w in kind.casefold() for w in ('heirat','verheirat','gatt','vater','mutter','eltern','sohn','söhn','tochter','töchter','kind','bruder','brüder','schwester','geschwist','enkel','neffe','nichte','onkel','tante','gatte','gattin','ehe','partner','verwand','nachfahr','vorfahr','nachkomm','ahne','halbbr','schwäger','schwager','schwieg','stief','famil','gemahl','groß','adopt','cousin','linie','mündel','pfleg','vormund','gatten','zwilling','nähr','vetter','verschwäger')):return 'Familie'
    return 'Weitere Beziehungen'

corrections={(r['a'],r['name']):r['b'] for r in read(HERE/'Beziehungsziele.json')} if (HERE/'Beziehungsziele.json').exists() else {}
def candidate(label,ref,subject=None):
    override=corrections.get((subject['id'],label)) if subject else None
    if override:
        override=retired.get(override,override)
        if override not in people:raise ValueError(('Beziehungsziel',override))
        return override
    if label in retired:return retired[label]
    if label in people:return label
    if label in extra_xref:return extra_xref[label]
    matches=ids_by_name[key(label)]
    if subject:
        direct=[r['target'] for r in subject.get('relations',[]) if r.get('target') in matches]
        if len(set(direct))==1:return direct[0]
    # Bei mehreren gleichnamigen Angehörigen hat der direkte Namensbeleg Vorrang.
    return identify([label],ref)

for p in people.values():
    links=[]
    for r in p.get('relations',[]):
        links.append(dict(kind=relation_label.get(r['kind'],r['kind']),target=r['target'],category='Familie',ref=r.get('ref',''),uncertain=r.get('uncertain',False),note=r.get('note',''),source='STEPBible TIPNR' if not r.get('ref') else 'Register mit Belegstelle'))
    for r in p['links']:
        label=r.get('targetName',r.get('target',''))
        target=candidate(label,r.get('ref',''),p)
        if target==p['id']:target=None
        entry=dict(kind=r['kind'],category=relation_group(r['kind']),ref=r.get('ref',''),source='Redaktioneller Beleg')
        if r.get('uncertain'):entry['uncertain']=True
        if r.get('note'):entry['note']=r['note']
        if target:entry['target']=target
        else:entry['name']=label
        links.append(entry)
    # Nur wirklich gleiche Aussagen werden zusammengeführt. Bei abweichenden
    # Überlieferungen bleibt die gesondert bezeichnete Aussage beim Text.
    clean=[]; seen=set()
    for r in links:
        k=(r.get('target') or r.get('name'),r['kind'].casefold(),r['ref'])
        if k not in seen:seen.add(k);clean.append(r)
    # In Parallelfassungen kann derselbe Sohn einmal als „Kind“ und einmal
    # vom Vater aus als „Vater von“ verzeichnet sein. Eine Beziehung zeigt
    # beide Belegstellen. Verschiedene Aussagen und Unsicherheiten bleiben getrennt.
    family = []
    grouped = {}
    kinds = {'Kind': 'kind', 'Vater von': 'kind', 'Elternteil von': 'kind',
             'Vater': 'eltern', 'Mutter': 'eltern', 'Sohn von': 'eltern', 'Kind von': 'eltern'}
    for rel in clean:
        rid = rel.get('target')
        if (p['id'] not in merged_ids and rid not in merged_ids) or rel['kind'] not in kinds or not rid:
            family.append(rel)
            continue
        group = (rid, kinds[rel['kind']], bool(rel.get('uncertain')), rel.get('note', ''))
        previous = grouped.get(group)
        if previous is None:
            grouped[group] = rel
            family.append(rel)
        else:
            previous['ref'] = '; '.join(unique([*previous['ref'].split('; '), rel['ref']]))
    p['family'] = family

# Die Familienlisten belegen dieselbe Verbindung an mehreren Stellen, zum
# Teil unter anderen Namen. Beide Richtungen im Stammbaum nennen die Belege.
for child, parent, refs in [
    ('tipnr-H2139J', 'tipnr-H0623G', ['1. Chronik 25,2', '1. Chronik 9,15', 'Nehemia 11,17', 'Nehemia 12,35']),
    ('tipnr-H4316G', 'tipnr-H2139J', ['1. Chronik 9,15', 'Nehemia 11,17', 'Nehemia 12,35']),
    ('tipnr-H4983G', 'tipnr-H4316G', ['1. Chronik 9,15', 'Nehemia 11,17', 'Nehemia 12,35']),
    ('tipnr-H3091J', 'tipnr-H3087', ['Esra 3,2', 'Esra 10,18', '1. Esdras 9,19']),
]:
    for subject, target in ((child, parent), (parent, child)):
        edge, = [r for r in people[subject]['family'] if r.get('target') == target]
        edge['ref'] = '; '.join(unique([*edge['ref'].split('; '), *refs]))

# Zusätzlich auffindbare Gegenrichtung für Herkunftspersonen und Erzählfiguren.
# Wer den Link öffnet, liest die ursprüngliche, unveränderte Beziehungsform.
incoming=defaultdict(set)
for p in people.values():
    for r in p['family']:
        if r.get('target') and r.get('category')=='Familie':incoming[r['target']].add(p['id'])
for p in people.values():
    outgoing={r.get('target') for r in p['family'] if r['category']=='Familie'}
    p['incoming']=sorted(incoming[p['id']]-outgoing-{p['id']})

markers = [
    ['eine schmale, gerade Nasenwurzel','einen leicht gebogenen Nasenrücken','eine sanft gerundete Nasenspitze','eine breite Nasenbasis','einen kurzen, klar abgesetzten Nasenrücken','eine weiche Kontur zwischen Stirn und Nase','eine schmale Nasenspitze im Halbprofil','eine lange, flach auslaufende Nasenlinie'],
    ['einen hohen äußeren Brauenbogen','gerade, dicht stehende Brauen','eine links leicht angehobene Braue','breite Brauen mit weichem Auslauf','eine kleine Unterbrechung der rechten Braue','tief angesetzte, sanft gerundete Brauen','eine eng gezeichnete Brauenlinie','kurze Brauen über weit geöffneten Augen'],
    ['ein rundes Kinn','eine schmal zulaufende Kinnlinie','ein kantiges, niedriges Kinn','eine kleine Vertiefung am Kinn','ein weiches Doppellinienprofil am Kinn','ein ovales Untergesicht','eine markante Kinnspitze','einen langen Übergang von Wange zu Kinn'],
    ['kleine anliegende Ohrläppchen','längliche Ohrläppchen','eine breite obere Ohrmuschel','eine weiche Rundung am oberen Ohrrand','ein leicht ausgestelltes linkes Ohr','eine kleine Falte am Ansatz des Ohrläppchens','eine schmale äußere Ohrlinie','einen deutlich gebogenen oberen Ohrrand'],
    ['eine ruhig geschwungene Oberlippe','einen etwas höheren rechten Mundwinkel','eine ausgeprägte Kontur über der Oberlippe','eine schmale, gerade Mundlinie','eine in der Mitte volle Unterlippe','einen kurzen Abstand zwischen Nase und Oberlippe','eine leicht eingezogene Mitte der Oberlippe','weiche, abgerundete Mundwinkel']
]
def entropy(pid):
    return int.from_bytes(hashlib.sha256(pid.encode()).digest()[:8],'big')
def marker(p):
    seed=entropy(p['id'])
    if not re.search('person|genealog|namenlose',p['type'],re.I) and p['type']!='Erzählfigur':return ''
    if p['phases']:
        return ''
    parts=sorted(range(len(markers)),key=lambda i:entropy(p['id']+str(i)))[:3]
    return ', '.join(markers[i][(seed//(8**i))%len(markers[i])] for i in parts)

def role_scene(p,has_family):
    role=p.get('role','')
    ref=p['refs'][0] if p['refs'] else ''
    if role in ('König','Königin','Herrscher','Kaiser','Statthalter','Ethnarch','Fürst'):
        return ('Ein sorgfältig gefalteter Mantel gibt der Figur Volumen.', 'Bei einer Audienz die Füße ruhig setzen und dem jeweiligen Gegenüber das Gesicht zuwenden.', 'Rang lässt sich über Abstand und Stofffall zeigen. Krone und Hoftracht müssen zur konkreten Szene passen.')
    if role in ('Levit','Priester','Hohepriester','Sänger'):
        return ('Für ein neutrales Porträt schlichte Stofflagen und einen schmalen Saum wählen.', 'In der Gruppe mit gut sichtbarem Gesichtsprofil und beschäftigten Händen stehen.', 'Die Zuordnung gibt den sozialen Rahmen. Dienstkleidung oder Musikinstrumente setzen einen passenden Szenenbeleg voraus.')
    if role in ('Prophet','Prophetin','Apostel'):
        return ('Ein beweglicher Überwurf lässt Gesicht und Hände sichtbar.', 'Einen Zuhörenden ansehen, kurz vor der ersten Geste innehalten.', 'Der kleine Abstand zum Gegenüber trägt ein Redemotiv. Die exakte Szene lässt sich am Vers prüfen.')
    if role=='Krieger':
        return ('Ein gegürteter Überwurf lässt die Arme frei.', 'Das Gewicht gleichmäßig verteilen und der Gruppe einen klaren Umriss zuwenden.', 'Für ein Registerporträt reicht die Körperspannung. Eine bestimmte Waffe ist erst mit einem Beleg für die Szene einzusetzen.')
    if re.search(r'zeugte|zeugt|[sS]öhne|Geschlechter|Kinder |Vaters|Brüder|Sohn |Tochter ',verse(ref)) or has_family:
        outfits=['Der Mantel ist über einer Schulter gefaltet.','Zwei einfache Stofflagen bilden eine klare Halslinie.','Eine schmale Gewebekante fasst den Überwurf ein.','Die Tunika sitzt locker unter einem schmalen Stoffgürtel.','Ein schlichtes Schultertuch lässt das Gesicht frei.','Der Stoff fällt in geraden Falten bis zum Gürtel.','Der Saum hat eine einzelne eingewebte Linie.','Ein zurückgelegter Gewandrand gibt die Hände frei.']
        poses=['Im Familienbild leicht zur nächsten Person gewandt stehen.','Den Blick in einer Familiengruppe über die Schulter zur Seite richten.','Kopf und Hände in einem ruhigen Halbprofil halten.','In der Reihe der Generationen den Blickkontakt zum Gegenüber aufnehmen.','Hände als ruhigen Gegenpol zum Blick ins Profil setzen.','In Schulteransicht zum nächsten Gesicht der Gruppe blicken.','Die Hände im Schoß locker übereinanderlegen, den Kopf etwas anheben.','Mit leicht gedrehten Schultern Platz für das nächste Familienmitglied lassen.']
        n=entropy(p['id'])
        return (outfits[n%8],poses[(n//11)%8],'Die Gruppenansicht eignet sich für die belegte Nennung. Eine klare Gesichtsmarke unterscheidet die Figur auch bei ähnlicher Kleidung. Haltung und Stoffform sind Atelierentscheidungen.')
    return ('Ein einfacher Überwurf mit offenem Halsausschnitt hält das Profil frei.','Den Kopf leicht aus der Frontalen drehen und die Hände entspannt sichtbar lassen.','Der Beleg liefert den Textzusammenhang. Eine zurückhaltende Grundfigur lässt sich später für eine konkret belegte Szene einkleiden.')

list_contexts=defaultdict(list)
for bk,ch,a,b,remark in lines('Listenstellen.txt',5):
    list_contexts[(bk,int(ch))].append((int(a),int(b),remark))

def passage_context(p):
    for ref in p['refs'][:2]:
        loc=verse_ref(ref)
        if loc:
            for a,b,t in list_contexts[(loc[0],loc[1])]:
                if a<=loc[2]<=b:return t.format(n=p['name'])
    return ''

def distinct_clause(p,ref):
    text=verse(ref)
    parts=list(re.finditer(r'[^:;.!?]+',text))
    words=[key(x) for x in [p['name'],*p['aliases']] if x]
    for m in parts:
        fragment=m.group().strip(' ,')
        tokens=set(key(w) for w in re.findall(r"[\w’-]+",fragment))
        if tokens.intersection(words) and 25<len(fragment)<170:
            return fragment
    return ''

def register_description(p):
    fam=[r for r in p['family'] if r.get('target') and not r.get('uncertain') and r['source'].startswith(('STEP','Register'))]
    f=defaultdict(list)
    for r in fam:f[r['kind']].append(people[r['target']]['name'])
    name=p['name']
    verb=[]
    parents=unique(f['Vater']+f['Mutter'])
    if parents:
        verb.append('Das genealogische Register führt '+name+' als Kind von '+' und '.join(parents)+'.')
    if f['Eheverbindung'] and len(verb)<2:
        verb.append('Das Register verbindet '+name+' und '+f['Eheverbindung'][0]+' durch eine Ehe.')
    if f['Kind'] and len(verb)<2:
        verb.append('Zu den Kindern von '+name+' gehört '+f['Kind'][0]+'.')
    if f['Geschwister'] and len(verb)<2:
        verb.append(name+' und '+f['Geschwister'][0]+' sind im Register als Geschwister verzeichnet.')
    if p.get('role'):
        verb.insert(0,'Das Personenregister führt '+name+' unter der Rolle „'+p['role']+'“.')
    ref=p['refs'][0]
    context=passage_context(p)
    if context and len(verb)<2:
        verb.append(context)
    if not verb:
        snippet=distinct_clause(p,ref)
        if snippet:
            verb.append('Luther 1912 nennt '+p['name']+' in '+ref+' mit den Worten „'+snippet+'“.')
        else:
            verb.append(p['name']+' wird in '+ref+' namentlich erwähnt.')
    return ' '.join(verb[:3])

for p in people.values():
    if not p.get('refs'):raise ValueError(('Beleg fehlt',p['name']))
    p['aliases']=unique([x for x in p.get('aliases',[]) if x!=p['name']])
    p['marker']=marker(p)
    if not p.get('description'):p['description']=register_description(p)
    is_design=not p['phases']
    if is_design:
        ref=p['refs'][0]
        clothing,pose,reason=role_scene(p,any(r['category']=='Familie' for r in p['family']))
        p['phases']=[dict(label='Registerporträt · Alter offen',ref=ref,text='Für diese Zeichenfassung ist kein Lebensalter festgelegt.',look=clothing,presence=pose,reason=reason)]
        if p.get('era'):
            p['phases'][0]['reason']+=' Der zeitliche Rahmen des Registereintrags ist „'+p['era']+'“.'
        relation=next((r for r in p['family'] if r['category']=='Familie' and r.get('target') in people and not r.get('uncertain')),None)
        if relation:
            name=people[relation['target']]['name']
            p['phases'][0]['reason']+=' Bei einer Darstellung der Familienlinie dient '+name+' als Bezugsperson.'
    p['registerDesign']=is_design
    p['refs']=unique([*p['refs'],*[ref.strip() for r in p['family'] for ref in r.get('ref','').split(';')]])
    p['refExcerpt']=''
    for ref in ([p['phases'][0]['ref'].split(';')[0]]+p['refs']):
        t=verse(ref)
        if t:
            p['refExcerpt']={'ref':re.sub(r'[–-].*$','',ref),'text':t};break
    p['artwork']=unique(p.get('artwork') or [])
    if set(p['artwork'])-set(range(1,1000)):raise ValueError(p['artwork'])
    # Keine englischen Quellenzeilen als Biografien ausgeben.
    for field in ('sourceRefs','relations','links','originalName','sourceName','nameSource','concordanceRefs','rawRefs','referenceNotes'):
        p.pop(field,None)

motifs=read(PROJECT/'Themes/Classic/motive/Produktionsprompts.json')
wanted={i for p in people.values() for i in p['artwork']}
artwork={str(m['id']):dict(title=m['title'],path='../../Themes/Classic/motive/app/motif-%03d.webp'%m['id'],reference=m.get('reference','')) for m in motifs if m['id'] in wanted}
art_notes = read(HERE / 'Bildtexte-Bildbezuege.json')
for motif, description in art_notes.items():
    artwork[motif]['description'] = description
assert len(artwork)==len(wanted)
for a in artwork.values():assert (HERE/a['path']).is_file()
for p in people.values():
    for r in p['family']:
        if r.get('target') not in people or r['target']==p['id']:raise ValueError((p['id'],r))
    if not p['phases'] or not p['description']:raise ValueError(p['id'])
    assert all(ph.get(k) for ph in p['phases'] for k in ('label','ref','text','look','presence','reason'))
    if p.get('roleRef'):p['refs']=unique([*p['refs'],p['roleRef']])
with (HERE / 'Bildplanung.tsv').open(encoding='utf-8', newline='') as source:
    for row in csv.DictReader(source, delimiter='\t'):
        person = people[row['id']]
        if person.get('designReason') or not row['grund'].strip():
            raise ValueError(f"Fehlender oder doppelter Grund in der Bildplanung für {row['id']}")
        person['designReason'] = row['grund'].strip()

portrait_dir = Path('Referenzportraets')
portrait_files = read(HERE / portrait_dir / 'Verzeichnis.json')
portrait_previews = {}
for person_id, portrait in portrait_files.items():
    original = portrait_dir / portrait['file']
    if not (HERE / original).is_file():
        raise FileNotFoundError(original)
    preview_file = HERE / portrait_dir / 'Vorschaubilder' / original.with_suffix('.jpg').name
    thumbnail = base64.b64encode(preview_file.read_bytes()).decode('ascii')
    portrait_previews[person_id] = 'data:image/jpeg;base64,' + thumbnail
    people[person_id]['portrait'] = {
        'status': 'Porträtentwurf',
        'phase': portrait['phase'],
        'ref': portrait['ref'],
        'path': original.as_posix()
    }

    if portrait.get('comparison'):
        comparison = portrait_dir / portrait['comparison']
        if not (HERE / comparison).is_file():
            raise FileNotFoundError(comparison)
        people[person_id]['portrait']['comparison'] = comparison.as_posix()

exportfields='id name aliases type description marker origin role roleRef roleSource identityNote designNote additionalNotes parallelRefs basisEdition phases family incoming refs refExcerpt artwork designReason portrait registerDesign'.split()
entries=[{k:p[k] for k in exportfields if k in p} for p in people.values()]
entries.sort(key=lambda p: (key(p['name']), p['id']))
attach_evidence_links(entries, PROJECT / "src/data", verse, refkey)
portraits = portrait_records(HERE, entries)
build_app_data(HERE, portraits)
build_reader_dossiers(HERE, entries, artwork, verse, refkey, retired, identity_records)
build_html(HERE, portraits)
# Jede Figur zählt je Buch einmal, auch wenn sie in mehreren Fassungen vorkommt.
editions = read(PROJECT / 'src/data/editions/index.json')
book_titles = {bid: labels[0] for bid,labels in names.items()}
for edition in editions.values():
    for book in edition:
        book_titles.setdefault(book['id'],book['name'])
by_book = defaultdict(set)
for person in entries:
    for ref in person['refs']:
        for part in ref.split(';'):
            match = re.match(r'^(.+?)\s+\d+,\d+', part.strip())
            if not match:
                raise ValueError(('Unlesbare Buchangabe',person['id'],part))
            title = match[1]
            by_book['Psalmen' if title=='Psalm' else title].add(person['id'])
if set(book_titles.values())!=set(by_book):
    raise ValueError(('Buchabgrenzung prüfen',set(book_titles.values())^set(by_book)))
coverage = ['# Buchbelege der Charakterbibliothek','',
    'Gezählt werden Dossiers mit mindestens einer Belegstelle im jeweiligen Buch. Eine Figur kann in mehreren Zeilen erscheinen. Ergänzte Fassungen von Ester und Daniel folgen den Buchkennungen der App. Psalm 151 und das erweiterte griechische Hiob-Ende stehen bei Psalmen und Hiob.','',
    '| Buch oder Textfassung | Dossiers mit Beleg |','| --- | ---: |']
coverage.extend(f'| {title} | {len(by_book[title])} |' for title in book_titles.values())
coverage.extend(['','[Zur Charakterbibliothek](Charakterbibliothek.html) · [Bücher je Ausgabe](../Buecherverzeichnis.md)',''])
(HERE/'Buchbelege.md').write_text('\n'.join(coverage))
overview=dict(eintraege=len(entries),zeichenfassungen=sum(len(p['phases']) for p in entries),mehrphasig=sum(len(p['phases'])>1 for p in entries),personenregister=len(register),registerportraets=sum(p['registerDesign'] for p in entries))
overview['text']=('{eintraege} Einträge und {zeichenfassungen} Zeichenfassungen. {mehrphasig} Einträge unterscheiden mehrere Lebensphasen oder Szenen. Ausgangspunkt sind {personenregister} Einzelidentitäten im Kernregister sowie Figuren der weiteren App-Ausgaben, namenlose Rollen und Bildgestalten.').format(**{k:format(v,',').replace(',','.') for k,v in overview.items()})
data=dict(titel='Charakterbibliothek der Bibel-App',umfang=overview,quellen={'Personenregister':'STEPBible / Tyndale House Cambridge (CC BY 4.0), redaktionell bearbeitet. Revision be4191f0082aeedddb0eff0c02c966292b2bd641.','Lizenz der Registerdaten':'https://creativecommons.org/licenses/by/4.0/','Registerquelle':'https://github.com/STEPBible/STEPBible-Data/tree/be4191f0082aeedddb0eff0c02c966292b2bd641/Proper%20Nouns','Bibeltexte':'Gebündelte Lutherbibel 1912, Menge, Vulgata Clementina und Septuaginta nach Brenton.','Auslegung':'Darstellungsentscheidungen und Unsicherheiten siehe Einzelprofile und README.md.'},figuren=entries,motive=artwork,redirects=retired)
encoded=json.dumps(data,ensure_ascii=False,separators=(',',':'))
(HERE/'Charakterbibliothek.json').write_text(encoded+'\n')
template=(HERE/'Ansicht.html.in').read_text()
html = template.replace('__BIBLIOTHEK__', encoded.replace('<', '\\u003c'))
html = html.replace('__PORTRAETVORSCHAUEN__', json.dumps(portrait_previews, separators=(',', ':')))
(HERE/'Charakterbibliothek.html').write_text(html)
if __name__=='__main__':print(json.dumps(overview,ensure_ascii=False))
