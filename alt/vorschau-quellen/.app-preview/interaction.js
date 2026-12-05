(() => {
  const get = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const screens = all('[data-screen]');
  const navigation = all('[data-nav]');
  const viewport = get('viewport');
  const message = get('message');
  const voiceDialog = get('voice-dialog');
  const sampleAnswer = get('sample-answer');
  const lastMessage = get('last-message');
  const chatFeedback = get('chat-feedback');
  const audioStatus = get('audio-status');
  const returnToChat = get('return-chat');
  const confession = get('confess-form');
  const confessionStatus = get('confess-status');
  const synthesis = window.speechSynthesis;

  const chatModes = {
    question: {
      title: 'Bibel fragen',
      intro: 'Frage nach einem Vers, einem Thema oder einer Formulierung.',
      example: 'Ich mache mir viele Sorgen. Welcher Bibelvers kann mir in einer schweren Zeit Mut machen?'
    },
    day: {
      title: 'Vom Tag erzählen',
      intro: 'Erzähl, was dich heute beschäftigt oder gefreut hat.',
      example: 'Heute ist etwas Schönes passiert, für das ich dankbar bin.'
    }
  };

  for (const button of all('[data-sample][data-sample-text]')) {
    if (chatModes[button.dataset.sample]) {
      chatModes[button.dataset.sample].example = button.dataset.sampleText;
    }
  }

  const labels = {
    start: 'Start',
    bible: 'Bibel',
    chat: 'Gespräch',
    confess: 'Beichte',
    settings: 'Einstellungen'
  };

  let screen = 'start';
  let mode = 'question';
  let audioButton = null;
  let chatScroll = 0;
  let chatReference = null;

  function stopAudio() {
    if (audioButton) {
      audioButton.setAttribute('aria-pressed', 'false');
      audioButton.removeAttribute('data-playing');
      audioButton = null;
    }
    synthesis?.cancel();
    if (audioStatus) audioStatus.textContent = '';
  }

  function showScreen(next, nextMode) {
    if (!Object.hasOwn(labels, next)) return;
    if (screen === 'chat' && next !== 'chat') chatScroll = viewport?.scrollTop ?? 0;
    if (screen === 'confess' && next !== 'confess') {
      confession?.reset();
      if (confessionStatus) {
        confessionStatus.textContent = '';
        confessionStatus.hidden = true;
      }
    }

    stopAudio();
    screen = next;
    if (nextMode && chatModes[nextMode] && nextMode !== mode) {
      mode = nextMode;
      if (get('chat-title')) get('chat-title').textContent = chatModes[mode].title;
      if (get('chat-intro')) get('chat-intro').textContent = chatModes[mode].intro;
      if (message) message.value = '';
      if (sampleAnswer) sampleAnswer.hidden = true;
      if (lastMessage) lastMessage.hidden = true;
      if (chatFeedback) chatFeedback.textContent = '';
    }

    for (const section of screens) {
      section.hidden = section.dataset.screen !== next;
    }
    for (const button of navigation) {
      const current = (button.dataset.nav || button.dataset.go) === next;
      if (current) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    const screenLabel = get('screen-label');
    if (screenLabel) screenLabel.textContent = labels[next];
    if (viewport) viewport.scrollTop = 0;
  }

  function speak(button) {
    if (screen === 'confess') return;
    const shouldStop = button === audioButton;
    stopAudio();
    if (shouldStop) return;

    const voice = synthesis?.getVoices().find((candidate) =>
      candidate.localService && /^de(?:-|$)/i.test(candidate.lang)
    );
    const source = get(button.dataset.speak.replace(/^#/, ''));
    const content = (button.dataset.speechText || source?.textContent || '').trim();
    if (!voice || !window.SpeechSynthesisUtterance) {
      if (audioStatus) audioStatus.textContent = 'Auf diesem Gerät ist keine lokale deutsche Vorlesestimme verfügbar.';
      return;
    }
    if (!content) return;

    const utterance = new SpeechSynthesisUtterance(content);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.93;
    audioButton = button;
    button.setAttribute('aria-pressed', 'true');
    button.setAttribute('data-playing', '');
    if (audioStatus) audioStatus.textContent = 'Wird vorgelesen …';
    utterance.onend = () => {
      if (audioButton === button) stopAudio();
    };
    utterance.onerror = () => {
      if (audioButton !== button) return;
      stopAudio();
      if (audioStatus) audioStatus.textContent = 'Der Text konnte nicht vorgelesen werden.';
    };
    synthesis.speak(utterance);
  }

  function normalize(text) {
    return text.trim().replace(/\s+/g, ' ').toLocaleLowerCase('de');
  }

  function submitChat(value, { allowAutoplay = true } = {}) {
    const content = value.trim();
    if (!content) return;
    const answerMode = Object.keys(chatModes).find((key) =>
      normalize(chatModes[key].example) === normalize(content)
    );
    stopAudio();

    if (lastMessage) {
      const body = lastMessage.querySelector('[data-message-text]') || lastMessage;
      body.textContent = content;
      lastMessage.hidden = false;
    }
    if (message) message.value = '';
    if (sampleAnswer) {
      const answers = all('[data-answer-mode]');
      const answer = answers.find((item) => item.dataset.answerMode === answerMode);
      for (const item of answers) item.hidden = item !== answer;
      sampleAnswer.hidden = !answerMode || (answers.length > 0 && !answer);
      if (!sampleAnswer.hidden && allowAutoplay && get('autoplay')?.checked) {
        const play = (answer || sampleAnswer).querySelector('[data-speak]');
        if (play) speak(play);
      }
    }
    if (chatFeedback) {
      chatFeedback.textContent = sampleAnswer && !sampleAnswer.hidden
        ? ''
        : 'Freie Fragen werden in der Vorschau nicht an eine KI gesendet. Mit der Beispielfrage kannst du den Ablauf ansehen.';
      chatFeedback.hidden = !chatFeedback.textContent;
    }
    requestAnimationFrame(() => {
      const result = sampleAnswer && !sampleAnswer.hidden ? sampleAnswer : chatFeedback;
      result?.scrollIntoView({ block: 'nearest' });
    });
  }

  function jumpToVerse(id) {
    const verse = get(id);
    if (!verse) return;
    for (const marked of all('[data-linked-verse]')) marked.removeAttribute('data-linked-verse');
    verse.setAttribute('data-linked-verse', '');
    verse.scrollIntoView({ block: 'center' });
    if (!verse.hasAttribute('tabindex')) verse.tabIndex = -1;
    verse.focus({ preventScroll: true });
  }

  document.addEventListener('click', (event) => {
    const sample = event.target.closest('[data-sample]');
    if (sample && chatModes[sample.dataset.sample]) {
      const next = sample.dataset.sample;
      showScreen('chat', next);
      submitChat(chatModes[next].example);
      return;
    }

    const reference = event.target.closest('[data-verse-link]');
    if (reference) {
      event.preventDefault();
      chatReference = reference;
      showScreen('bible');
      if (returnToChat) returnToChat.hidden = false;
      jumpToVerse(reference.dataset.verseLink === '26' ? 'verse-26' : 'verse-4');
      return;
    }

    if (event.target.closest('#return-chat')) {
      if (returnToChat) returnToChat.hidden = true;
      showScreen('chat');
      if (viewport) viewport.scrollTop = chatScroll;
      chatReference?.focus({ preventScroll: true });
      chatReference = null;
      return;
    }

    const play = event.target.closest('[data-speak]');
    if (play) {
      speak(play);
      return;
    }

    const go = event.target.closest('[data-go]');
    if (go) {
      event.preventDefault();
      if (returnToChat) returnToChat.hidden = true;
      showScreen(go.dataset.go, go.dataset.mode);
      if (go.hasAttribute('data-start-voice')) openVoice();
    }
  });

  get('chat-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    submitChat(message?.value || '');
  });

  /*__VOICE_CONTROLLER__*/

  confession?.addEventListener('submit', (event) => {
    event.preventDefault();
    confession.reset();
    if (confessionStatus) {
      confessionStatus.textContent = 'Ein möglicher nächster Schritt: Nimm dir Zeit für ein Gebet und überlege, bei wem du um Entschuldigung bitten möchtest.';
      confessionStatus.hidden = false;
    }
  });

  function addBookmark(event) {
    event.preventDefault();
    const field = get('bookmark-label');
    const list = get('bookmark-list');
    const label = field?.value.trim();
    if (!field || !list || !label) return;

    const item = document.createElement('li');
    const title = document.createElement('button');
    title.type = 'button';
    title.className = 'bookmark-jump';
    title.textContent = label + ' · Psalm 23,4';
    title.addEventListener('click', () => jumpToVerse('verse-4'));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Entfernen';
    remove.setAttribute('aria-label', 'Lesezeichen „' + label + '“ entfernen');
    remove.addEventListener('click', () => {
      item.remove();
      field.focus();
    });
    item.append(title, remove);
    list.append(item);
    list.hidden = false;
    field.value = '';
  }

  get('bookmark-form')?.addEventListener('submit', addBookmark);
})();
