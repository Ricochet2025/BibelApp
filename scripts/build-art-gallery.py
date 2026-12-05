"""Erstellt die lokale Bildübersicht und den Herkunftsnachweis der Classic-Serie."""

import hashlib
import json
from html import escape
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1] / "Themes" / "Classic" / "motive"


def describe_image(path):
    with Image.open(path) as image:
        width, height = image.size
        image.verify()
    return {
        "file": path.relative_to(ROOT).as_posix(),
        "width": width,
        "height": height,
        "bytes": path.stat().st_size,
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
    }


def build():
    prompts = json.loads((ROOT / "Produktionsprompts.json").read_text())
    passages = json.loads((ROOT / "stellen.json").read_text())
    if len(prompts) != len(passages):
        raise ValueError("Für jeden Stellenauftrag wird genau ein Produktionsprompt benötigt.")

    provenance = []
    cards = []
    for commission, passage in zip(prompts, passages):
        identifier = f"motif-{commission['id']:03d}"
        if identifier != passage["id"] or commission["title"] != passage["title"]:
            raise ValueError(f"{identifier} passt nicht zum Stellenkatalog.")
        files = {
            "original": describe_image(ROOT / "originale" / (identifier + ".png")),
            "app": describe_image(ROOT / "app" / (identifier + ".webp")),
            "thumbnail": describe_image(ROOT / "kacheln" / (identifier + ".webp")),
        }
        record = {"id": identifier, "revision": commission.get("revision", 1),
                  "generator_filename": commission.get("generator_filename"), **files}
        earlier = sorted((ROOT / "archiv").glob(identifier + "-r*.png"))
        if earlier:
            record["previous_originals"] = [
                {**describe_image(old), "prompt_file": old.with_suffix(".json").relative_to(ROOT).as_posix()}
                for old in earlier
            ]
        provenance.append(record)
        ref = escape(commission["reference"])
        title = escape(commission["title"])
        cards.append(f'''<article>
  <a class="picture" href="{files['app']['file']}" aria-label="{title}, App-Bild öffnen"><img loading="lazy"
    width="384" height="384" src="{files['thumbnail']['file']}" alt=""></a>
  <p>{ref}</p><h2>{title}</h2>
  <div class="files"><a href="{files['original']['file']}">Original · PNG</a><a href="{files['app']['file']}">App · WebP</a></div>
</article>''')

    (ROOT / "Herkunft.json").write_text(json.dumps({
        "generator": "OpenAI ImageGen (integrierte Bildgenerierung)",
        "prompt_file": "Produktionsprompts.json",
        "passage_file": "stellen.json",
        "thumbnail_focus_file": "Kachelfokus.json",
        "images": provenance,
    }, ensure_ascii=False, indent=2) + "\n")
    (ROOT / "Bildverzeichnis.html").write_text(GALLERY.replace("__COUNT__", str(len(cards))).replace("__ARTWORK__", "\n".join(cards)))


GALLERY = '''<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Classic · Bildverzeichnis</title>
<style>
*{box-sizing:border-box}body{max-width:96rem;margin:auto;padding:clamp(1.1rem,4vw,4rem);background:#faf7ed;color:#242f26;font:1rem/1.5 system-ui,sans-serif}
h1,h2{font-family:Georgia,serif}h1{font-size:clamp(2rem,4vw,3.8rem);line-height:1.04;margin:.25rem 0 1.15rem}
header{border-bottom:1px solid #bdc3b4;padding-bottom:1.3rem}header div{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}
label{font-weight:600}input{font:inherit;padding:.45rem .7rem;max-width:100%;border:1px solid #8a9387;border-radius:.3rem;background:#fffefa;color:inherit}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(12.8rem,100%),1fr));gap:2rem 1.15rem;margin:1.8rem 0}
article{min-width:0}article[hidden]{display:none}img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:.2rem}
article p{font-size:.84rem;margin:.7rem 0 .1rem;color:#49584b}h2{font-size:1.22rem;line-height:1.18;margin:0 0 .5rem}
.files{display:flex;gap:.8rem;flex-wrap:wrap;font-size:.86rem}a{color:#315340;text-underline-offset:.18em}footer{border-top:1px solid #bdc3b4;padding-top:1rem}
</style></head><body>
<header><h1>Classic · Bildverzeichnis</h1><div><label for="filter">Buch, Stelle oder Motiv</label>
<input type="search" id="filter" placeholder="z. B. Rut"><output id="count" aria-live="polite">__COUNT__ Motive</output></div></header>
<main>__ARTWORK__</main>
<footer><a href="../Motivplan.md">Motivplan</a> · <a href="Produktionsprompts.json">Produktionsprompts</a> · <a href="Herkunft.json">Dateinachweise</a></footer>
<script>
const field=document.getElementById('filter'),count=document.getElementById('count'),cards=Array.from(document.querySelectorAll('article'));
const normalize=s=>s.toLocaleLowerCase('de').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').trim();
const texts=cards.map(card=>normalize(card.querySelector('p').textContent+' '+card.querySelector('h2').textContent));
field.addEventListener('input',()=>{const terms=normalize(field.value).split(/\\s+/);let visible=0;
cards.forEach((card,i)=>{card.hidden=!terms.every(term=>texts[i].includes(term));if(!card.hidden) visible++;});
count.textContent=visible===1?'1 Motiv':visible+' Motive';});
</script></body></html>
'''


if __name__ == "__main__":
    build()
