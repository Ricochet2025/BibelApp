import json
from pathlib import Path

work = Path('.app-preview')
page = (work / 'design.html').read_text()
interactions = (work / 'interaction.js').read_text()
interactions = interactions.replace('  /*__VOICE_CONTROLLER__*/', (work / 'voice.js').read_text().rstrip())
corpus = json.loads((work / 'corpus.json').read_text())

chat_start = page.index('        <form class="composer" id="chat-form">')
chat_end = page.index('        <p id="chat-feedback"', chat_start)
composer = page[chat_start:chat_end]
page = page[:chat_start] + page[chat_end:]
section_end = page.index('      </section>', chat_start)
page = page[:section_end] + '        </div>\n' + composer + page[section_end:]
page = page.replace('data-sample="day"', 'data-sample="day" data-sample-text="Ich habe heute meine Prüfung bestanden und möchte für diesen besonderen Moment gern Danke sagen."')
page = page.replace('      <section class="panel" data-screen="chat"', '      <section class="panel chat-panel" data-screen="chat"')
page = page.replace('        <h2 id="chat-title">', '        <div id="chat-history">\n        <h2 id="chat-title">')
page = page.replace('<div class="reference">Psalm 23,4', '<div class="reference">Psalm 23,4', 1)
page = page.replace('        <p class="screen-note">Die Spracheingabe', '        <p class="screen-note">Die Spracheingabe', 1)
page = page.replace('    <p id="audio-status" role="status"></p>', '''    <aside class="audio-player" id="audio-player" aria-label="Wiedergabe" hidden>
      <span id="audio-player-label">Wird vorgelesen</span>
      <button type="button" id="audio-pause">Pause</button>
      <button type="button" id="audio-stop">Stopp</button>
    </aside>
    <p id="audio-status" role="status"></p>''')
page = page.replace('  @media (max-width: 730px)', '''  .chat-panel { display: flex; flex-direction: column; height: 100%; padding-bottom: 10px; }
  #chat-history { min-height: 0; flex: 1 1 auto; overflow: auto; scrollbar-width: thin; overscroll-behavior: contain; }
  #chat-form { flex: 0 0 auto; margin-top: 9px; }
  #sample-answer { margin-bottom: 3px; }
  #return-chat { position: sticky; z-index: 2; top: 0; background: var(--paper); box-shadow: 0 0 7px 3px var(--paper); }
  .verses li[data-linked-verse] { background: var(--gold); }
  .bookmark-jump { text-align: left; max-width: 100%; overflow-wrap: anywhere; }
  .audio-player { position: absolute; z-index: 4; bottom: 68px; left: 12px; right: 12px; display: flex; align-items: center; gap: 7px; flex-wrap: wrap; background: var(--green); color: var(--paper); border-radius: 10px; padding: 7px 10px; box-shadow: 0 3px 12px #263d3b44; }
  .audio-player span { flex: 1; font-size: .82rem; }
  .audio-player button { min-height: 37px; color: inherit; background: transparent; border: 1px solid #b0c5b7; padding: 5px 9px; border-radius: 7px; }
  @media (max-width: 730px)''')

interactions = interactions.replace("  const viewport = get('viewport');", "  const viewport = get('viewport');\n  const chatHistory = get('chat-history');")
interactions = interactions.replace("chatScroll = viewport?.scrollTop ?? 0", "chatScroll = chatHistory?.scrollTop ?? 0")
interactions = interactions.replace("if (viewport) viewport.scrollTop = chatScroll;", "if (chatHistory) chatHistory.scrollTop = chatScroll;")
interactions = interactions.replace("      const result = sampleAnswer && !sampleAnswer.hidden ? sampleAnswer : chatFeedback;\n      result?.scrollIntoView({ block: 'nearest' });", "      if (chatHistory) chatHistory.scrollTop = chatHistory.scrollHeight;")
interactions = interactions.replace("  const synthesis = window.speechSynthesis;", """  const synthesis = window.speechSynthesis;
  const audioPlayer = get('audio-player');
  const audioPause = get('audio-pause');
  const audioPlayerLabel = get('audio-player-label');""")
interactions = interactions.replace("    synthesis?.cancel();", """    synthesis?.cancel();
    if (audioPlayer) audioPlayer.hidden = true;
    if (audioPause) audioPause.textContent = 'Pause';
    if (audioPlayerLabel) audioPlayerLabel.textContent = 'Wird vorgelesen';""", 1)
interactions = interactions.replace("    if (audioStatus) audioStatus.textContent = 'Wird vorgelesen …';", """    if (audioPlayer) audioPlayer.hidden = false;""", 1)
interactions = interactions.replace("  function normalize(text) {", """  audioPause?.addEventListener('click', () => {
    if (!audioButton || !synthesis) return;
    if (synthesis.paused) {
      synthesis.resume();
      audioPause.textContent = 'Pause';
      if (audioPlayerLabel) audioPlayerLabel.textContent = 'Wird vorgelesen';
    } else {
      synthesis.pause();
      audioPause.textContent = 'Fortsetzen';
      if (audioPlayerLabel) audioPlayerLabel.textContent = 'Wiedergabe pausiert';
    }
  });
  get('audio-stop')?.addEventListener('click', () => {
    const trigger = audioButton;
    stopAudio();
    trigger?.focus();
  });

  function normalize(text) {""", 1)
interactions = interactions.replace(" 'Ein möglicher nächster Schritt: Nimm dir Zeit für ein Gebet", " 'Nimm dir Zeit für ein Gebet", 1)
interactions = interactions.replace("      item.remove();", "      item.remove();", 1)

render_passages = """const bible = %s;
for (const element of document.querySelectorAll('[data-bible-text]')) {
  element.textContent = bible[element.dataset.bibleText];
}
document.querySelector('[data-speak="answer-question"]').dataset.speechText =
  document.querySelector('#answer-question > p').textContent + ' Psalm dreiundzwanzig, Vers vier. ' + bible['PSA 23:4'];
document.querySelector('[data-speak="answer-day"]').dataset.speechText =
  document.querySelector('#answer-day > p').textContent + ' Psalm hundertsechsundzwanzig, Vers drei. ' + bible['PSA 126:3'];
document.querySelector('[data-speak="psalm-23"]').dataset.speechText =
  'Psalm dreiundzwanzig. ' + Object.entries(bible)
    .filter(([reference]) => reference.startsWith('PSA 23:'))
    .map(([, verse]) => verse).join(' ');
""" % json.dumps(corpus, ensure_ascii=False)

output = page.replace('/*__CORPUS__*/', render_passages).replace('/*__INTERACTIONS__*/', interactions)
assert '/*__INTERACTIONS__*/' not in output
Path('Bibel-App/Bibel-App-Entwurf.html').write_text(output, encoding='utf-8')
