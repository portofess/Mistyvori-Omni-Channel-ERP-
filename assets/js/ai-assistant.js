/* ==========================================================================
   Mistyvori Retail — Tanya AI Drawer (VLINT AOS)
   Uses official Gemini Interactions REST API (model: gemini-4-hydrogen)
   with user-supplied API key stored ONLY in browser localStorage.
   Falls back cleanly to live local state summary when no key is saved yet.
   ========================================================================== */

window.MistyvoriAI = (function () {
  const KEY_STORAGE = 'mistyvori_gemini_api_key_v1';
  const MODEL = 'gemini-4-hydrogen';
  let messages = [
    { role: 'ai', text: 'Halo! Saya asisten bisnis Mistyvori. Tanyakan tentang modal stok, vendor cacat, selisih event, atau produk yang perlu dipesan ulang.' }
  ];
  let showKeyBox = false;
  let isLoading = false;

  function getKey() {
    try { return localStorage.getItem(KEY_STORAGE) || ''; } catch (e) { return ''; }
  }

  function saveKey(k) {
    try {
      if (k && k.trim()) localStorage.setItem(KEY_STORAGE, k.trim());
      else localStorage.removeItem(KEY_STORAGE);
    } catch (e) { /* ignore */ }
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  }

  function fmtRp(n) {
    return 'Rp' + new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0));
  }

  function buildContext(state) {
    const ev = state.activeEvent;
    const expected = ev.sentQty - ev.soldQty - ev.damagedQty;
    const diff = expected - ev.actualReturnQty;
    const slowCap = state.inventoryAgingCore.filter(x => x.ageDays >= 90).reduce((s, x) => s + x.stock * x.hpp, 0);
    const totalCap = state.inventoryAgingCore.reduce((s, x) => s + x.stock * x.hpp, 0);
    const rankedVendors = [...state.vendors].map(v => ({
      name: v.name,
      defectPct: ((v.totalRejected / Math.max(1, v.totalReceived)) * 100).toFixed(1),
      shortPct: ((v.totalShortage / Math.max(1, v.totalPO)) * 100).toFixed(1),
      rejected: v.totalRejected,
      shortage: v.totalShortage
    })).sort((a, b) => Number(b.defectPct) - Number(a.defectPct));

    return {
      totalOrders: state.orders.length,
      newOrders: state.orders.filter(o => o.status === 'Pesanan Baru').length,
      totalCapital: totalCap,
      slowCapital90Days: slowCap,
      eventName: ev.name,
      eventSent: ev.sentQty,
      eventSold: ev.soldQty,
      eventDamaged: ev.damagedQty,
      eventExpectedReturn: expected,
      eventActualReturn: ev.actualReturnQty,
      eventVariance: diff,
      eventPic: ev.pic,
      topDefectVendor: rankedVendors[0],
      allVendors: rankedVendors,
      aging: state.inventoryAgingCore,
      sharedStock: state.sharedStockDemo,
      opnameDiffItems: state.opnameSession.items.filter(i => i.physicalQty !== i.systemQty),
      analytics: state.salesAnalytics
    };
  }

  function answerLocally(question, state) {
    const q = question.toLowerCase();
    const ctx = buildContext(state);

    if (q.includes('modal') || q.includes('tertahan') || q.includes('90') || q.includes('mati') || q.includes('dead')) {
      if (!ctx.aging.length) return 'Belum ada data stok masuk di Analisis Stok (saat ini mulai dari Rp0). Mulai buat PO dan selesaikan QC di menu Inbound untuk melihat modal tertahan otomatis.';
      const items = ctx.aging.map(x => `• ${x.product}: ${x.stock} pcs × ${fmtRp(x.hpp)} = ${fmtRp(x.stock * x.hpp)} (${x.ageDays} hari)`).join('\n');
      return `Total modal tertahan saat ini ${fmtRp(ctx.totalCapital)}, dengan ${fmtRp(ctx.slowCapital90Days)} berada di stok berumur ≥ 90 hari:\n${items}\n\nSaran: Prioritaskan cuci gudang stok lama atau paket bundling.`;
    }
    if (q.includes('vendor') || q.includes('konveksi') || q.includes('cacat') || q.includes('reject')) {
      const top = ctx.topDefectVendor;
      if (!top || Number(top.defectPct) === 0) return 'Belum ada catatan barang cacat pada konveksi saat ini (0%). Data akan otomatis terhitung setelah proses QC di menu Inbound.';
      return `Konveksi dengan tingkat cacat tertinggi adalah ${top.name} (Reject ${top.defectPct}% / ${top.rejected} pcs, Kurang Kirim ${top.shortPct}% / ${top.shortage} pcs).\n\nSaran: Lakukan evaluasi kualitas sebelum menerbitkan PO berikutnya atau ajukan pemotongan tagihan.`;
    }
    if (q.includes('event') || q.includes('pameran') || q.includes('selisih')) {
      return `Pada ${ctx.eventName} (PIC: ${ctx.eventPic}):\n• Dikirim: ${ctx.eventSent} pcs | Terjual: ${ctx.eventSold} pcs | Rusak: ${ctx.eventDamaged} pcs\n• Seharusnya kembali: ${ctx.eventExpectedReturn} pcs | Aktual kembali: ${ctx.eventActualReturn} pcs\n• Selisih: ${ctx.eventVariance} pcs\n\nSilakan audit rincian per SKU di menu Gudang & Event → tab Event.`;
    }
    if (q.includes('pesan ulang') || q.includes('reorder') || q.includes('restock') || q.includes('habis')) {
      if (!ctx.aging.length) return 'Belum ada data stok di Analisis Stok saat ini. Silakan input PO & QC di menu Inbound terlebih dahulu.';
      const fast = ctx.aging.find(x => x.reorderPoint > 0) || ctx.aging[0];
      return `Produk prioritas pesan ulang: ${fast.product} (sisa ${fast.stock} pcs, ketahanan ~${fast.daysOfInventory} hari, batas aman ${fast.reorderPoint} pcs).`;
    }
    if (q.includes('opname')) {
      if (!ctx.opnameDiffItems.length) return 'Tidak ada selisih pada sesi Stock Opname saat ini (0 SKU berselisih).';
      return `Terdapat ${ctx.opnameDiffItems.length} SKU berselisih pada sesi Opname terbaru:\n` + ctx.opnameDiffItems.map(i => `• ${i.sku}: Sistem ${i.systemQty} vs Fisik ${i.physicalQty}`).join('\n');
    }
    return `Ringkasan cepat Mistyvori:\n• Pesanan baru: ${ctx.newOrders} order\n• Modal tertahan: ${fmtRp(ctx.totalCapital)} (≥90 hari: ${fmtRp(ctx.slowCapital90Days)})\n• Selisih event: ${ctx.eventVariance} pcs\n• Vendor cacat tertinggi: ${ctx.topDefectVendor ? `${ctx.topDefectVendor.name} (${ctx.topDefectVendor.defectPct}%)` : '-'}\n\nUntuk jawaban bebas dengan Gemini AI, klik ikon kunci di kanan atas panel ini untuk memasukkan Gemini API key Anda.`;
  }

  async function callGemini(question, state) {
    const key = getKey();
    if (!key) return { text: answerLocally(question, state), source: 'Data Lokal' };

    const ctx = buildContext(state);
    const prompt = `Kamu adalah asisten bisnis Mistyvori (brand modest fashion Bandung). Jawab singkat, jelas, praktis dalam bahasa Indonesia berdasarkan data aktual berikut:\n${JSON.stringify(ctx)}\n\nPertanyaan pengguna: ${question}`;

    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'x-goog-api-key': key,
        'Content-Type': 'application/json',
        'Api-Revision': '2026-05-20'
      },
      body: JSON.stringify({
        model: MODEL,
        input: prompt
      })
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status}${errText ? ' — ' + errText.slice(0, 120) : ''}`);
    }

    const data = await res.json();
    let reply = data.output_text || '';
    if (!reply && Array.isArray(data.steps)) {
      const outStep = data.steps.find(s => s.type === 'model_output');
      if (outStep && Array.isArray(outStep.content)) {
        const textPart = outStep.content.find(c => c.type === 'text');
        if (textPart) reply = textPart.text;
      }
    }
    return { text: reply || 'Tidak ada teks balasan dari Gemini.', source: `Gemini (${MODEL})` };
  }

  function renderDrawerContent() {
    const body = document.getElementById('ai-drawer-body');
    const keyArea = document.getElementById('ai-key-box');
    const statusEl = document.getElementById('ai-mode-badge');
    const hasKey = !!getKey();

    if (statusEl) {
      statusEl.textContent = hasKey ? 'Gemini Aktif' : 'Mode Demo Lokal';
      statusEl.className = hasKey ? 'badge badge-green' : 'badge badge-neutral';
    }
    if (keyArea) {
      keyArea.style.display = showKeyBox ? 'block' : 'none';
      const inp = document.getElementById('ai-api-key-input');
      if (inp && showKeyBox) inp.value = getKey();
    }
    if (!body) return;

    body.innerHTML = messages.map(m => `
      <div class="ai-msg ${m.role === 'user' ? 'is-user' : 'is-ai'}">
        <div class="ai-msg-text">${esc(m.text).replace(/\n/g, '<br>')}</div>
        ${m.source ? `<div class="ai-msg-src">${esc(m.source)}</div>` : ''}
      </div>
    `).join('') + (isLoading ? `<div class="ai-msg is-ai"><div class="ai-msg-text">Menganalisis data Mistyvori...</div></div>` : '');
    body.scrollTop = body.scrollHeight;
  }

  function mount() {
    if (document.getElementById('ai-fab')) return;
    const ico = (n, s = 15) => (window.MistyvoriIcons ? window.MistyvoriIcons.icon(n, s) : '');
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <button type="button" id="ai-fab" class="ai-fab" onclick="window.MistyvoriAI.toggle()" title="Tanya AI (Gemini)">
        ${ico('sparkles', 16)} <span>Tanya AI</span>
      </button>

      <aside id="ai-drawer" class="ai-drawer" aria-label="Asisten AI Mistyvori">
        <div class="ai-drawer-head">
          <div class="flex-row">
            <span class="ai-avatar">${ico('sparkles', 15)}</span>
            <div>
              <div class="text-bold" style="font-size:13.5px">Tanya AI · VLINT</div>
              <span id="ai-mode-badge" class="badge badge-neutral" style="margin-top:2px;font-size:9.5px;padding:1px 7px">Mode Demo Lokal</span>
            </div>
          </div>
          <div class="flex-row" style="gap:6px">
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.toggleKeyBox()" title="Atur Gemini API Key">${ico('key', 14)}</button>
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.toggle(false)" title="Tutup">${ico('x', 14)}</button>
          </div>
        </div>

        <div id="ai-key-box" class="ai-key-box" style="display:none">
          <label class="form-label" style="font-size:11px">Gemini API Key (disimpan di browser Anda saja)</label>
          <div class="flex-row" style="gap:6px">
            <input id="ai-api-key-input" type="password" class="form-control mono" placeholder="AIza..." style="height:34px;font-size:11.5px" />
            <button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriAI.applyKey()">Simpan</button>
          </div>
        </div>

        <div class="ai-quick-row">
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Berapa modal tertahan di stok ≥ 90 hari?')">Modal ≥ 90 hari?</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Vendor mana yang paling banyak cacat?')">Vendor cacat?</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Kenapa ada selisih stok event?')">Selisih event?</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Produk apa yang perlu pesan ulang?')">Perlu restock?</button>
        </div>

        <div id="ai-drawer-body" class="ai-drawer-body"></div>

        <form class="ai-drawer-foot" onsubmit="window.MistyvoriAI.handleSubmit(event)">
          <input id="ai-prompt-input" type="text" class="form-control" placeholder="Tanyakan tentang bisnis Mistyvori..." style="height:38px;font-size:12.5px" />
          <button type="submit" class="btn btn-coral" style="height:38px;padding:0 14px">${ico('send', 14)}</button>
        </form>
      </aside>
    `;
    document.body.appendChild(wrap);
    renderDrawerContent();
  }

  function toggle(forceState) {
    const drawer = document.getElementById('ai-drawer');
    if (!drawer) return;
    const shouldOpen = typeof forceState === 'boolean' ? forceState : !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', shouldOpen);
    if (shouldOpen) renderDrawerContent();
  }

  function toggleKeyBox() {
    showKeyBox = !showKeyBox;
    renderDrawerContent();
  }

  function applyKey() {
    const val = document.getElementById('ai-api-key-input')?.value || '';
    saveKey(val);
    showKeyBox = false;
    renderDrawerContent();
    if (window.MistyvoriApp?.showToast) {
      window.MistyvoriApp.showToast(val.trim() ? 'Gemini API Key tersimpan di browser Anda.' : 'API Key dihapus — kembali ke Mode Demo Lokal.', 'info');
    }
  }

  async function ask(text) {
    const q = String(text || '').trim();
    if (!q || isLoading) return;
    messages.push({ role: 'user', text: q });
    isLoading = true;
    renderDrawerContent();
    toggle(true);

    const state = window.MistyvoriApp && window.MistyvoriApp.getState ? window.MistyvoriApp.getState() : window.MistyvoriData.getInitialState();
    try {
      const res = await callGemini(q, state);
      messages.push({ role: 'ai', text: res.text, source: res.source });
    } catch (err) {
      messages.push({
        role: 'ai',
        text: `Gagal memanggil Gemini API (${err.message}). Menampilkan analisis data lokal:\n\n` + answerLocally(q, state),
        source: 'Fallback Lokal'
      });
    } finally {
      isLoading = false;
      renderDrawerContent();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const inp = document.getElementById('ai-prompt-input');
    if (!inp) return;
    const q = inp.value.trim();
    inp.value = '';
    ask(q);
  }

  return { mount, toggle, toggleKeyBox, applyKey, ask, handleSubmit };
})();
