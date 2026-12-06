"""Statische Figurenporträts und ihr lokales Suchverzeichnis."""

from html import escape
from pathlib import Path
from unicodedata import normalize
from urllib.parse import quote


def asset_url(path):
    """Die Bildpfade in den Datensätzen sind relativ zur Charakterbibliothek."""
    return "../" + quote(path, safe="/")


def page(body, title, *, search=False):
    script = SEARCH_SCRIPT if search else ""
    html = f"""<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>{escape(title)} · Charakterbibliothek</title>
  <link rel="stylesheet" href="../Portraetseiten.css">
</head>
<body>
  <a class="skip" href="#inhalt">Zum Inhalt</a>
  {body}
  {script}
</body>
</html>
"""
    return "\n".join(line.rstrip() for line in html.splitlines()) + "\n"


def nav(current=None):
    home = '<a href="../Charakterbibliothek.html">Charakterbibliothek</a>'
    directory = ('<a href="index.html">Figurenporträts</a>' if current
                 else '<span aria-current="page">Figurenporträts</span>')
    person = f'<li aria-current="page">{escape(current)}</li>' if current else ""
    return f"""<header><nav class="wrap" aria-label="Brotkrumennavigation">
    <ol><li>{home}</li><li>{directory}</li>{person}</ol>
  </nav></header>"""


def index_card(record):
    name = record["name"]
    scenes = record["scenes"]
    portrait = record["portrait"]
    aliases = record.get("aliases", [])
    keywords = [p[key] for p in record["phases"] for key in ("label", "ref")]
    keywords.extend(s[key] for s in scenes for key in ("title", "reference"))
    names = escape(" ".join([name, *aliases]), quote=True)
    slug = quote(record["id"], safe="") + ".html"
    count = "1 Szene" if len(scenes) == 1 else f"{len(scenes)} Szenen"
    return f"""<li data-names="{names}" data-keywords="{escape(' '.join(keywords), quote=True)}">
      <a class="person-card" href="{slug}">
        <img src="{asset_url(portrait['thumbnail'] or portrait['file'])}" alt="" loading="lazy">
        <span class="card-name">{escape(name)}</span>
        <span class="card-meta">{count}</span>
      </a>
    </li>"""


SEARCH_SCRIPT = """<script>
(() => {
  const search = document.getElementById('suche');
  const list = document.getElementById('treffer');
  const status = document.getElementById('anzahl');
  const empty = document.getElementById('leer');
  const normalize = value => value.toLocaleLowerCase('de')
    .normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/ß/g, 'ss')
    .replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
    .replace(/[^\\p{Letter}\\p{Number}]+/gu, ' ').trim();
  const cards = Array.from(list.children, (node, order) => ({
    node, order, names: normalize(node.dataset.names),
    all: normalize(node.dataset.names + ' ' + node.dataset.keywords)
  }));
  function filter() {
    const terms = normalize(search.value).split(/\\s+/).filter(Boolean);
    const ranked = cards.map(card => ({
      card,
      rank: terms.every(term => card.names.includes(term)) ? 0
        : terms.every(term => card.all.includes(term)) ? 1 : 2
    })).sort((a, b) => a.rank - b.rank || a.card.order - b.card.order);
    let visible = 0;
    for (const {card, rank} of ranked) {
      card.node.hidden = rank === 2;
      if (!card.node.hidden) visible++;
      list.appendChild(card.node);
    }
    status.textContent = visible === 1 ? '1 Porträt' : visible + ' Porträts';
    empty.hidden = visible !== 0;
  }
  search.addEventListener('input', filter);
  document.getElementById('suchfeld').hidden = false;
  filter();
})();
</script>"""


def index_page(records):
    ordered = sorted(records, key=lambda r: normalize("NFKD", r["name"]).casefold())
    cards = "\n".join(index_card(r) for r in ordered)
    body = f"""{nav()}
  <main class="wrap" id="inhalt">
    <h1>Figurenporträts</h1>
    <div class="directory-tools">
      <div id="suchfeld" hidden>
        <label for="suche">Figur, Szene oder Bibelstelle suchen</label>
        <input type="search" id="suche" placeholder="z. B. Rut oder Lukas 1">
      </div>
      <p class="meta" id="anzahl" role="status">{len(records)} Porträts</p>
    </div>
    <p id="leer" hidden>Zu dieser Suche gibt es kein Porträt.</p>
    <ul class="directory" id="treffer">{cards}</ul>
  </main>"""
    return page(body, "Figurenporträts", search=True)


def linked_text(text, spans):
    # Die App und JavaScript zählen UTF-16-Codeeinheiten.
    raw = text.encode("utf-16-le")
    parts = []
    cursor = 0
    for start, end, person_id in spans:
        parts.append(escape(raw[2 * cursor:2 * start].decode("utf-16-le")))
        label = escape(raw[2 * start:2 * end].decode("utf-16-le"))
        parts.append(f'<a href="../Charakterbibliothek.html#{quote(person_id, safe="")}">{label}</a>')
        cursor = end
    parts.append(escape(raw[2 * cursor:].decode("utf-16-le")))
    return "".join(parts)


def phase_item(phase):
    return f"""<li><h3>{escape(phase['label'])}</h3>
      <p>{linked_text(phase['text'], phase.get('textLinks', []))}</p><small>{escape(phase['ref'])}</small></li>"""


def scene_card(scene):
    title = escape(scene["title"])
    return f"""<figure class="scene">
      <a class="scene-art" href="{asset_url(scene['file'])}" aria-label="{title}, Bild öffnen">
        <img src="{asset_url(scene['file'])}" alt="{title}" loading="lazy">
      </a>
      <figcaption>
        <h3>{title}</h3><p class="meta">{escape(scene['reference'])}</p>
        <p>{escape(scene['description'])}</p>
      </figcaption>
    </figure>"""


def profile_page(record):
    name = escape(record["name"])
    pid = quote(record["id"], safe="")
    portrait = record["portrait"]
    variants = ", ".join(escape(value) for value in record.get("aliases", []))
    aliases = f'<p class="meta">Auch bekannt als {variants}</p>' if variants else ""
    note = record.get("designNote", "")
    design = f'<h2>Zur Gestaltung</h2><p>{escape(note)}</p>' if note else ""
    phases = "\n".join(phase_item(phase) for phase in record["phases"])
    scenes = "\n".join(scene_card(scene) for scene in record["scenes"])
    body = f"""{nav(record['name'])}
  <main class="wrap" id="inhalt">
    <div class="profile">
      <div class="profile-heading">
        <h1>{name}</h1>
        {aliases}
      </div>
      <figure class="portrait">
        <a href="{asset_url(portrait['file'])}" aria-label="Porträt von {name} öffnen">
          <img src="{asset_url(portrait['file'])}" alt="Porträt von {name}">
        </a>
        <figcaption>{escape(portrait['phase'])}<small>{escape(portrait['ref'])}</small></figcaption>
      </figure>
      <div class="intro">
        <p class="lead">{linked_text(record['description'], record['descriptionLinks'])}</p>
        {design}
        <div class="links"><a href="#szenen">Zu den Szenenbildern</a>
          <a href="../Charakterbibliothek.html#{pid}">Dossier in der Charakterbibliothek</a></div>
      </div>
    </div>
    <section aria-labelledby="phasen"><h2 id="phasen">Lebensphasen</h2>
      <ol class="phases">{phases}</ol>
    </section>
    <section aria-labelledby="szenen"><h2 id="szenen">Szenenbilder</h2>
      <div class="scenes">{scenes}</div>
    </section>
    <footer><a href="index.html">Alle Figurenporträts</a></footer>
  </main>"""
    return page(body, record["name"])


def build_html(here, records):
    """Eine direkt lesbare HTML-Datei pro Figur und den lokalen Index schreiben."""
    destination = Path(here) / "Portraetseiten"
    destination.mkdir(parents=True, exist_ok=True)
    for record in records:
        (destination / f"{record['id']}.html").write_text(profile_page(record), encoding="utf-8")
    (destination / "index.html").write_text(index_page(records), encoding="utf-8")
