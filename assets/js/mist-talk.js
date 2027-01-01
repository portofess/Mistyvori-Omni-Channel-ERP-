/* ==========================================================================
   Mistyvori Retail — Mist Talk (3D Animated Cute Voice Assistant)
   - Zero external CDN dependencies (browser-native SpeechRecognition + TTS)
   - Giant 3D glowing orange orb with blinking eyes, blush & animated mouth
   - States: idle | greeting | listening | thinking ("Emm...") | speaking
   - Full voice loop: Greet -> Listen -> Think -> Answer/Execute -> Confirm -> Loop
   - Records complete voice transcript & summary back into Tanya AI sidebar on close
   ========================================================================== */

window.MistTalk = (function () {
  const SESSION_BACKUP_KEY = 'mistyvori_misttalk_session_v1';

  let isOpen = false;
  let phase = 'idle'; // idle | speaking | listening | thinking
  let recognition = null;
  let audioStream = null;
  let audioCtx = null;
  let rafId = null;
  let thinkTimer = null;
  let thinkIdx = 0;
  let micMuted = false;
  let autoLoop = true;
  let sessionTurns = [];
  let sessionActions = [];
  let activePromptText = 'Halo! Ada yang bisa saya bantu?';
  let activeSubText = '';
  let lastActionCard = null;
  let lastClarify = null;

  const THINK_PHRASES = [
    'Emm, sebentar ya...',
    'Sedang berpikir...',
    'Memeriksa data Mistyvori...',
    'Menyiapkan jawaban...'
  ];

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  }

  function cleanForSpeech(rawText) {
    return String(rawText || '')
      .replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/[•✅⚠️🎙️→]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function saveSessionBackup() {
    try {
      sessionStorage.setItem(SESSION_BACKUP_KEY, JSON.stringify({
        turns: sessionTurns,
        actions: sessionActions
      }));
    } catch (e) { /* ignore */ }
  }

  function clearSessionBackup() {
    try { sessionStorage.removeItem(SESSION_BACKUP_KEY); } catch (e) { /* ignore */ }
  }

  function mount() {
    if (document.getElementById('mt-overlay')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div id="mt-overlay" class="mt-overlay" role="dialog" aria-modal="true" aria-label="Mist Talk Voice Assistant">
        <div class="mt-topbar">
          <div class="mt-brand">
            <span>Mist Talk</span>
            <span id="mt-state-pill" class="mt-state-pill">Siap</span>
          </div>
          <div class="flex-row" style="gap:8px">
            <span class="text-muted" style="font-size:11.5px" id="mt-turn-counter">0 percakapan</span>
          </div>
        </div>

        <div class="mt-stage">
          <div id="mt-orb-wrap" class="mt-orb-wrap" onclick="window.MistTalk.toggleMic()">
            <div id="mt-aura" class="mt-aura"></div>
            <div class="mt-ring"></div>
            <div class="mt-ring"></div>
            <div class="mt-orb-3d">
              <div class="mt-orb-gloss"></div>
              <div class="mt-face">
                <div class="mt-eyes-row">
                  <span class="mt-eye"></span>
                  <span class="mt-eye"></span>
                </div>
                <div class="mt-blush-row">
                  <span class="mt-blush"></span>
                  <span class="mt-blush"></span>
                </div>
                <div class="mt-mouth"></div>
              </div>
            </div>
            <div class="mt-floor-shadow"></div>
          </div>

          <div id="mt-caption" class="mt-caption">Halo! Ada yang bisa saya bantu?</div>
          <div id="mt-sub" class="mt-sub">Klik ikon mikrofon atau langsung berbicara dalam bahasa Indonesia</div>

          <div id="mt-extra" class="mt-action-preview"></div>

          <form class="mt-text-fallback" autocomplete="off" onsubmit="window.MistTalk.submitTyped(event)">
            <input id="mt-typed-input" type="text" autocomplete="off" class="form-control" placeholder="Atau ketik di sini jika tanpa mikrofon..." style="height:38px;border-radius:9999px;padding:0 16px;font-size:12.5px" />
            <button type="submit" class="btn btn-coral" style="height:38px;border-radius:9999px;padding:0 16px;font-size:12px">Kirim</button>
          </form>
        </div>

        <div style="text-align:center">
          <div class="mt-controls">
            <button type="button" id="mt-mic-btn" class="mt-ctrl-btn is-mic-active" onclick="window.MistTalk.toggleMic()" title="Mulai / Hentikan Mikrofon" aria-label="Mikrofon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                <line x1="12" y1="19" x2="12" y2="22"></line>
              </svg>
            </button>
            <button type="button" class="mt-ctrl-btn is-close" onclick="window.MistTalk.close()" title="Tutup & Simpan Ringkasan ke Chat" aria-label="Tutup Mist Talk">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <div class="mt-hint">Tekan × untuk kembali ke Tanya AI beserta rekaman &amp; ringkasan obrolan</div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen) close();
    });
  }

  function setPhase(nextPhase, caption, sub) {
    phase = nextPhase;
    const orb = document.getElementById('mt-orb-wrap');
    const pill = document.getElementById('mt-state-pill');
    const cap = document.getElementById('mt-caption');
    const subEl = document.getElementById('mt-sub');
    const micBtn = document.getElementById('mt-mic-btn');
    const countEl = document.getElementById('mt-turn-counter');

    if (typeof caption === 'string') activePromptText = caption;
    if (typeof sub === 'string') activeSubText = sub;

    if (orb) {
      orb.classList.remove('is-speaking', 'is-listening', 'is-thinking');
      if (nextPhase === 'speaking' || nextPhase === 'listening' || nextPhase === 'thinking') {
        orb.classList.add(`is-${nextPhase}`);
      }
    }
    if (pill) {
      pill.className = 'mt-state-pill';
      if (nextPhase === 'speaking') { pill.textContent = 'Sedang Bicara'; pill.classList.add('is-speaking'); }
      else if (nextPhase === 'listening') { pill.textContent = 'Mendengarkan...'; pill.classList.add('is-listening'); }
      else if (nextPhase === 'thinking') { pill.textContent = 'Sedang Berpikir'; pill.classList.add('is-thinking'); }
      else { pill.textContent = 'Siap'; }
    }
    if (cap) {
      if (nextPhase === 'thinking') {
        cap.innerHTML = `<span class="ai-shimmer-text">${esc(activePromptText)}</span>`;
      } else {
        cap.textContent = activePromptText;
      }
    }
    if (subEl) subEl.textContent = activeSubText;
    if (micBtn) {
      micBtn.classList.toggle('is-mic-listening', nextPhase === 'listening');
    }
    if (countEl) {
      const userCount = sessionTurns.filter(t => t.role === 'user').length;
      countEl.textContent = `${userCount} percakapan · ${sessionActions.length} aksi`;
    }
    renderExtra();
  }

  function renderExtra() {
    const extra = document.getElementById('mt-extra');
    if (!extra) return;
    if (lastActionCard) {
      extra.innerHTML = `
        <div class="ai-action-card" style="margin-top:0">
          <div class="ai-action-card-head">
            <span>✓ ${esc(lastActionCard.summary || 'Tersimpan Otomatis')}</span>
            <span class="badge badge-green" style="font-size:9.5px;padding:1px 7px">${esc(lastActionCard.recordId || 'OK')}</span>
          </div>
          ${(lastActionCard.details || []).slice(0, 4).map(([k, v]) => `<div class="ai-action-kv"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}
        </div>
      `;
      return;
    }
    if (Array.isArray(lastClarify) && lastClarify.length > 0) {
      extra.innerHTML = `<div class="ai-clarify-row" style="justify-content:center">${lastClarify.map(s => `<button type="button" class="ai-clarify-chip" onclick="window.MistTalk.handleUserUtterance('${esc(s).replace(/'/g, "\\'")}')">${esc(s)}</button>`).join('')}</div>`;
      return;
    }
    extra.innerHTML = '';
  }

  function startThinkingTicker() {
    stopThinkingTicker();
    thinkIdx = 0;
    setPhase('thinking', THINK_PHRASES[0], 'Menganalisis permintaan Anda...');
    thinkTimer = setInterval(() => {
      if (phase !== 'thinking') { stopThinkingTicker(); return; }
      thinkIdx = (thinkIdx + 1) % THINK_PHRASES.length;
      setPhase('thinking', THINK_PHRASES[thinkIdx], 'Menganalisis permintaan Anda...');
    }, 1400);
  }

  function stopThinkingTicker() {
    if (thinkTimer) { clearInterval(thinkTimer); thinkTimer = null; }
  }

  // --- Browser-native Indonesian TTS ---
  function pickIndonesianVoice() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return voices.find(v => /id[-_]ID/i.test(v.lang))
      || voices.find(v => /indones/i.test(v.name || ''))
      || null;
  }

  function speakText(text, onDone) {
    const clean = cleanForSpeech(text);
    if (!clean) { if (onDone) onDone(); return; }

    setPhase('speaking', clean, 'Ketuk orb atau mikrofon untuk menyela & berbicara');
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setTimeout(() => { if (isOpen && onDone) onDone(); }, Math.min(3500, Math.max(1200, clean.length * 38)));
      return;
    }

    try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'id-ID';
    utter.rate = 1.03;
    utter.pitch = 1.08;
    const v = pickIndonesianVoice();
    if (v) utter.voice = v;

    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (onDone) onDone();
    };

    utter.onend = finishOnce;
    utter.onerror = finishOnce;
    try {
      window.speechSynthesis.speak(utter);
      // Fallback timer in case browser stalls onend
      setTimeout(finishOnce, Math.min(18000, Math.max(2500, clean.length * 95)));
    } catch (e) {
      finishOnce();
    }
  }

  function stopSpeaking() {
    try { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }

  // --- Optional Live Microphone Aura Reactivity ---
  function stopAudioMeter() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (audioStream) {
      try { audioStream.getTracks().forEach(t => t.stop()); } catch (e) { /* ignore */ }
      audioStream = null;
    }
    if (audioCtx) {
      try { audioCtx.close(); } catch (e) { /* ignore */ }
      audioCtx = null;
    }
    const aura = document.getElementById('mt-aura');
    if (aura) aura.style.transform = 'scale(1)';
  }

  function startAudioMeter() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    if (audioStream) return;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      if (!isOpen || phase !== 'listening') { stream.getTracks().forEach(t => t.stop()); return; }
      audioStream = stream;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
      const src = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!isOpen || phase !== 'listening') return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        const scale = 1 + Math.min(0.45, avg / 180);
        const aura = document.getElementById('mt-aura');
        if (aura) aura.style.transform = `scale(${scale.toFixed(2)})`;
        rafId = requestAnimationFrame(tick);
      };
      tick();
    }).catch(() => { /* fallback CSS pulse only */ });
  }

  // --- Browser-native SpeechRecognition (id-ID) ---
  function stopListening() {
    if (recognition) {
      try { recognition.onresult = null; recognition.onend = null; recognition.onerror = null; recognition.abort(); } catch (e) { /* ignore */ }
      recognition = null;
    }
    stopAudioMeter();
  }

  function startListening() {
    if (!isOpen || micMuted) return;
    stopSpeaking();
    stopListening();

    const SpeechRec = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
    if (!SpeechRec) {
      setPhase('idle', 'Siap mendengarkan', 'Browser ini tidak mendukung mikrofon suara otomatis — silakan ketik di kolom bawah.');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'id-ID';
      rec.interimResults = true;
      rec.continuous = false;
      recognition = rec;
      let finalTranscript = '';

      setPhase('listening', 'Silakan bicara...', 'Saya sedang mendengarkan Anda');
      startAudioMeter();

      rec.onresult = ev => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const piece = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) finalTranscript += piece + ' ';
          else interim += piece;
        }
        const shown = (finalTranscript + interim).trim();
        if (shown) setPhase('listening', `"${shown}"`, 'Lanjutkan berbicara...');
      };

      rec.onerror = ev => {
        stopAudioMeter();
        if (ev && (ev.error === 'not-allowed' || ev.error === 'service-not-allowed')) {
          setPhase('idle', 'Izin mikrofon belum aktif', 'Izinkan mikrofon di browser, atau ketik permintaan Anda di kolom bawah.');
          return;
        }
        if (isOpen && phase === 'listening') {
          setPhase('idle', 'Belum terdengar suara', 'Klik ikon mikrofon untuk bicara lagi, atau ketik di bawah.');
        }
      };

      rec.onend = () => {
        stopAudioMeter();
        recognition = null;
        const clean = finalTranscript.trim();
        if (clean && isOpen) {
          handleUserUtterance(clean);
        } else if (isOpen && phase === 'listening') {
          setPhase('idle', 'Ada yang bisa saya bantu?', 'Klik ikon mikrofon untuk mulai bicara');
        }
      };

      rec.start();
    } catch (e) {
      stopAudioMeter();
      setPhase('idle', 'Mikrofon sedang tidak tersedia', 'Silakan ketik permintaan Anda di kolom bawah.');
    }
  }

  function toggleMic() {
    if (!isOpen) return;
    if (phase === 'listening') {
      micMuted = true;
      stopListening();
      setPhase('idle', 'Mikrofon dijeda', 'Klik ikon mikrofon kapan saja untuk lanjut bicara');
    } else {
      micMuted = false;
      startListening();
    }
  }

  async function handleUserUtterance(rawText) {
    const q = String(rawText || '').trim();
    if (!q || !isOpen) return;
    stopListening();
    stopSpeaking();
    lastActionCard = null;
    lastClarify = null;

    sessionTurns.push({ role: 'user', text: q });
    saveSessionBackup();
    startThinkingTicker();

    try {
      const res = await window.MistyvoriAI.callBrain(q);
      stopThinkingTicker();
      if (!isOpen) return;

      // 1. Jika aksi pengisian/penyimpanan formulir
      if (res.fillCommand && window.MistyvoriApp?.aiExecuteAction) {
        const execRes = window.MistyvoriApp.aiExecuteAction(res.fillCommand.action, res.fillCommand.fields);
        if (execRes && execRes.ok) {
          lastActionCard = execRes;
          sessionActions.push(`${execRes.summary} (${execRes.recordId})`);
          sessionTurns.push({ role: 'ai', text: `✅ ${execRes.summary}`, actionCard: { mode: 'background', ...execRes }, source: 'Mist Talk · Aksi Otomatis' });
          saveSessionBackup();
          const spoken = `Sudah selesai! ${execRes.summary} Ada lagi yang bisa saya bantu?`;
          speakText(spoken, () => { if (isOpen && autoLoop) startListening(); });
        } else {
          const errMsg = (execRes && execRes.error) || 'Data belum valid.';
          sessionTurns.push({ role: 'ai', text: `⚠️ ${errMsg}`, source: 'Mist Talk' });
          saveSessionBackup();
          speakText(`Maaf, belum bisa disimpan karena ${errMsg}. Ada yang ingin diubah?`, () => { if (isOpen && autoLoop) startListening(); });
        }
        return;
      }

      // 2. Jika butuh klarifikasi
      if (Array.isArray(res.clarifySuggestions) && res.clarifySuggestions.length > 0) {
        lastClarify = res.clarifySuggestions;
        sessionTurns.push({ role: 'ai', text: res.text, clarifySuggestions: res.clarifySuggestions, source: 'Mist Talk · Klarifikasi' });
        saveSessionBackup();
        speakText(res.text, () => { if (isOpen && autoLoop) startListening(); });
        return;
      }

      // 3. Jika perintah buka / pandu halaman
      if (Array.isArray(res.tourSteps) && res.tourSteps.length > 0) {
        const firstStep = res.tourSteps[0];
        sessionActions.push(`Buka & pandu menu ${firstStep.menu}`);
        sessionTurns.push({ role: 'ai', text: res.text, source: 'Mist Talk · Pandu Layar' });
        saveSessionBackup();
        const spoken = `Oke, saya buka dan pandu halamannya sekarang ya!`;
        speakText(spoken, () => {
          flushSessionToSidebar(false);
          hideModalOnly();
          if (window.MistyvoriAI?.runTour) window.MistyvoriAI.runTour(res.tourSteps, 0, res.tourSteps.length, true);
        });
        return;
      }

      // 4. Jawaban teks normal
      sessionTurns.push({ role: 'ai', text: res.text, source: res.source || 'Mist Talk' });
      saveSessionBackup();
      const spokenReply = `${cleanForSpeech(res.text)}. Ada lagi yang bisa saya bantu?`;
      speakText(spokenReply, () => { if (isOpen && autoLoop) startListening(); });
    } catch (err) {
      stopThinkingTicker();
      if (!isOpen) return;
      const errText = `Maaf, koneksi sedang terkendala (${err.message}). Bisa ulangi pertanyaannya?`;
      sessionTurns.push({ role: 'ai', text: errText, source: 'Mist Talk' });
      saveSessionBackup();
      speakText(errText, () => { if (isOpen && autoLoop) startListening(); });
    }
  }

  function submitTyped(e) {
    e.preventDefault();
    const inp = document.getElementById('mt-typed-input');
    if (!inp) return;
    const val = inp.value.trim();
    inp.value = '';
    if (val) handleUserUtterance(val);
  }

  function buildSummaryMessage() {
    const userTurns = sessionTurns.filter(t => t.role === 'user');
    if (!userTurns.length && !sessionActions.length) return null;
    const highlights = [];
    userTurns.slice(0, 4).forEach(t => highlights.push(`Tanya: "${t.text.slice(0, 70)}"`));
    sessionActions.slice(0, 4).forEach(a => highlights.push(`Aksi: ${a}`));
    return {
      role: 'ai',
      text: `Sesi **Mist Talk** selesai. Seluruh percakapan lisan di atas sudah saya rekam ke riwayat chat ini.`,
      voiceSummary: {
        turns: userTurns.length,
        actions: sessionActions.length,
        highlights
      },
      source: 'Rekaman Mist Talk'
    };
  }

  function flushSessionToSidebar(reopenSidebar = true) {
    if (sessionTurns.length > 0 && window.MistyvoriAI?.appendMessages) {
      const toPush = [...sessionTurns];
      const summary = buildSummaryMessage();
      if (summary) toPush.push(summary);
      window.MistyvoriAI.appendMessages(toPush);
    }
    sessionTurns = [];
    sessionActions = [];
    lastActionCard = null;
    lastClarify = null;
    clearSessionBackup();
    if (reopenSidebar && window.MistyvoriAI?.toggle) {
      window.MistyvoriAI.toggle(true);
    }
  }

  function hideModalOnly() {
    isOpen = false;
    stopThinkingTicker();
    stopListening();
    stopSpeaking();
    const ov = document.getElementById('mt-overlay');
    if (ov) ov.classList.remove('is-open');
  }

  function open() {
    mount();
    if (window.MistyvoriAI?.toggle) window.MistyvoriAI.toggle(false);
    isOpen = true;
    micMuted = false;
    autoLoop = true;
    sessionTurns = [];
    sessionActions = [];
    lastActionCard = null;
    lastClarify = null;
    const ov = document.getElementById('mt-overlay');
    if (ov) ov.classList.add('is-open');
    speakText('Halo! Ada yang bisa saya bantu?', () => {
      if (isOpen && !micMuted) startListening();
    });
  }

  function close() {
    hideModalOnly();
    flushSessionToSidebar(true);
  }

  return {
    mount, open, close, toggleMic, submitTyped, handleUserUtterance, cleanForSpeech,
    getState: () => ({ isOpen, phase, turns: sessionTurns.length, actions: sessionActions.length })
  };
})();
