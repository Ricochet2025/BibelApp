  const voiceStatus = get('voice-status');
  const voiceUserCaption = get('voice-caption-user');
  const voiceAppCaption = get('voice-caption-app');
  const voiceMute = get('voice-mute');
  const voiceInterrupt = get('voice-interrupt');
  const voiceNext = get('voice-next');
  const voiceSource = get('voice-source');
  const voiceSources = { question: 'Psalm 23,4', day: 'Psalm 126,3' };
  const voiceLabels = {
    listening: 'Ich höre zu',
    thinking: 'Antwort wird vorbereitet',
    speaking: 'Die App spricht',
    muted: 'Mikrofon stumm'
  };

  let voiceTimer;
  let voiceUtterance = null;
  let voiceTurn = 'question';
  let voiceReply = null;

  function setVoiceState(state, active = true) {
    voiceDialog.dataset.state = state;
    voiceDialog.dataset.active = String(active);
    voiceStatus.textContent = voiceLabels[state];
    voiceMute.setAttribute('aria-pressed', String(state === 'muted'));
    voiceMute.querySelector('span').textContent = state === 'muted' ? 'Mikro an' : 'Stumm';
    voiceInterrupt.hidden = state !== 'speaking';
    voiceNext.hidden = state !== 'listening' || active;
  }

  function cancelVoiceTurn() {
    clearTimeout(voiceTimer);
    if (voiceUtterance) {
      voiceUtterance.onend = null;
      voiceUtterance.onerror = null;
      voiceUtterance = null;
      synthesis?.cancel();
    }
  }

  function nextTurn() {
    voiceTurn = voiceTurn === 'question' ? 'day' : 'question';
  }

  function scrollCaption(caption, words, end) {
    const start = Math.max(0, end - 13);
    caption.textContent = (start > 0 ? '… ' : '') + words.slice(start, end).join(' ');
  }

  function playCaption(caption, text, interval, finished) {
    const words = text.trim().split(/\s+/);
    let end = 0;
    caption.textContent = '…';

    function advance() {
      end = Math.min(end + 2, words.length);
      scrollCaption(caption, words, end);
      voiceTimer = setTimeout(end < words.length ? advance : finished, interval);
    }

    voiceTimer = setTimeout(advance, 320);
  }

  function speakPreview(text, audioFinished) {
    const voice = synthesis?.getVoices().find((item) =>
      item.localService && /^de(?:-|$)/i.test(item.lang)
    );
    if (!voice || !window.SpeechSynthesisUtterance) return false;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.94;
    utterance.onend = utterance.onerror = () => {
      if (voiceUtterance !== utterance) return;
      voiceUtterance = null;
      audioFinished();
    };
    voiceUtterance = utterance;
    synthesis.speak(utterance);
    return true;
  }

  function completeVoiceReply() {
    setVoiceState('listening', false);
    nextTurn();
  }

  function playVoiceReply() {
    if (!voiceDialog.open) return;
    const text = get('answer-' + voiceTurn).querySelector('p').textContent;
    voiceReply = voiceTurn;
    voiceSource.hidden = false;
    voiceSource.textContent = voiceSources[voiceReply] + ' im Buch lesen';
    setVoiceState('speaking');

    let captionsDone = false;
    let audioDone = false;
    const finishWhenReady = () => {
      if (captionsDone && audioDone) {
        clearTimeout(voiceTimer);
        completeVoiceReply();
      }
    };
    audioDone = !speakPreview(text, () => {
      audioDone = true;
      finishWhenReady();
    });

    playCaption(voiceAppCaption, text, 475, () => {
      captionsDone = true;
      if (audioDone) {
        finishWhenReady();
        return;
      }
      voiceTimer = setTimeout(() => {
        cancelVoiceTurn();
        completeVoiceReply();
      }, 5500);
    });
  }

  function startVoiceTurn() {
    cancelVoiceTurn();
    setVoiceState('listening');
    voiceAppCaption.textContent = '…';
    playCaption(voiceUserCaption, chatModes[voiceTurn].example, 510, () => {
      setVoiceState('thinking');
      voiceTimer = setTimeout(playVoiceReply, 970);
    });
  }

  function openVoice() {
    if (voiceDialog.open) return;
    stopAudio();
    voiceTurn = mode;
    voiceReply = null;
    voiceSource.hidden = true;
    voiceDialog.showModal();
    startVoiceTurn();
  }

  function closeVoice() {
    cancelVoiceTurn();
    voiceDialog.close();
    if (voiceReply) {
      submitChat(chatModes[voiceReply].example, { allowAutoplay: false });
    }
    get('record')?.focus({ preventScroll: true });
  }

  get('record').addEventListener('click', openVoice);
  get('voice-cancel').addEventListener('click', closeVoice);
  voiceDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeVoice();
  });
  voiceInterrupt.addEventListener('click', () => {
    nextTurn();
    startVoiceTurn();
    voiceMute.focus();
  });
  voiceNext.addEventListener('click', () => {
    startVoiceTurn();
    voiceMute.focus();
  });
  voiceMute.addEventListener('click', () => {
    const state = voiceDialog.dataset.state;
    if (state === 'muted') {
      startVoiceTurn();
      return;
    }
    cancelVoiceTurn();
    if (state === 'speaking') nextTurn();
    setVoiceState('muted');
  });
  voiceSource.addEventListener('click', () => {
    const answer = all('[data-answer-mode]').find((item) => item.dataset.answerMode === voiceReply);
    closeVoice();
    answer?.querySelector('[data-verse-link]')?.click();
  });
