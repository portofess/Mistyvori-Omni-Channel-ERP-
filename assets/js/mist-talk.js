/* ==========================================================================
   Mistyvori Retail — Mist Talk v2 (6 Voices + Color Orb + Eyebrows + Always-On)
   - Voice Persona Carousel (`< Nama Suara >`) changing 3D orb color & tone
   - Expressive eyebrows (alis), blinking eyes, blush & mood-synced mouth
   - Always-on hands-free mic + instant barge-in + fast silence endpointing
   - Auto-closes popup immediately when opening/filling screens visually
   - Records full transcript & summary card back into Tanya AI sidebar on close
   ========================================================================== */

window.MistTalk = (function () {
  const SESSION_BACKUP_KEY = 'mistyvori_misttalk_session_v1';
  const VOICE_PREF_KEY = 'mistyvori_misttalk_voice_v1';

  const VOICE_PERSONAS = [
    {
      id: 'ceria', name: 'Ceria', tag: 'Hangat & Ramah', theme: 'orange',
      gender: 'female', pitch: 1.12, rate: 1.07,
      preview: 'Hai! Aku suara Ceria, siap bantu kamu!'
    },
    {
      id: 'perempuan', name: 'Perempuan Lembut', tag: 'Tenang & Halus', theme: 'pink',
      gender: 'female', pitch: 1.02, rate: 0.96,
      preview: 'Halo, aku siap menemani dengan suara lembut.'
    },
    {
      id: 'laki', name: 'Laki-laki Tegas', tag: 'Jelas & Profesional', theme: 'blue',
      gender: 'male', pitch: 0.74, rate: 1.00,
      preview: 'Halo, saya siap membantu operasional Mistyvori Anda.'
    },
    {
      id: 'remaja_cowok', name: 'Remaja Cowok', tag: 'Santai & Enerjik', theme: 'teal',
      gender: 'male', pitch: 0.96, rate: 1.13,
      preview: 'Yo halo! Mau dibantu cek stok atau bikin PO nih?'
    },
    {
      id: 'remaja_cewek', name: 'Remaja Cewek', tag: 'Lincah & Ekspresif', theme: 'violet',
      gender: 'female', pitch: 1.24, rate: 1.11,
      preview: 'Haii! Yuk kita beresin tugas Mistyvori bareng!'
    },
    {
      id: 'anak', name: 'Anak-anak', tag: 'Imut & Ceria', theme: 'gold',
      gender: 'female', pitch: 1.48, rate: 1.16,
      preview: 'Halo kakak! Aku siap bantu dengan senang hati!'
    }
  ];

  const THINK_PHRASES = [
    'Emm, sebentar ya...',
    'Sedang berpikir...',
    'Menyiapkan jawaban...'
  ];

  let isOpen = false;
  let phase = 'idle'; // idle | speaking | listening | thinking
  let currentMood = 'happy'; // happy | excited | curious | thinking | apology
  let voiceIdx = loadVoiceIdx();
  let recognition = null;
  let micRestartTimer = null;
  let silenceTimer = null;
  let isProcessing = false;
  let lastSpokenAt = 0;
  let lastSpokenText = '';
  let audioStream = null;
  let audioCtx = null;
  let rafId = null;
  let thinkTimer = null;
  let thinkIdx = 0;
  let micMuted = false;
  let sessionTurns = [];
  let sessionActions = [];
  let activePromptText = 'Halo! Ada yang bisa saya bantu?';
  let activeSubText = '';
  let lastActionCard = null;
  let lastClarify = null;

  function loadVoiceIdx() {
    try {
      const id = localStorage.getItem(VOICE_PREF_KEY);
      const found = VOICE_PERSONAS.findIndex(v => v.id === id);
      return found >= 0 ? found : 0;
    } catch (e) { return 0; }
  }

  function saveVoiceIdx() {
    try { localStorage.setItem(VOICE_PREF_KEY, VOICE_PERSONAS[voiceIdx].id); } catch (e) { /* ignore */ }
  }

  function getPersona() { return VOICE_PERSONAS[voiceIdx] || VOICE_PERSONAS[0]; }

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

  // Deteksi nada/ekspresi otomatis agar alis, mata, dan mulut menyesuaikan nada bicara
  function detectMood(text) {
    const t = String(text || '').toLowerCase();
    if (/(maaf|belum bisa|gagal|error|blacklist|tidak cukup|kendala|terkendala)/.test(t)) return 'apology';
    if (/(emm|sebentar|sedang berpikir|memeriksa)/.test(t)) return 'thinking';
    if (/\?/.test(t) && !/(ada lagi yang bisa|halo!)/.test(t)) return 'curious';
    if (/(berhasil|sudah selesai|mantap|keren|yeay|siap!)/.test(t) || /!/.test(t)) return 'excited';
    return 'happy';
  }

  function saveSessionBackup() {
    try { sessionStorage.setItem(SESSION_BACKUP_KEY, JSON.stringify({ turns: sessionTurns, actions: sessionActions })); } catch (e) { /* ignore */ }
  }
  function clearSessionBackup() {
    try { sessionStorage.removeItem(SESSION_BACKUP_KEY); } catch (e) { /* ignore */ }
  }

  function mount() {
    if (document.getElementById('mt-overlay')) return;
    const p = getPersona();
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div id="mt-overlay" class="mt-overlay" role="dialog" aria-modal="true" aria-label="Mist Talk Voice Assistant">
        <div class="mt-topbar">
          <div class="mt-brand">
            <span>Mist Talk</span>
            <span id="mt-state-pill" class="mt-state-pill">Siap</span>
          </div>
          <span class="text-muted" style="font-size:11.5px" id="mt-turn-counter">0 percakapan</span>
        </div>

        <div class="mt-stage">
          <div class="mt-voice-picker" aria-label="Pilih Karakter Suara">
            <button type="button" class="mt-voice-arrow" onclick="window.MistTalk.shiftVoice(-1)" title="Suara Sebelumnya" aria-label="Suara Sebelumnya">‹</button>
            <div class="mt-voice-meta">
              <div class="mt-voice-name"><span id="mt-voice-dot" class="mt-voice-dot"></span><span id="mt-voice-name">${esc(p.name)}</span></div>
              <div id="mt-voice-tag" class="mt-voice-tag">${esc(p.tag)}</div>
            </div>
            <button type="button" class="mt-voice-arrow" onclick="window.MistTalk.shiftVoice(1)" title="Suara Berikutnya" aria-label="Suara Berikutnya">›</button>
          </div>

          <div id="mt-orb-wrap" class="mt-orb-wrap" data-theme="${esc(p.theme)}" data-mood="happy" onclick="window.MistTalk.toggleMic()">
            <div id="mt-aura" class="mt-aura"></div>
            <div class="mt-ring"></div>
            <div class="mt-ring"></div>
            <div class="mt-orb-3d">
              <div class="mt-orb-gloss"></div>
              <div class="mt-face">
                <div class="mt-brows-row">
                  <span class="mt-brow is-left"></span>
                  <span class="mt-brow is-right"></span>
                </div>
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
          <div id="mt-sub" class="mt-sub">Mikrofon aktif otomatis — langsung bicara kapan saja</div>

          <div id="mt-extra" class="mt-action-preview"></div>

          <form class="mt-text-fallback" autocomplete="off" onsubmit="window.MistTalk.submitTyped(event)">
            <input id="mt-typed-input" type="text" autocomplete="off" class="form-control" placeholder="Atau ketik di sini jika tanpa mikrofon..." style="height:38px;border-radius:9999px;padding:0 16px;font-size:12.5px" />
            <button type="submit" class="btn btn-coral" style="height:38px;border-radius:9999px;padding:0 16px;font-size:12px">Kirim</button>
          </form>
        </div>

        <div style="text-align:center">
          <div class="mt-controls">
            <button type="button" id="mt-mic-btn" class="mt-ctrl-btn is-mic-active" onclick="window.MistTalk.toggleMic()" title="Jeda / Lanjutkan Mikrofon" aria-label="Mikrofon">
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
          <div class="mt-hint">Mikrofon aktif otomatis · Tekan × untuk kembali ke Tanya AI + ringkasan</div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen) close();
    });
  }

  function applyPersonaUI() {
    const p = getPersona();
    const orb = document.getElementById('mt-orb-wrap');
    const nameEl = document.getElementById('mt-voice-name');
    const tagEl = document.getElementById('mt-voice-tag');
    const dotEl = document.getElementById('mt-voice-dot');
    const colorMap = { orange: '#F45D2F', pink: '#EC4899', blue: '#2563EB', teal: '#0D9488', violet: '#7C3AED', gold: '#EAB308' };
    if (orb) orb.setAttribute('data-theme', p.theme);
    if (nameEl) nameEl.textContent = p.name;
    if (tagEl) tagEl.textContent = p.tag;
    if (dotEl) dotEl.style.background = colorMap[p.theme] || '#F45D2F';
  }

  function shiftVoice(delta) {
    voiceIdx = (voiceIdx + delta + VOICE_PERSONAS.length) % VOICE_PERSONAS.length;
    saveVoiceIdx();
    applyPersonaUI();
    const p = getPersona();
    if (isOpen) {
      speakText(p.preview, () => {
        if (isOpen && !micMuted) ensureContinuousMic();
      });
    }
  }

  function setPhase(nextPhase, caption, sub, mood) {
    phase = nextPhase;
    if (mood) currentMood = mood;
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
      orb.setAttribute('data-mood', currentMood);
    }
    if (pill) {
      pill.className = 'mt-state-pill';
      if (nextPhase === 'speaking') { pill.textContent = 'Sedang Bicara'; pill.classList.add('is-speaking'); }
      else if (nextPhase === 'listening') { pill.textContent = 'Aktif Mendengarkan'; pill.classList.add('is-listening'); }
      else if (nextPhase === 'thinking') { pill.textContent = 'Berpikir'; pill.classList.add('is-thinking'); }
      else { pill.textContent = 'Siap'; }
    }
    if (cap) {
      if (nextPhase === 'thinking') cap.innerHTML = `<span class="ai-shimmer-text">${esc(activePromptText)}</span>`;
      else cap.textContent = activePromptText;
    }
    if (subEl) subEl.textContent = activeSubText;
    if (micBtn) micBtn.classList.toggle('is-mic-listening', !micMuted && nextPhase !== 'idle');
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
        </div>`;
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
    setPhase('thinking', THINK_PHRASES[0], 'Menganalisis permintaan Anda...', 'thinking');
    thinkTimer = setInterval(() => {
      if (phase !== 'thinking') { stopThinkingTicker(); return; }
      thinkIdx = (thinkIdx + 1) % THINK_PHRASES.length;
      setPhase('thinking', THINK_PHRASES[thinkIdx], 'Menganalisis permintaan Anda...', 'thinking');
    }, 1000);
  }
  function stopThinkingTicker() { if (thinkTimer) { clearInterval(thinkTimer); thinkTimer = null; } }

  // --- Choose Best Matching Browser Voice for Persona ---
  function pickVoiceForPersona(persona) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const idVoices = voices.filter(v => /id[-_]ID|indones/i.test(`${v.lang} ${v.name}`));
    const pool = idVoices.length ? idVoices : voices;
    if (!pool.length) return null;

    if (persona.gender === 'male') {
      const male = pool.find(v => /(ard|laki|male|david|mark|andika|budi|daniel|george)/i.test(v.name));
      if (male) return male;
    } else {
      const fem = pool.find(v => /(gadis|damayanti|female|siti|zira|google bahasa|amelia|sarah)/i.test(v.name));
      if (fem) return fem;
    }
    return idVoices[0] || pool[0];
  }

  function speakText(text, onDone) {
    const clean = cleanForSpeech(text);
    if (!clean) { if (onDone) onDone(); return; }
    const mood = detectMood(clean);
    const p = getPersona();

    lastSpokenText = clean.toLowerCase();
    lastSpokenAt = Date.now();
    setPhase('speaking', clean, 'Langsung bicara kapan saja untuk menyela AI', mood);

    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setTimeout(() => { if (isOpen && onDone) onDone(); }, Math.min(3200, Math.max(900, clean.length * 32)));
      return;
    }

    try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'id-ID';
    // Adjust tone slightly based on mood!
    const moodPitchOffset = mood === 'excited' ? 0.08 : (mood === 'apology' ? -0.1 : (mood === 'curious' ? 0.05 : 0));
    const moodRateOffset = mood === 'excited' ? 0.05 : (mood === 'apology' ? -0.06 : 0);
    utter.pitch = Math.max(0.5, Math.min(1.8, p.pitch + moodPitchOffset));
    utter.rate = Math.max(0.75, Math.min(1.4, p.rate + moodRateOffset));
    const v = pickVoiceForPersona(p);
    if (v) utter.voice = v;

    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      lastSpokenAt = Date.now();
      if (onDone) onDone();
    };
    utter.onend = finishOnce;
    utter.onerror = finishOnce;
    try {
      window.speechSynthesis.speak(utter);
      setTimeout(finishOnce, Math.min(16000, Math.max(2200, clean.length * 82)));
    } catch (e) { finishOnce(); }
  }

  function stopSpeaking() {
    try { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }

  // --- Optional Live Microphone Aura Reactivity ---
  function stopAudioMeter() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (audioStream) { try { audioStream.getTracks().forEach(t => t.stop()); } catch (e) { /* ignore */ } audioStream = null; }
    if (audioCtx) { try { audioCtx.close(); } catch (e) { /* ignore */ } audioCtx = null; }
    const aura = document.getElementById('mt-aura');
    if (aura) aura.style.transform = 'scale(1)';
  }

  function startAudioMeter() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || audioStream) return;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      if (!isOpen || micMuted) { stream.getTracks().forEach(t => t.stop()); return; }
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
        if (!isOpen || micMuted) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        const scale = 1 + Math.min(0.45, avg / 160);
        const aura = document.getElementById('mt-aura');
        if (aura) aura.style.transform = `scale(${scale.toFixed(2)})`;
        rafId = requestAnimationFrame(tick);
      };
      tick();
    }).catch(() => { /* silent fallback */ });
  }

  // --- Always-On Continuous Mic + Instant Barge-In + Fast Response (650ms) ---
  function clearTimers() {
    if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
    if (micRestartTimer) { clearTimeout(micRestartTimer); micRestartTimer = null; }
  }

  function stopListening() {
    clearTimers();
    if (recognition) {
      try { recognition.onresult = null; recognition.onend = null; recognition.onerror = null; recognition.abort(); } catch (e) { /* ignore */ }
      recognition = null;
    }
    stopAudioMeter();
  }

  function isLikelyEcho(text) {
    if (!lastSpokenText || Date.now() - lastSpokenAt > 900) return false;
    const t = String(text || '').toLowerCase().trim();
    if (t.length < 4) return true;
    return lastSpokenText.includes(t) && t.length < 36;
  }

  function ensureContinuousMic() {
    if (!isOpen || micMuted || recognition) return;
    const SpeechRec = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
    if (!SpeechRec) {
      setPhase('idle', 'Mikrofon suara tidak didukung browser ini', 'Gunakan kolom ketik di bawah — semua fitur & suara AI tetap aktif!');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'id-ID';
      rec.interimResults = true;
      rec.continuous = true;
      recognition = rec;

      let bufferText = '';
      startAudioMeter();

      rec.onresult = ev => {
        if (!isOpen || micMuted) return;
        let interim = '';
        let newlyFinal = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const piece = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) newlyFinal += piece + ' ';
          else interim += piece;
        }
        const combined = (newlyFinal + interim).trim();
        if (!combined || isLikelyEcho(combined)) return;

        // Instant Barge-In: hentikan suara AI begitu pengguna mulai berbicara!
        if (phase === 'speaking') {
          stopSpeaking();
        }
        if (isProcessing) return;

        if (newlyFinal) bufferText += newlyFinal;
        const shown = (bufferText + interim).trim();
        setPhase('listening', `"${shown}"`, 'Mendengarkan... jeda sebentar untuk langsung merespon', 'happy');

        if (silenceTimer) clearTimeout(silenceTimer);
        // Fast response: 650ms after speech pause, dispatch immediately!
        silenceTimer = setTimeout(() => {
          const ready = (bufferText || interim).trim();
          bufferText = '';
          if (ready && isOpen && !isProcessing) {
            handleUserUtterance(ready);
          }
        }, 650);
      };

      rec.onerror = ev => {
        if (ev && (ev.error === 'not-allowed' || ev.error === 'service-not-allowed')) {
          micMuted = true;
          stopListening();
          setPhase('idle', 'Izin mikrofon belum aktif', 'Klik ikon gembok/pengaturan di sebelah alamat URL → izinkan Mikrofon, atau ketik di bawah.', 'apology');
          return;
        }
      };

      rec.onend = () => {
        recognition = null;
        if (isOpen && !micMuted) {
          micRestartTimer = setTimeout(() => ensureContinuousMic(), 260);
        }
      };

      rec.start();
    } catch (e) {
      recognition = null;
      setPhase('idle', 'Mikrofon sedang sibuk', 'Klik ikon mikrofon untuk mencoba lagi, atau ketik di kolom bawah.');
    }
  }

  function toggleMic() {
    if (!isOpen) return;
    if (!micMuted) {
      micMuted = true;
      stopListening();
      setPhase('idle', 'Mikrofon dijeda', 'Klik ikon mikrofon untuk menyalakan kembali');
    } else {
      micMuted = false;
      setPhase('listening', 'Aktif mendengarkan...', 'Langsung bicara kapan saja');
      ensureContinuousMic();
    }
  }

  async function handleUserUtterance(rawText) {
    const q = String(rawText || '').trim();
    if (!q || !isOpen || isProcessing) return;
    isProcessing = true;
    stopSpeaking();
    if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
    lastActionCard = null;
    lastClarify = null;

    sessionTurns.push({ role: 'user', text: q });
    saveSessionBackup();
    startThinkingTicker();

    try {
      const res = await window.MistyvoriAI.callBrain(q);
      stopThinkingTicker();
      if (!isOpen) { isProcessing = false; return; }
      const agentOn = window.MistyvoriAI?.isAgentEnabled ? window.MistyvoriAI.isAgentEnabled() : true;

      // 1. Aksi pengisian/simpan formulir
      if (res.fillCommand) {
        if (agentOn && window.MistyvoriAI?.runVisualFillTour) {
          // Mode ON: tutup popup Mist Talk segera, buka halaman tujuan & isi secara visual!
          sessionActions.push(`Buka & isi formulir ${res.fillCommand.action}`);
          sessionTurns.push({ role: 'ai', text: res.text, source: 'Mist Talk · Visual Auto-Fill' });
          saveSessionBackup();
          isProcessing = false;
          const fillCmd = res.fillCommand;
          speakText('Siap! Saya bukakan layarnya dan isikan sekarang.', () => {
            flushSessionToSidebar(false);
            hideModalOnly();
            window.MistyvoriAI.runVisualFillTour(fillCmd, true);
          });
          return;
        }
        // Mode OFF: jalankan cepat di belakang layar tanpa menutup Mist Talk
        const execRes = window.MistyvoriApp?.aiExecuteAction ? window.MistyvoriApp.aiExecuteAction(res.fillCommand.action, res.fillCommand.fields) : { ok: false, error: 'Handler belum siap.' };
        if (execRes && execRes.ok) {
          lastActionCard = execRes;
          sessionActions.push(`${execRes.summary} (${execRes.recordId})`);
          sessionTurns.push({ role: 'ai', text: `✅ ${execRes.summary}`, actionCard: { mode: 'background', ...execRes }, source: 'Mist Talk · Aksi Otomatis' });
          saveSessionBackup();
          isProcessing = false;
          speakText(`Berhasil! ${execRes.summary} Ada lagi?`, () => {
            if (isOpen && !micMuted) { setPhase('listening', 'Mendengarkan...', 'Langsung bicara kapan saja', 'happy'); ensureContinuousMic(); }
          });
        } else {
          const errMsg = (execRes && execRes.error) || 'Data belum valid.';
          sessionTurns.push({ role: 'ai', text: `⚠️ ${errMsg}`, source: 'Mist Talk' });
          saveSessionBackup();
          isProcessing = false;
          speakText(`Maaf, belum bisa disimpan karena ${errMsg}`, () => {
            if (isOpen && !micMuted) { setPhase('listening', 'Mendengarkan...', 'Silakan ulangi atau ubah', 'apology'); ensureContinuousMic(); }
          });
        }
        return;
      }

      // 2. Klarifikasi (tanya balik)
      if (Array.isArray(res.clarifySuggestions) && res.clarifySuggestions.length > 0) {
        lastClarify = res.clarifySuggestions;
        sessionTurns.push({ role: 'ai', text: res.text, clarifySuggestions: res.clarifySuggestions, source: 'Mist Talk · Klarifikasi' });
        saveSessionBackup();
        isProcessing = false;
        speakText(res.text, () => {
          if (isOpen && !micMuted) { setPhase('listening', 'Menunggu jawaban Anda...', 'Silakan sebutkan atau klik saran', 'curious'); ensureContinuousMic(); }
        });
        return;
      }

      // 3. Perintah buka / pandu halaman -> langsung tutup Mist Talk & buka halamannya!
      if (Array.isArray(res.tourSteps) && res.tourSteps.length > 0) {
        const first = res.tourSteps[0];
        sessionActions.push(`Buka & pandu menu ${first.menu}`);
        sessionTurns.push({ role: 'ai', text: res.text, source: 'Mist Talk · Pandu Layar' });
        saveSessionBackup();
        isProcessing = false;
        const steps = res.tourSteps;
        speakText('Oke, saya bukakan menunya sekarang ya!', () => {
          flushSessionToSidebar(false);
          hideModalOnly();
          if (window.MistyvoriAI?.runTour) window.MistyvoriAI.runTour(steps, 0, steps.length, true);
        });
        return;
      }

      // 4. Jawaban percakapan normal (adaptif untuk pertanyaan apa pun)
      sessionTurns.push({ role: 'ai', text: res.text, source: res.source || 'Mist Talk' });
      saveSessionBackup();
      isProcessing = false;
      const spokenReply = `${cleanForSpeech(res.text)}. Ada lagi yang bisa saya bantu?`;
      speakText(spokenReply, () => {
        if (isOpen && !micMuted) { setPhase('listening', 'Mendengarkan...', 'Langsung bicara kapan saja', 'happy'); ensureContinuousMic(); }
      });
    } catch (err) {
      stopThinkingTicker();
      isProcessing = false;
      if (!isOpen) return;
      const errText = `Maaf, koneksi sedang terkendala. Bisa ulangi?`;
      sessionTurns.push({ role: 'ai', text: errText, source: 'Mist Talk' });
      saveSessionBackup();
      speakText(errText, () => {
        if (isOpen && !micMuted) { setPhase('listening', 'Mendengarkan...', 'Coba bicara lagi', 'apology'); ensureContinuousMic(); }
      });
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
      text: `Sesi **Mist Talk (${getPersona().name})** selesai. Rekaman percakapan lisan ada di atas.`,
      voiceSummary: { turns: userTurns.length, actions: sessionActions.length, highlights },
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
    sessionTurns = []; sessionActions = []; lastActionCard = null; lastClarify = null;
    clearSessionBackup();
    if (reopenSidebar && window.MistyvoriAI?.toggle) window.MistyvoriAI.toggle(true);
  }

  function hideModalOnly() {
    isOpen = false;
    isProcessing = false;
    stopThinkingTicker();
    stopListening();
    stopSpeaking();
    const ov = document.getElementById('mt-overlay');
    if (ov) ov.classList.remove('is-open');
  }

  function open() {
    mount();
    applyPersonaUI();
    if (window.MistyvoriAI?.toggle) window.MistyvoriAI.toggle(false);
    isOpen = true;
    micMuted = false;
    isProcessing = false;
    sessionTurns = []; sessionActions = []; lastActionCard = null; lastClarify = null;
    const ov = document.getElementById('mt-overlay');
    if (ov) ov.classList.add('is-open');
    // Aktifkan mic terus sejak awal sehingga pengguna bisa langsung bicara atau menyela sapaan
    ensureContinuousMic();
    speakText('Halo! Ada yang bisa saya bantu?', () => {
      if (isOpen && !micMuted && !isProcessing) setPhase('listening', 'Mendengarkan...', 'Langsung bicara kapan saja', 'happy');
    });
  }

  function close() {
    hideModalOnly();
    flushSessionToSidebar(true);
  }

  return {
    mount, open, close, toggleMic, shiftVoice, detectMood, submitTyped, handleUserUtterance, cleanForSpeech,
    VOICE_PERSONAS,
    getState: () => ({ isOpen, phase, mood: currentMood, persona: getPersona().id, turns: sessionTurns.length, actions: sessionActions.length })
  };
})();
