/* ==========================================================================
   Mistyvori Retail — Tanya AI · VLINT (Bagian 1 + 2 + 3)
   - Official Gemini Interactions REST API + Automatic Free-Tier Fallback Chain
   - Bagian 2: Pandu Layar (Virtual Cursor + Spotlight + Auto-Hide/Reopen Drawer)
   - Bagian 3: Auto-Fill & Auto-Execute (ON = visual isi kolom | OFF = belakang layar)
   - Smart Clarification (tanya balik jika data kurang/ambigu + saran chip)
   - Shimmer AI Text Loading + Collapsible Log + Blinking Orange AI Orb Avatar
   ========================================================================== */

window.MistyvoriAI = (function () {
  const KEY_STORAGE = 'mistyvori_gemini_api_key_v1';
  const CHAT_STORAGE = 'mistyvori_ai_chat_history_v1';
  const AGENT_STORAGE = 'mistyvori_ai_agent_enabled_v1';
  const TOUR_STORAGE = 'mistyvori_ai_active_tour_v1';
  const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
  const SHIMMER_TEXTS = [
    'Memikirkan...',
    'Memeriksa data...',
    'Menganalisis permintaan...',
    'Menyiapkan aksi...',
    'Hampir selesai...'
  ];

  const PAGE_FILES = {
    dashboard: 'dashboard.html',
    orders: 'index.html',
    products: 'produk-stok.html',
    pos: 'kasir.html',
    inbound: 'a-barang-masuk.html',
    multiwh: 'b-banyak-gudang.html',
    locations: 'c-lokasi-rak.html',
    fulfillment: 'd-ambil-kemas-kirim.html',
    exchange: 'e-retur-penukaran.html',
    intelligence: 'f-analisis-stok.html',
    finance: 'keuangan.html'
  };

  const MENU_DIRECTORY = [
    { menu: 'orders', tab: 'process', label: 'Menu Pesanan (Proses & Resi)', hasInput: true,
      keywords: ['isi pesanan', 'input pesanan', 'buat pesanan', 'order baru', 'tarik otomatis', 'proses massal', 'cetak resi', 'pesanan', 'shopee', 'tiktok', 'whatsapp', 'instagram'],
      guide: 'Untuk mengisi atau memproses pesanan:\n1. Buka [[Menu Pesanan (Proses & Resi)|orders|process]]\n2. Klik **+ Input** untuk catat pesanan manual (WhatsApp / Instagram / Toko), atau klik **Tarik Otomatis** untuk tarik pesanan marketplace.\n3. Klik **Pilih Baru** → **Proses Massal** → **Cetak Resi** agar pesanan masuk ke antrean tim gudang.' },
    { menu: 'orders', tab: 'shipping', label: 'Pesanan → Pengiriman & Batas Kirim', hasInput: false,
      keywords: ['batas kirim', 'sla', 'tracking', 'pengiriman', 'lacak resi'],
      guide: 'Untuk memantau batas waktu kirim (SLA) & status pengiriman:\n1. Buka [[Pesanan → Tab Pengiriman|orders|shipping]]\n2. Perhatikan label merah (sisa ≤ 4 jam) agar segera diproses dan dikirim sebelum batal otomatis.' },
    { menu: 'orders', tab: 'cancel', label: 'Pesanan → Batal & Refund', hasInput: true,
      keywords: ['batal pesanan', 'pembatalan', 'refund', 'cancel order'],
      guide: 'Untuk mencatat pembatalan pesanan & pengembalian dana (refund):\n1. Buka [[Pesanan → Batal & Refund|orders|cancel]]\n2. Klik **+ Input**, pilih nomor pesanan & alasan batal — stok yang tereservasi otomatis dilepas kembali.' },
    { menu: 'inbound', tab: 'create_po', label: 'Inbound → Buat PO', hasInput: true,
      keywords: ['buat po', 'pesanan pembelian', 'po produksi', 'pesan konveksi', 'order konveksi', 'purchase order', 'inbound'],
      guide: 'Untuk membuat Pesanan Pembelian (PO) ke konveksi hingga cek kualitas (QC):\n1. Buka [[Inbound → Tab Buat PO|inbound|create_po]]\n2. Klik **+ Input**, pilih Konveksi, Produk & Varian, Jumlah Pesanan (pcs), lalu klik **Terbitkan Pesanan Pembelian (PO)**.\n3. Saat barang fisik tiba, lanjut ke [[Inbound → Terima & QC|inbound|receive]] lalu klik tombol **QC**.' },
    { menu: 'inbound', tab: 'receive', label: 'Inbound → Terima & QC', hasInput: false,
      keywords: ['terima barang', 'terima & qc', 'quality control', 'cek kualitas', 'qc', 'kurang kirim', 'barang masuk'],
      guide: 'Untuk menerima barang datang & melakukan Quality Control (QC):\n1. Buka [[Inbound → Tab Terima & QC|inbound|receive]]\n2. Klik tombol **QC** pada baris PO yang tiba, isi jumlah barang datang, jumlah cacat, kategori defect (Minor/Mayor), dan rak tujuan → klik **Simpan & Perbarui Stok**.' },
    { menu: 'inbound', tab: 'qc_passed_list', label: 'Inbound → Daftar Lolos QC (Finish Good)', hasInput: false,
      keywords: ['lolos qc', 'finish good', 'barang bagus', 'daftar lolos'],
      guide: 'Untuk melihat daftar rinci barang lolos QC (Finish Good):\n1. Buka [[Inbound → Daftar Lolos QC|inbound|qc_passed_list]] (atau klik kotak hijau **Lolos Cek (QC)**).' },
    { menu: 'inbound', tab: 'qc_defect_list', label: 'Inbound → Daftar Barang Cacat (Minor/Mayor)', hasInput: false,
      keywords: ['barang cacat', 'reject', 'defect', 'minor', 'mayor'],
      guide: 'Untuk memeriksa daftar barang cacat & menentukan Defect Minor atau Mayor:\n1. Buka [[Inbound → Daftar Barang Cacat|inbound|qc_defect_list]] (atau klik kotak merah **Barang Cacat**).\n2. Pilih kolom Defect: **Minor** (otomatis masuk [[Gudang Masuk|multiwh|wh_minor_items]]) atau **Mayor** (otomatis masuk [[Retur & Tukar|exchange|list_retur]]).' },
    { menu: 'inbound', tab: 'history', label: 'Inbound → Riwayat Edit & Hapus (Restore)', hasInput: false,
      keywords: ['riwayat edit', 'riwayat hapus', 'restore', 'kembalikan data', 'hapus po'],
      guide: 'Untuk memantau perubahan Edit/Hapus pada Inbound atau mengembalikan data:\n1. Buka [[Inbound → Riwayat Edit & Hapus|inbound|history]] lalu klik **Restore**.' },
    { menu: 'inbound', tab: 'barcode', label: 'Inbound → Cetak Barcode', hasInput: false,
      keywords: ['barcode', 'cetak label', 'stiker barcode', 'batch produksi'],
      guide: 'Untuk mencetak stiker barcode gelombang produksi:\n1. Buka [[Inbound → Tab Barcode|inbound|barcode]], pilih nomor PO/Batch, lalu klik **Cetak Label**.' },
    { menu: 'inbound', tab: 'vendors', label: 'Inbound → Daftar & Tambah Vendor', hasInput: true,
      keywords: ['vendor', 'konveksi', 'pemasok', 'tambah vendor', 'blacklist', 'nomor hp vendor', 'hubungi vendor'],
      guide: 'Untuk menambah vendor, cek alamat/HP, atau blacklist konveksi:\n1. Buka [[Inbound → Tab Vendor|inbound|vendors]]\n2. Klik **+ Input** untuk tambah vendor baru.' },
    { menu: 'multiwh', tab: 'transfer', label: 'Gudang & Event → Transfer & Gudang Masuk', hasInput: true,
      keywords: ['transfer gudang', 'pindah gudang', 'surat jalan', 'transit', 'gudang masuk', 'total barang gudang', 'gudang'],
      guide: 'Untuk melihat ringkasan Gudang Masuk atau mengirim barang antar-gudang:\n1. Buka [[Menu Gudang & Event|multiwh|transfer]]\n2. Tersedia 3 kartu klik: [[Total Barang Gudang|multiwh|wh_all_items]], [[Total Barang Minor|multiwh|wh_minor_items]], dan [[Total Barang Finish Good|multiwh|wh_finish_items]].' },
    { menu: 'multiwh', tab: 'event', label: 'Gudang & Event → Pameran / Event 7 Hari', hasInput: true,
      keywords: ['event', 'pameran', 'bazar', 'selisih event', 'stok event'],
      guide: 'Untuk menghitung stok & audit selisih pameran 7 hari:\n1. Buka [[Gudang & Event → Tab Event|multiwh|event]] lalu klik **+ Input**.' },
    { menu: 'multiwh', tab: 'locations_7', label: 'Gudang & Event → 7 Lokasi Penyimpanan', hasInput: false,
      keywords: ['7 lokasi', 'toko bandung', 'cabang', 'area retur', 'area cacat'],
      guide: 'Buka [[Gudang & Event → Tab 7 Lokasi|multiwh|locations_7]] untuk melihat isi stok di 7 lokasi penyimpanan resmi.' },
    { menu: 'multiwh', tab: 'opname', label: 'Gudang & Event → Stock Opname', hasInput: true,
      keywords: ['opname', 'stock opname', 'hitung fisik', 'koreksi stok'],
      guide: 'Untuk Stock Opname: buka [[Gudang & Event → Tab Opname|multiwh|opname]] → klik **+ Input → Mulai Sesi**.' },
    { menu: 'locations', tab: 'putaway', label: 'Menu Lokasi Rak (Atur & Peta Rak)', hasInput: true,
      keywords: ['lokasi rak', 'rak', 'zona', 'kotak', 'bin', 'peta rak', 'alamat simpan'],
      guide: 'Buka [[Lokasi Rak → Atur Rak|locations|putaway]] untuk menempatkan SKU ke rak, atau [[Lokasi Rak → Peta Rak|locations|map]] untuk melihat denah visual Zona A, B, dan C.' },
    { menu: 'fulfillment', tab: 'picking', label: 'Kemas & Kirim (Ambil, Kemas & Ekspedisi)', hasInput: false,
      keywords: ['kemas', 'kirim', 'picking', 'packing', 'picker', 'packer', 'scanner', 'ambil barang', 'ekspedisi', 'serah kurir'],
      guide: 'Alur Kemas & Kirim:\n1. [[Kemas & Kirim → Tab Ambil|fulfillment|picking]]\n2. [[Kemas & Kirim → Tab Kemas|fulfillment|packing]]\n3. [[Kemas & Kirim → Tab Ekspedisi|fulfillment|shipping]]' },
    { menu: 'exchange', tab: 'submit', label: 'Menu Retur & Tukar Produk', hasInput: true,
      keywords: ['retur', 'tukar', 'penukaran', 'tukar ukuran', 'tukar warna', 'tukar model', 'unboxing'],
      guide: 'Buka [[Menu Retur & Tukar|exchange|submit]] lalu klik **+ Input** (maks. 2 hari, wajib video unboxing, tarif Rp25k/30k/35k). Di atas tersedia kartu klik [[Total Retur & Tukar|exchange|list_all]], [[Total Menu Retur|exchange|list_retur]], dan [[Total Menu Tukar|exchange|list_tukar]].' },
    { menu: 'products', tab: 'sku', label: 'Produk & Stok (Katalog SKU & Sinkron 9 Kanal)', hasInput: true,
      keywords: ['produk', 'sku', 'katalog', 'tambah produk', 'harga kanal', 'sinkron stok', 'safety stock', 'stok aman', 'kanal jual'],
      guide: 'Kelola produk & SKU di [[Produk & Stok → Katalog SKU|products|sku]], sinkronisasi di [[Sinkron Stok|products|sync]], dan status kanal di [[Kanal Jual|products|channels]].' },
    { menu: 'pos', tab: 'pos', label: 'Menu Kasir (POS) Toko & Pameran', hasInput: true,
      keywords: ['kasir', 'pos', 'toko offline', 'struk', 'qris', 'bayar toko', 'foto produk'],
      guide: 'Buka [[Menu Kasir (POS)|pos|pos]], pilih lokasi (Toko Bandung / Pameran 7 Hari), klik kartu foto produk, lalu klik **Bayar & Potong Stok**.' },
    { menu: 'intelligence', tab: 'capital', label: 'Menu Analisis Stok & Modal Tertahan', hasInput: false,
      keywords: ['modal tertahan', 'analisis stok', 'stok mati', 'dead stock', 'slow moving', 'fast moving', 'umur stok', 'cuci gudang'],
      guide: 'Lihat nilai modal tertahan di [[Analisis Stok → Modal Stok|intelligence|capital]], indikator di [[Indikator|intelligence|indicators]], dan rencana aksi di [[Rencana|intelligence|actions]].' },
    { menu: 'dashboard', tab: 'overview', label: 'Menu Dashboard (Ringkasan & Analitik Jual)', hasInput: false,
      keywords: ['dashboard', 'ringkasan', 'grafik', 'omzet', 'analitik jual', 'laporan owner'],
      guide: 'Lihat ringkasan utama di [[Dashboard → Ringkasan|dashboard|overview]] dan performa omzet di [[Dashboard → Analitik Jual|dashboard|analytics]].' },
    { menu: 'finance', tab: 'placeholder', label: 'Menu Keuangan', hasInput: false,
      keywords: ['keuangan', 'akuntansi', 'pembukuan', 'laporan keuangan'],
      guide: 'Halaman [[Menu Keuangan|finance|placeholder]] disiapkan untuk modul Keuangan & Akuntansi yang sedang dikembangkan terpisah.' }
  ];

  // --- AI Orb Avatar (glowing blinking orange orb, unique SVG filter IDs) ---
  let orbSeq = 0;
  function orbAvatar(size = 'sm') {
    orbSeq += 1;
    const nId = `mvOrbN${orbSeq}`;
    const gId = `mvOrbG${orbSeq}`;
    return `<span class="ai-orb is-${size}" aria-hidden="true"><svg class="ai-orb-noise" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><filter id="${nId}" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter></defs><rect width="100%" height="100%" filter="url(#${nId})" /></svg><svg class="ai-orb-noise" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><filter id="${gId}" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="3.2" numOctaves="1" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter></defs><rect width="100%" height="100%" filter="url(#${gId})" /></svg><span class="ai-orb-shine"></span><span class="ai-orb-shade"></span><span class="ai-orb-eyes"><span class="ai-orb-eye"></span><span class="ai-orb-eye"></span></span></span>`;
  }

  function loadMessages() {
    try {
      const raw = sessionStorage.getItem(CHAT_STORAGE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(-24);
      }
    } catch (e) { /* ignore */ }
    return [{ role: 'ai', text: 'Halo! Saya **Tanya AI Mistyvori**. Anda bisa bertanya, meminta saya **membuka & memandu layar**, atau langsung menyuruh saya **mengisikan data** (misal: *"buat PO 200 pcs Aziza Tunik Hitam dari Konveksi Berkah"*).' }];
  }

  function saveMessages() { try { sessionStorage.setItem(CHAT_STORAGE, JSON.stringify(messages.slice(-24))); } catch (e) { /* ignore */ } }
  function isAgentEnabled() { try { const v = localStorage.getItem(AGENT_STORAGE); return v === null ? true : v === '1'; } catch (e) { return true; } }
  function getKey() { try { return localStorage.getItem(KEY_STORAGE) || ''; } catch (e) { return ''; } }
  function saveKey(k) { try { if (k && k.trim()) localStorage.setItem(KEY_STORAGE, k.trim()); else localStorage.removeItem(KEY_STORAGE); } catch (e) { /* ignore */ } }

  let messages = loadMessages();
  let showKeyBox = false;
  let isLoading = false;
  let liveTrace = [];
  let loadingStartMs = 0;
  let loadingTimerId = null;
  let shimmerIdx = 0;
  let liveTraceOpen = false;
  let activeSpotlightEl = null;
  let activeTourRunId = 0;
  let activeTourReopen = false;

  function setAgentEnabled(on) {
    try { localStorage.setItem(AGENT_STORAGE, on ? '1' : '0'); } catch (e) { /* ignore */ }
    if (!on) stopTour(false);
    renderDrawerHeaderState();
    renderDrawerContent();
    if (window.MistyvoriApp?.showToast) {
      window.MistyvoriApp.showToast(
        on ? 'Pandu Layar AKTIF — AI gerakkan kursor & isi kolom secara visual.' : 'Pandu Layar NONAKTIF — AI tetap bisa mengisi data di belakang layar.',
        'info'
      );
    }
  }

  function esc(str) { return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]); }
  function fmtRp(n) { return 'Rp' + new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0)); }
  function fmt(n) { return new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0)); }
  function getCurrentPage() { return (document.body && document.body.getAttribute && document.body.getAttribute('data-page')) || 'orders'; }
  function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

  function syncSpotlightRect() {
    if (!activeSpotlightEl) return;
    const spot = document.getElementById('ai-agent-spotlight');
    if (!spot || !spot.classList.contains('is-visible')) return;
    const rect = activeSpotlightEl.getBoundingClientRect();
    const pad = 5;
    spot.style.top = `${Math.max(4, rect.top - pad)}px`;
    spot.style.left = `${Math.max(4, rect.left - pad)}px`;
    spot.style.width = `${Math.min(window.innerWidth - 8, rect.width + pad * 2)}px`;
    spot.style.height = `${Math.min(window.innerHeight - 8, rect.height + pad * 2)}px`;
  }

  function addLiveTrace(label) { liveTrace.push(label); updateLoadingRow(); }
  function stopLoadingTimer() { if (loadingTimerId) { clearInterval(loadingTimerId); loadingTimerId = null; } }
  function formatElapsed(ms) {
    const sec = Math.max(0, Math.round(ms / 1000));
    if (sec >= 60) return `${Math.floor(sec / 60)} mnt ${sec % 60} dtk`;
    return `${sec} dtk`;
  }

  function startLoadingTrace(initialStep) {
    liveTrace = initialStep ? [initialStep] : [];
    loadingStartMs = Date.now();
    shimmerIdx = 0;
    liveTraceOpen = false;
    stopLoadingTimer();
    loadingTimerId = setInterval(() => {
      if (!isLoading) { stopLoadingTimer(); return; }
      shimmerIdx = (shimmerIdx + 1) % SHIMMER_TEXTS.length;
      updateLoadingRow();
    }, 1350);
  }

  function updateLoadingRow() {
    const wrap = document.getElementById('ai-live-trace');
    if (!wrap) return;
    const textEl = wrap.querySelector('.ai-shimmer-text');
    const timerEl = wrap.querySelector('.ai-trace-timer');
    const listEl = wrap.querySelector('.ai-trace-list');
    if (textEl) textEl.textContent = SHIMMER_TEXTS[shimmerIdx];
    if (timerEl) timerEl.textContent = formatElapsed(Date.now() - loadingStartMs);
    if (listEl) listEl.innerHTML = liveTrace.map(item => `<div class="ai-trace-item"><span>${esc(item)}</span></div>`).join('');
    wrap.classList.toggle('is-open', liveTraceOpen);
  }

  function toggleTrace(idx) {
    if (idx === 'live') {
      liveTraceOpen = !liveTraceOpen;
      const el = document.getElementById('ai-live-trace');
      if (el) el.classList.toggle('is-open', liveTraceOpen);
      return;
    }
    const m = messages[Number(idx)];
    if (!m) return;
    m.traceOpen = !m.traceOpen;
    saveMessages();
    renderDrawerContent();
  }

  function navigateTo(menu, tab, event) {
    if (event && event.preventDefault) event.preventDefault();
    const targetFile = PAGE_FILES[menu];
    if (!targetFile) return;
    if (getCurrentPage() === menu && window.MistyvoriApp?.switchSubTab) {
      if (tab) window.MistyvoriApp.switchSubTab(tab);
      if (window.innerWidth <= 1024) toggle(false);
      if (window.MistyvoriApp.showToast) window.MistyvoriApp.showToast(`Membuka bagian ${tab || menu}`, 'info');
      return;
    }
    const url = targetFile + (tab ? `?tab=${encodeURIComponent(tab)}` : '');
    if (window.MistyvoriApp?.switchMenu) window.MistyvoriApp.switchMenu(menu, tab);
    else if (typeof window !== 'undefined' && window.location) window.location.href = url;
  }

  function formatAiText(rawText) {
    const tokens = [];
    const ph = i => `__AI_LINK_${i}__`;
    let safe = String(rawText || '').replace(/\[\[([^|\]]+)\|([a-z]+)(?:\|([a-z0-9_]+))?\]\]/gi, (_, label, menu, tab) => {
      const mKey = String(menu || '').toLowerCase();
      const tKey = tab ? String(tab) : '';
      if (!PAGE_FILES[mKey]) return label;
      const href = PAGE_FILES[mKey] + (tKey ? `?tab=${encodeURIComponent(tKey)}` : '');
      const idx = tokens.length;
      tokens.push(`<a href="${esc(href)}" class="ai-nav-link" onclick="window.MistyvoriAI.navigateTo('${esc(mKey)}','${esc(tKey)}',event)">${esc(label)} →</a>`);
      return ph(idx);
    });
    safe = safe.replace(/\[([^\]]+)\]\(([a-z0-9_-]+\.html(?:\?tab=[a-z0-9_]+)?)\)/gi, (_, label, url) => {
      const [fp, qp] = url.split('?');
      const me = Object.entries(PAGE_FILES).find(([, f]) => f.toLowerCase() === fp.toLowerCase());
      const tm = qp ? qp.match(/tab=([a-z0-9_]+)/i) : null;
      const idx = tokens.length;
      tokens.push(me
        ? `<a href="${esc(url)}" class="ai-nav-link" onclick="window.MistyvoriAI.navigateTo('${esc(me[0])}','${esc(tm ? tm[1] : '')}',event)">${esc(label)} →</a>`
        : `<a href="${esc(url)}" class="ai-nav-link">${esc(label)} →</a>`);
      return ph(idx);
    });
    let html = esc(safe).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
    tokens.forEach((lh, i) => { html = html.replace(ph(i), lh); });
    return html;
  }

  function buildContext(state) {
    const ev = state.activeEvent || { sentQty: 0, soldQty: 0, damagedQty: 0, actualReturnQty: 0, name: '-', pic: '-' };
    const aging = state.inventoryAgingCore || [];
    const inbound = state.inboundOrders || [];
    const conf = inbound.filter(o => o.status !== 'Menunggu Barang Datang');
    let minor = 0, mayor = 0;
    conf.forEach(o => (o.defects || []).forEach(d => { if (d.severity === 'Mayor') mayor += (d.qty || 0); else minor += (d.qty || 0); }));
    return {
      currentPage: getCurrentPage(),
      totalOrders: (state.orders || []).length,
      newOrders: (state.orders || []).filter(o => o.status === 'Pesanan Baru').length,
      activeOrderIds: (state.orders || []).filter(o => o.status !== 'Dibatalkan').slice(0, 10).map(o => o.id),
      totalInboundPO: inbound.length,
      finishGoodPcs: conf.reduce((s, o) => s + (o.qcPassedQty || 0), 0),
      minorDefectPcs: minor,
      mayorDefectPcs: mayor,
      totalExchanges: (state.exchanges || []).length,
      totalSkuCatalog: (state.skuList || []).length,
      totalCapital: aging.reduce((s, x) => s + x.stock * x.hpp, 0),
      eventName: ev.name,
      catalogOptions: (state.catalog || []).map(c => `${c.sku}: ${c.name} (${c.color}, ${c.size})`),
      vendorOptions: (state.vendors || []).map(v => `${v.id}: ${v.name}${v.blacklisted ? ' [BLACKLIST]' : ''}`),
      warehouseOptions: (state.warehouses || []).filter(w => w.id !== 'WH-TRN').map(w => `${w.id}: ${w.name.split(' (')[0]} (${w.totalPcs} pcs)`),
      binOptions: (state.bins || []).map(b => b.id)
    };
  }

  function findBestMenuMatch(question) {
    const q = String(question || '').toLowerCase();
    let best = null, bestScore = 0;
    MENU_DIRECTORY.forEach(item => {
      let score = 0;
      item.keywords.forEach(kw => { if (q.includes(kw)) score += kw.length + 5; });
      if (score > bestScore) { bestScore = score; best = item; }
    });
    return bestScore > 0 ? best : null;
  }

  function shouldGuideScreen(question) {
    const q = String(question || '').toLowerCase().trim();
    if (!q || q.length < 4) return false;
    if (/^(hai|halo|hi|hello|pagi|siang|sore|malam|makasih|terima kasih|ok|oke|siap)\b/.test(q)) return false;
    const isTheory = (q.includes('apa itu') || q.includes('apa beda') || q.includes('perbedaan') || q.includes('kenapa') || q.includes('jelaskan') || q.includes('berapa total') || q.includes('hitung ')) &&
      !/(tunjukkan|buka|arahkan|antar|perlihatkan|klik|demo|pandu|gerakkan)/.test(q);
    if (isTheory) return false;
    return /(tunjukkan|tunjuin|buka |bukakan|arahkan|antar|perlihatkan|contohkan|demo|pandu|gerakkan|klik |bawa saya|langsung ke|di mana tempat|dimana tempat|dimana isi|di mana isi)/.test(q);
  }

  function buildLocalTourPlan(matched, question) {
    if (!matched) return null;
    const q = String(question || '').toLowerCase();
    const steps = [{ menu: matched.menu, tab: matched.tab, action: 'open_menu', label: `Buka ${matched.label.split('→')[0].trim()}`, detail: `Mengarahkan Anda ke ${matched.label}` }];
    if (matched.menu === 'inbound' && matched.tab === 'history') {
      steps.push({ menu: 'inbound', tab: 'receive', action: 'open_history', label: 'Klik tombol Riwayat', detail: 'Menampilkan riwayat Edit & Hapus beserta Restore.' });
    } else if (matched.hasInput && /(input|buat|tambah|isi|catat|baru|demo|tunjukkan|pandu|cara)/.test(q)) {
      steps.push({ menu: matched.menu, tab: matched.tab, action: 'click_input', label: 'Klik tombol + Input', detail: `Formulir input ${matched.label} dibuka otomatis.` });
    } else {
      steps.push({ menu: matched.menu, tab: matched.tab, action: 'highlight_table', label: 'Lihat area ini', detail: `Gunakan area ini untuk ${matched.label}.` });
    }
    return steps;
  }

  // Parser lokal cerdas (0 token) untuk perintah isi data bebas + tanya balik jika kurang lengkap
  function parseLocalFillIntent(question, state) {
    const raw = String(question || '').trim();
    const q = raw.toLowerCase();
    const isActionVerb = /(buatkan|buatin|bikin|bikinin|inputkan|input|isikan|isi|tambahkan|tambah|catat|catatkan|pindahkan|transfer|batalkan|batalin|ajukan)/.test(q);
    if (!isActionVerb) return null;
    if (/(bagaimana|gimana|cara|dimana|di mana|tunjukkan|tunjuin|contohkan)/.test(q)) return null;

    const findCatInText = () => {
      let best = null, score = 0;
      (state.catalog || []).forEach(c => {
        let s = 0;
        const namePart = c.name.toLowerCase();
        if (q.includes(c.sku.toLowerCase())) s += 30;
        if (q.includes(namePart)) s += 15;
        if (q.includes(c.color.toLowerCase())) s += 6;
        if (q.includes(c.size.toLowerCase().replace('-', ''))) s += 3;
        if (s > score) { score = s; best = c; }
      });
      return score >= 15 ? best : null;
    };

    const qtyMatch = raw.match(/\b(\d{1,5})\s*(pcs|potong|buah|unit|baju)?\b/i);
    const qty = qtyMatch ? Number(qtyMatch[1]) : 0;

    // 1. Buat PO
    if (/\bpo\b|purchase order|pesanan pembelian/.test(q)) {
      const cat = findCatInText();
      const vendor = (state.vendors || []).find(v => !v.blacklisted && v.name.toLowerCase().split(' ').some(w => w.length > 4 && q.includes(w)));
      if (!qty || !cat) {
        return {
          type: 'clarify',
          text: `Siap, saya bisa langsung buatkan **PO baru**. Supaya tidak salah angka, boleh lengkapi dulu: ${!qty ? '**jumlah pcs**' : ''}${!qty && !cat ? ' dan ' : ''}${!cat ? '**nama produk/varian**' : ''}?`,
          suggestions: [
            'Buatkan PO 200 pcs Aziza Tunik Hitam dari Konveksi Berkah',
            'Buatkan PO 150 pcs Lana Dress Sage dari CV Rapi Jahit'
          ]
        };
      }
      return {
        type: 'fill', action: 'create_po',
        fields: { vendorName: vendor ? vendor.name : '', catalogSku: cat.sku, qty },
        text: `Siap! Saya proses pembuatan PO **${fmt(qty)} pcs ${cat.name} (${cat.color} · ${cat.size})**${vendor ? ` dari **${vendor.name}**` : ''}.`
      };
    }

    // 2. Tambah Vendor
    if (/vendor|konveksi|pemasok/.test(q) && /(tambah|tambahkan|daftar|input|baru)/.test(q)) {
      const phoneM = raw.match(/(08\d[\d\s-]{7,13})/);
      const nameM = raw.match(/(?:vendor|konveksi|pemasok)(?:\s+baru)?\s+([A-Za-z0-9 .&-]+?)(?=\s+(?:di|kota|alamat|hp|telp|no|nomor|08)|$)/i);
      const vName = nameM ? nameM[1].trim() : '';
      if (!vName || vName.length < 3) {
        return {
          type: 'clarify',
          text: 'Boleh sebutkan **nama vendor/konveksi** dan **nomor HP aktif** yang ingin ditambahkan?',
          suggestions: ['Tambah vendor CV Melati Jaya Bandung 081234567890', 'Tambah vendor Konveksi Mandiri Garut 081399887766']
        };
      }
      return {
        type: 'fill', action: 'add_vendor',
        fields: { name: vName, phone: phoneM ? phoneM[1].trim() : '0812-0000-0000', city: q.includes('garut') ? 'Garut' : (q.includes('cimahi') ? 'Cimahi' : 'Bandung') },
        text: `Siap! Saya daftarkan vendor baru **${vName}**.`
      };
    }

    // 3. Input Pesanan Manual
    if (/pesanan|order/.test(q) && !/batal/.test(q)) {
      const cat = findCatInText();
      const ch = ['Shopee', 'TikTok Shop', 'Tokopedia', 'WhatsApp', 'Instagram', 'Website', 'Toko Offline'].find(c => q.includes(c.toLowerCase().split(' ')[0])) || 'WhatsApp';
      const custM = raw.match(/(?:atas nama|pembeli|buyer|customer|nama)\s+([A-Za-z .]+?)(?=\s+(?:dari|via|beli|pesan|produk|channel|whatsapp|shopee|tiktok|tokopedia|instagram|website|\d)|$)/i);
      const customer = custM ? custM[1].trim() : '';
      if (!customer || !cat) {
        return {
          type: 'clarify',
          text: `Saya bisa langsung isikan **pesanan baru**! Mohon sebutkan ${!customer ? '**nama pembeli**' : ''}${!customer && !cat ? ' dan ' : ''}${!cat ? '**produk yang dibeli**' : ''}.`,
          suggestions: [
            'Input pesanan atas nama Rani dari WhatsApp beli Lana Dress Sage 2 pcs',
            'Input pesanan atas nama Budi via Shopee beli Aziza Tunik Hitam 1 pcs'
          ]
        };
      }
      return {
        type: 'fill', action: 'create_order',
        fields: { customer, channel: ch, sku: cat.sku, qty: qty || 1 },
        text: `Siap! Saya catat pesanan atas nama **${customer}** (${ch}) — **${qty || 1} pcs ${cat.name}**.`
      };
    }

    return null;
  }

  function answerLocally(question, state) {
    const q = String(question || '').toLowerCase();
    const ctx = buildContext(state);
    const isHowOrWhere = q.includes('cara') || q.includes('dimana') || q.includes('di mana') || q.includes('tempat') || q.includes('menu');

    if ((q.includes('berapa') || q.includes('total') || (q.includes('cek') && !isHowOrWhere)) && (q.includes('modal') || q.includes('tertahan') || q.includes('90'))) {
      return { text: `Total modal tertahan saat ini **${fmtRp(ctx.totalCapital)}**.\nLihat rinciannya di [[Analisis Stok → Modal Stok|intelligence|capital]].`, guideMatch: null };
    }
    if ((q.includes('berapa') || q.includes('total') || q.includes('ringkasan')) && !isHowOrWhere && !q.includes('cacat') && !q.includes('defect') && !q.includes('reject') && (q.includes('gudang') || q.includes('finish') || q.includes('minor'))) {
      return {
        text: `Ringkasan **Gudang Masuk** saat ini:\n• Total Barang Gudang: **${fmt(ctx.finishGoodPcs + ctx.minorDefectPcs)} pcs**\n• Finish Good (Lolos QC): **${fmt(ctx.finishGoodPcs)} pcs**\n• Barang Minor: **${fmt(ctx.minorDefectPcs)} pcs**\n• Cacat Mayor (Retur): **${fmt(ctx.mayorDefectPcs)} pcs**\n\nBuka [[Gudang & Event|multiwh|transfer]] atau [[Daftar Finish Good|multiwh|wh_finish_items]].`,
        guideMatch: null
      };
    }
    if (q.includes('ganti peran') || q.includes('peran') || q.includes('role') || q.includes('akses')) {
      return { text: 'Klik tombol **OW · PN · GD** di pojok kanan atas (atau kartu peran kiri bawah sidebar) untuk berpindah peran divisi.', guideMatch: null };
    }
    const matched = findBestMenuMatch(q);
    if (matched) return { text: matched.guide, guideMatch: matched };
    const tipLine = getKey() ? '' : '\n\n*Tip: Klik ikon kunci (🔑) untuk mengaktifkan **Gemini AI** agar bisa mengisi data & tanya jawab bebas.*';
    return {
      text: `Ringkasan Mistyvori saat ini:\n• Pesanan baru: **${ctx.newOrders}** dari ${ctx.totalOrders}\n• Inbound PO: **${ctx.totalInboundPO} PO** (Finish Good: **${fmt(ctx.finishGoodPcs)}**, Minor: **${fmt(ctx.minorDefectPcs)}**, Mayor: **${fmt(ctx.mayorDefectPcs)}**)\n• Modal tertahan: **${fmtRp(ctx.totalCapital)}**\n\nPintasan cepat: [[Pesanan|orders|process]] [[Inbound → Buat PO|inbound|create_po]] [[Gudang & Event|multiwh|transfer]] [[Kasir (POS)|pos|pos]]${tipLine}`,
      guideMatch: null
    };
  }

  function buildSystemPrompt(state, agentOn) {
    const ctx = buildContext(state);
    const routesList = MENU_DIRECTORY.map(m => `- [[${m.label}|${m.menu}|${m.tab}]]`).join('\n');
    const guideRule = agentOn
      ? `- \`guide_screen\`: HANYA jika user minta ditunjukkan/dibuka/didemokan langkah menu (TIDAK mengisi data).\n- Panel chat otomatis ditutup saat kursor bergerak lalu dibuka lagi setelah selesai.`
      : `- Pandu Layar sedang NONAKTIF: jangan panggil \`guide_screen\`. Namun kamu TETAP BISA memanggil \`fill_action\` (berjalan otomatis di belakang layar tanpa menggerakkan kursor!) dan \`ask_clarification\`.`;

    return `Kamu adalah asisten AI resmi **Mistyvori Retail** (Omnichannel, Kasir POS, Gudang).
Aturan utama:
1. Jawab bahasa Indonesia yang ramah, ringkas, dan jelas untuk orang awam.
2. Setiap menyebut menu/halaman, WAJIB gunakan link: [[Nama Link|menuKey|tabKey]]
3. Daftar menu resmi:
${routesList}
4. Penggunaan tool (hemat token — cukup 1 panggilan):
- \`fill_action\`: Jika user meminta mengisi/membuat/mencatat/membatalkan/memindahkan data DAN data wajibnya jelas (jumlah pcs, produk, nama pembeli/vendor). Cocokkan nama produk/vendor/gudang ke daftar aktual di bawah!
- \`ask_clarification\`: Jika user ingin mengisi/melakukan aksi TAPI data wajib kurang atau ambigu (contoh: "buatin PO Aziza Tunik" tanpa jumlah pcs, atau tidak jelas mau PO/Pesanan/Transfer). JANGAN mengarang angka — tanya balik dengan 2–3 pilihan saran konkret!
${guideRule}
- Untuk sapaan, teori, atau ringkasan angka sederhana, balas teks biasa saja (tanpa memanggil tool).

Data aktual & pilihan resmi dropdown saat ini (JSON):
${JSON.stringify(ctx)}

Alur penting Mistyvori:
- Inbound: Buat PO dulu → Terima & QC (Minor otomatis masuk Gudang Masuk, Mayor otomatis masuk Retur & Tukar).
- Retur & Tukar: maks. 2 hari, wajib video unboxing, tarif Rp25k (size), Rp30k (warna), Rp35k (model).`;
  }

  function buildTools(agentOn) {
    const tools = [
      {
        type: 'function',
        name: 'fill_action',
        description: 'Isi dan simpan formulir Mistyvori secara otomatis (visual dengan kursor jika Pandu Layar ON, atau langsung di belakang layar jika OFF). Gunakan hanya jika data wajib sudah lengkap.',
        parameters: {
          type: 'object',
          properties: {
            action: {
              type: 'string',
              enum: ['create_po', 'create_order', 'add_vendor', 'cancel_order', 'create_transfer', 'assign_bin', 'create_exchange'],
              description: 'Jenis formulir yang akan diisi'
            },
            reply: { type: 'string', description: 'Kalimat konfirmasi singkat bahasa Indonesia' },
            fields: {
              type: 'object',
              description: 'Nilai isian sesuai aksi. create_po: vendorName, catalogSku/productName, qty, collection. create_order: customer, channel, sku/productName, qty, courier. add_vendor: name, city, specialty, address, phone. cancel_order: orderId, reason. create_transfer: fromLocation, toLocation, sku/productName, qty. assign_bin: binId, sku/productName, qty. create_exchange: customer, channel, exchangeType, sku/productName, qty.',
              properties: {
                vendorName: { type: 'string' },
                vendorId: { type: 'string' },
                catalogSku: { type: 'string' },
                sku: { type: 'string' },
                productName: { type: 'string' },
                qty: { type: 'number' },
                collection: { type: 'string' },
                customer: { type: 'string' },
                channel: { type: 'string' },
                courier: { type: 'string' },
                name: { type: 'string' },
                city: { type: 'string' },
                specialty: { type: 'string' },
                address: { type: 'string' },
                phone: { type: 'string' },
                orderId: { type: 'string' },
                reason: { type: 'string' },
                fromLocation: { type: 'string' },
                toLocation: { type: 'string' },
                binId: { type: 'string' },
                exchangeType: { type: 'string' }
              }
            }
          },
          required: ['action', 'reply', 'fields']
        }
      },
      {
        type: 'function',
        name: 'ask_clarification',
        description: 'Tanyakan balik kepada pengguna jika perintah isi/aksi kurang lengkap atau ambigu. Berikan 2-3 saran teks siap klik.',
        parameters: {
          type: 'object',
          properties: {
            question: { type: 'string', description: 'Pertanyaan klarifikasi singkat & ramah' },
            suggestions: { type: 'array', items: { type: 'string' }, description: '2-3 contoh kalimat lengkap siap klik' }
          },
          required: ['question']
        }
      }
    ];

    if (agentOn) {
      tools.push({
        type: 'function',
        name: 'guide_screen',
        description: 'Gerakkan kursor virtual untuk menunjukkan lokasi menu/tombol di layar (tanpa mengisi/menyimpan data). Gunakan hanya saat diminta menunjukkan/membuka/mendemokan menu.',
        parameters: {
          type: 'object',
          properties: {
            reply: { type: 'string', description: 'Jawaban singkat + [[Label|menu|tab]]' },
            steps: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  menu: { type: 'string' },
                  tab: { type: 'string' },
                  action: { type: 'string', enum: ['open_menu', 'click_input', 'highlight_table', 'highlight_card', 'open_history'] },
                  label: { type: 'string' },
                  detail: { type: 'string' }
                },
                required: ['menu', 'action', 'label']
              }
            }
          },
          required: ['reply', 'steps']
        }
      });
    }
    return tools;
  }

  function extractApiError(status, rawText) {
    try {
      const p = JSON.parse(rawText || '{}');
      const msg = p?.error?.message || '';
      if (status === 503) return 'Server Gemini sedang sibuk sementara (503).';
      if (status === 429) return 'Kuota permintaan menit ini penuh (429). Tunggu sebentar lalu coba lagi.';
      if (msg.toLowerCase().includes('api key')) return 'API Key Gemini tidak valid atau nonaktif.';
      return `HTTP ${status}${msg ? ' — ' + msg.slice(0, 140) : ''}`;
    } catch (e) {
      return `HTTP ${status}${rawText ? ' — ' + rawText.slice(0, 120) : ''}`;
    }
  }

  function sanitizeSteps(rawSteps) {
    if (!Array.isArray(rawSteps)) return [];
    const allowed = ['open_menu', 'click_input', 'highlight_table', 'highlight_card', 'open_history'];
    return rawSteps
      .filter(s => s && s.menu && PAGE_FILES[String(s.menu).toLowerCase()])
      .slice(0, 4)
      .map(s => ({
        menu: String(s.menu).toLowerCase(),
        tab: s.tab ? String(s.tab) : '',
        action: allowed.includes(s.action) ? s.action : 'open_menu',
        label: String(s.label || 'Arahkan ke sini').slice(0, 48),
        detail: String(s.detail || s.label || '').slice(0, 140)
      }));
  }

  async function callGemini(question, state, agentOn) {
    const key = getKey();
    if (!key) {
      addLiveTrace('Mode Lokal aktif (tanpa API Key)');
      const fillIntent = parseLocalFillIntent(question, state);
      if (fillIntent && fillIntent.type === 'clarify') {
        addLiveTrace('Data belum lengkap — bertanya balik untuk klarifikasi');
        return { text: fillIntent.text, clarifySuggestions: fillIntent.suggestions, source: 'Asisten Lokal (Klarifikasi)' };
      }
      if (fillIntent && fillIntent.type === 'fill') {
        addLiveTrace(`Menyiapkan aksi otomatis: ${fillIntent.action}`);
        return { text: fillIntent.text, fillCommand: { action: fillIntent.action, fields: fillIntent.fields }, source: 'Asisten Lokal (Aksi Otomatis)' };
      }
      const localRes = answerLocally(question, state);
      const wantGuide = agentOn && shouldGuideScreen(question) && localRes.guideMatch;
      const tourSteps = wantGuide ? buildLocalTourPlan(localRes.guideMatch, question) : null;
      addLiveTrace(tourSteps ? `Menyusun ${tourSteps.length} langkah kursor virtual` : 'Menjawab langsung tanpa menggerakkan layar');
      return {
        text: localRes.text,
        source: 'Asisten Lokal (Gratis · Tanpa API Key)',
        tourSteps,
        replayMatch: localRes.guideMatch ? { menu: localRes.guideMatch.menu, tab: localRes.guideMatch.tab, label: localRes.guideMatch.label, hasInput: !!localRes.guideMatch.hasInput } : null
      };
    }

    const recentTurns = messages.slice(-6, -1).map(m => `${m.role === 'user' ? 'Pengguna' : 'Asisten'}: ${m.text}`).join('\n');
    const userInput = recentTurns ? `Riwayat percakapan terakhir:\n${recentTurns}\n\nPertanyaan/perintah pengguna: ${question}` : question;
    const bodyBase = { system_instruction: buildSystemPrompt(state, agentOn), input: userInput, tools: buildTools(agentOn) };

    let lastErr = null;
    for (let mIdx = 0; mIdx < MODELS.length; mIdx++) {
      const activeModel = MODELS[mIdx];
      addLiveTrace(mIdx === 0 ? `Memanggil Gemini AI (${activeModel})` : `Pindah ke model cadangan (${activeModel})`);
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: activeModel, ...bodyBase })
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        lastErr = new Error(extractApiError(res.status, errText));
        if ([429, 500, 502, 503, 504, 404].includes(res.status) && mIdx < MODELS.length - 1) {
          addLiveTrace(`Model ${activeModel} sibuk (${res.status}), mencoba cadangan...`);
          continue;
        }
        throw lastErr;
      }

      const data = await res.json();
      const listSources = [];
      if (Array.isArray(data.steps)) listSources.push(...data.steps);
      if (Array.isArray(data.outputs)) listSources.push(...data.outputs);

      for (const item of listSources) {
        if (!item || item.type !== 'function_call') continue;
        const args = typeof item.arguments === 'string' ? (() => { try { return JSON.parse(item.arguments); } catch (e) { return {}; } })() : (item.arguments || {});
        if (item.name === 'fill_action' && args.action) {
          addLiveTrace(`Gemini memilih aksi isi data: ${args.action}`);
          return {
            text: String(args.reply || 'Siap, saya proses sekarang.'),
            fillCommand: { action: String(args.action), fields: args.fields || {} },
            source: `Gemini AI (${activeModel}) · Aksi Otomatis`
          };
        }
        if (item.name === 'ask_clarification' && args.question) {
          addLiveTrace('Data belum lengkap — meminta klarifikasi dulu');
          return {
            text: String(args.question),
            clarifySuggestions: Array.isArray(args.suggestions) ? args.suggestions.slice(0, 3) : [],
            source: `Gemini AI (${activeModel}) · Klarifikasi`
          };
        }
        if (item.name === 'guide_screen') {
          const safeSteps = sanitizeSteps(args.steps);
          addLiveTrace(`Gemini memilih Pandu Layar (${safeSteps.length} langkah)`);
          return {
            text: String(args.reply || 'Baik, saya arahkan langsung di layar.'),
            tourSteps: safeSteps.length ? safeSteps : null,
            source: `Gemini AI (${activeModel}) · Pandu Layar`
          };
        }
      }

      let reply = data.output_text || '';
      if (!reply && Array.isArray(data.steps)) {
        for (let i = data.steps.length - 1; i >= 0; i--) {
          const s = data.steps[i];
          if (s.type === 'model_output' && Array.isArray(s.content)) {
            const tp = s.content.filter(c => c.type === 'text' && c.text).map(c => c.text);
            if (tp.length) { reply = tp.join('\n'); break; }
          }
        }
      }
      if (!reply && Array.isArray(data.outputs)) {
        const tp = data.outputs.filter(o => o.type === 'text' && o.text).map(o => o.text);
        if (tp.length) reply = tp.join('\n');
      }

      const autoMatch = findBestMenuMatch(question);
      if (reply && !reply.includes('[[') && !reply.includes('.html') && autoMatch) {
        reply += `\n\nPintasan langsung: [[Buka ${autoMatch.label}|${autoMatch.menu}|${autoMatch.tab}]]`;
        addLiveTrace('Menambahkan link pintasan menu otomatis');
      }
      const tourSteps = (agentOn && shouldGuideScreen(question) && autoMatch) ? buildLocalTourPlan(autoMatch, question) : null;
      addLiveTrace(tourSteps ? 'Menyusun langkah kursor otomatis' : 'Jawaban teks biasa (layar tetap tenang)');
      return {
        text: reply || 'Tidak ada teks balasan dari Gemini.',
        source: `Gemini AI (${activeModel})`,
        tourSteps,
        replayMatch: autoMatch ? { menu: autoMatch.menu, tab: autoMatch.tab, label: autoMatch.label, hasInput: !!autoMatch.hasInput } : null
      };
    }

    throw lastErr || new Error('Semua model Gemini sedang sibuk sementara.');
  }

  // =========================================================================
  // AGENT VISUAL OVERLAY + AUTO-HIDE / AUTO-REOPEN DRAWER + VISUAL AUTO-FILL
  // =========================================================================
  function ensureAgentOverlay() {
    if (!document.body) return null;
    let spot = document.getElementById('ai-agent-spotlight');
    let cur = document.getElementById('ai-agent-cursor');
    let hud = document.getElementById('ai-agent-hud');
    if (!spot) { spot = document.createElement('div'); spot.id = 'ai-agent-spotlight'; spot.className = 'ai-agent-spotlight'; document.body.appendChild(spot); }
    if (!cur) {
      cur = document.createElement('div'); cur.id = 'ai-agent-cursor'; cur.className = 'ai-agent-cursor';
      cur.innerHTML = `<svg class="ai-agent-cursor-arrow" width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 3L20 11.2L12.6 13.4L10.2 21L4 3Z" fill="#141414" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/></svg><div class="ai-agent-cursor-pill">${orbAvatar('xs')}<span id="ai-agent-cursor-label">Memandu layar...</span></div>`;
      document.body.appendChild(cur);
    }
    if (!hud) {
      hud = document.createElement('div'); hud.id = 'ai-agent-hud'; hud.className = 'ai-agent-hud';
      hud.innerHTML = `${orbAvatar('sm')}<div class="ai-agent-hud-text" id="ai-agent-hud-text">AI sedang bekerja...</div><button type="button" class="ai-agent-hud-stop" onclick="window.MistyvoriAI.stopTour()">Hentikan</button>`;
      document.body.appendChild(hud);
    }
    return { spot, cur, hud };
  }

  function savePendingTour(p) { try { if (p) sessionStorage.setItem(TOUR_STORAGE, JSON.stringify(p)); else sessionStorage.removeItem(TOUR_STORAGE); } catch (e) { /* ignore */ } }
  function loadPendingTour() { try { const r = sessionStorage.getItem(TOUR_STORAGE); return r ? JSON.parse(r) : null; } catch (e) { return null; } }

  function spawnRipple(x, y) {
    if (!document.body || !document.createElement) return;
    const r = document.createElement('div');
    r.className = 'ai-click-ripple'; r.style.left = `${x}px`; r.style.top = `${y}px`;
    document.body.appendChild(r);
    setTimeout(() => { if (r.parentNode) r.parentNode.removeChild(r); }, 600);
  }

  function hideAgentVisuals() {
    activeSpotlightEl = null;
    document.querySelectorAll?.('.ai-field-glow').forEach(el => el.classList.remove('ai-field-glow'));
    const spot = document.getElementById('ai-agent-spotlight');
    const cur = document.getElementById('ai-agent-cursor');
    const hud = document.getElementById('ai-agent-hud');
    if (spot) spot.classList.remove('is-visible');
    if (cur) cur.classList.remove('is-visible', 'is-clicking');
    if (hud) hud.classList.remove('is-visible');
  }

  function stopTour(reopen = true) {
    const shouldReopen = reopen && activeTourReopen;
    activeTourRunId += 1;
    activeTourReopen = false;
    savePendingTour(null);
    hideAgentVisuals();
    if (shouldReopen) toggle(true);
  }

  function findVisibleEl(selectors) {
    if (!document.querySelectorAll) return null;
    for (const sel of selectors) {
      for (const el of document.querySelectorAll(sel)) {
        const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : { width: 0, height: 0 };
        if (rect.width > 0 && rect.height > 0) return el;
      }
    }
    return null;
  }

  async function moveCursorToElement(el, labelText, hudText, shouldClick, runId) {
    const ov = ensureAgentOverlay();
    if (!ov || !el || runId !== activeTourRunId) return;
    try { if (el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' }); } catch (e) { /* ignore */ }
    await sleep(220);
    if (runId !== activeTourRunId) return;

    const rect = el.getBoundingClientRect();
    activeSpotlightEl = el;
    const pad = 5;
    const wasVisible = ov.spot.classList.contains('is-visible');
    if (!wasVisible) ov.spot.classList.add('is-snap');
    ov.spot.style.top = `${Math.max(4, rect.top - pad)}px`;
    ov.spot.style.left = `${Math.max(4, rect.left - pad)}px`;
    ov.spot.style.width = `${Math.min(window.innerWidth - 8, rect.width + pad * 2)}px`;
    ov.spot.style.height = `${Math.min(window.innerHeight - 8, rect.height + pad * 2)}px`;
    if (!wasVisible) { void ov.spot.offsetWidth; ov.spot.classList.remove('is-snap'); }
    ov.spot.classList.add('is-visible');

    const lblEl = document.getElementById('ai-agent-cursor-label');
    const hudEl = document.getElementById('ai-agent-hud-text');
    if (lblEl) lblEl.textContent = labelText;
    if (hudEl) hudEl.innerHTML = hudText;
    ov.hud.classList.add('is-visible');

    const cx = Math.min(window.innerWidth - 34, Math.max(12, rect.left + rect.width * 0.5));
    const cy = Math.min(window.innerHeight - 34, Math.max(12, rect.top + rect.height * 0.5));
    const flipLeft = cx > window.innerWidth - 230;
    ov.cur.classList.toggle('is-flip-left', flipLeft);
    const tx = flipLeft ? Math.max(12, cx - (ov.cur.offsetWidth || 180) + 18) : cx;
    ov.cur.classList.add('is-visible');
    ov.cur.style.transform = `translate(${tx}px, ${cy}px)`;

    await sleep(680);
    if (runId !== activeTourRunId) return;
    if (shouldClick) {
      ov.cur.classList.add('is-clicking');
      spawnRipple(cx, cy);
      await sleep(160);
      ov.cur.classList.remove('is-clicking');
      await sleep(130);
    }
  }

  function finishAndReopen(runId, msgObj) {
    if (runId !== activeTourRunId) return;
    const shouldReopen = activeTourReopen;
    activeTourReopen = false;
    savePendingTour(null);
    hideAgentVisuals();
    if (msgObj) {
      messages.push(msgObj);
      saveMessages();
    }
    if (shouldReopen) {
      toggle(true);
    } else {
      renderDrawerContent();
    }
  }

  async function runTour(steps, startIdx = 0, totalCount = null, reopenDrawer = true) {
    if (!isAgentEnabled()) return;
    const list = sanitizeSteps(steps);
    if (!list.length) return;
    const total = totalCount || list.length;
    const runId = ++activeTourRunId;
    activeTourReopen = reopenDrawer;

    // Selalu tutup panel kanan Tanya AI selama kursor bergerak supaya layar 100% lega!
    toggle(false);
    await sleep(220);

    for (let i = startIdx; i < list.length; i++) {
      if (runId !== activeTourRunId) return;
      const step = list[i];
      const badge = `<span class="ai-agent-hud-step">Langkah ${i + 1}/${total}</span> ${esc(step.detail || step.label)}`;
      if (getCurrentPage() !== step.menu) {
        const navBtn = findVisibleEl([`a[data-nav="${step.menu}"]`, `[data-mobile-nav="${step.menu}"]`]);
        if (navBtn) await moveCursorToElement(navBtn, step.label, badge, true, runId);
        if (runId !== activeTourRunId) return;
        const nextIdx = (step.action === 'open_menu' && step.tab) ? i : i + 1;
        savePendingTour({ kind: 'guide', steps: list, idx: nextIdx, total, reopenDrawer, ts: Date.now() });
        window.location.href = PAGE_FILES[step.menu] + (step.tab ? `?tab=${encodeURIComponent(step.tab)}` : '');
        return;
      }

      if (step.action === 'open_menu' && step.tab) {
        const tabBtn = findVisibleEl([`button[onclick*="switchSubTab('${step.tab}')"]`]);
        if (tabBtn) {
          const active = tabBtn.classList && tabBtn.classList.contains('is-active');
          await moveCursorToElement(tabBtn, step.label, badge, !active, runId);
          if (!active && window.MistyvoriApp?.switchSubTab) { window.MistyvoriApp.switchSubTab(step.tab); await sleep(300); }
        } else if (window.MistyvoriApp?.switchSubTab) { window.MistyvoriApp.switchSubTab(step.tab); await sleep(260); }
        continue;
      }

      const selMap = {
        click_input: ['.panel-toggle-btn', 'button[onclick*="openEditInboundModal"]'],
        open_history: [`button[onclick*="switchSubTab('history')"]`],
        highlight_card: ['.sim-card', '.kpi-card', '.card'],
        highlight_table: ['.table-wrap', '.data-table', '.card']
      };
      const el = findVisibleEl(selMap[step.action] || selMap.highlight_table);
      if (el) {
        const doClick = step.action === 'click_input' || step.action === 'open_history';
        await moveCursorToElement(el, step.label, badge, doClick, runId);
        if (runId !== activeTourRunId) return;
        if (doClick && typeof el.click === 'function') {
          el.click();
          await sleep(340);
          if (step.action === 'click_input') {
            const fEl = findVisibleEl(['.input-panel:not(.is-collapsed) form', '.input-panel:not(.is-collapsed)']);
            if (fEl) { await moveCursorToElement(fEl, 'Formulir siap diisi', `<span class="ai-agent-hud-step">Selesai</span> Silakan isi data di formulir ini.`, false, runId); await sleep(1200); }
          }
        } else { await sleep(1100); }
      }
    }

    finishAndReopen(runId, null);
    if (window.MistyvoriApp?.showToast) window.MistyvoriApp.showToast('Panduan layar selesai!', 'info');
  }

  // Visual Auto-Fill Engine: buka halaman → tutup chat → klik + Input → isi kolom → klik Simpan → buka chat lagi!
  async function runVisualFillTour(fillCmd, reopenDrawer = true) {
    if (!window.MistyvoriApp?.aiResolveFormFields) return;
    const resolved = window.MistyvoriApp.aiResolveFormFields(fillCmd.action, fillCmd.fields || {});
    if (!resolved) {
      finishAndReopen(activeTourRunId, { role: 'ai', text: 'Maaf, jenis formulir tersebut belum didukung otomatis.' });
      return;
    }

    const runId = ++activeTourRunId;
    activeTourReopen = reopenDrawer;
    toggle(false);
    await sleep(220);

    // 1. Pindah halaman jika belum di halaman tujuan
    if (getCurrentPage() !== resolved.menu) {
      const navBtn = findVisibleEl([`a[data-nav="${resolved.menu}"]`, `[data-mobile-nav="${resolved.menu}"]`]);
      if (navBtn) await moveCursorToElement(navBtn, `Buka ${resolved.menu}`, `<span class="ai-agent-hud-step">Aksi 1/4</span> Membuka halaman tujuan...`, true, runId);
      if (runId !== activeTourRunId) return;
      savePendingTour({ kind: 'fill', fillCmd, reopenDrawer, ts: Date.now() });
      window.location.href = PAGE_FILES[resolved.menu] + (resolved.tab ? `?tab=${encodeURIComponent(resolved.tab)}` : '');
      return;
    }

    // 2. Pastikan sub-tab benar
    if (resolved.tab) {
      const tabBtn = findVisibleEl([`button[onclick*="switchSubTab('${resolved.tab}')"]`]);
      if (tabBtn && !(tabBtn.classList && tabBtn.classList.contains('is-active'))) {
        await moveCursorToElement(tabBtn, `Pilih tab ${resolved.tab}`, `<span class="ai-agent-hud-step">Aksi 2/4</span> Membuka bagian formulir...`, true, runId);
        if (window.MistyvoriApp.switchSubTab) window.MistyvoriApp.switchSubTab(resolved.tab);
        await sleep(340);
      }
    }

    // 3. Buka panel formulir (+ Input) jika sedang terlipat
    const openForm = findVisibleEl(['.input-panel:not(.is-collapsed) form']);
    if (!openForm) {
      const inpBtn = findVisibleEl(['.panel-toggle-btn']);
      if (inpBtn) {
        await moveCursorToElement(inpBtn, 'Klik tombol + Input', `<span class="ai-agent-hud-step">Aksi 2/4</span> Membuka formulir otomatis...`, true, runId);
        if (runId !== activeTourRunId) return;
        inpBtn.click();
        await sleep(340);
      }
    }

    // 4. Isi kolom/dropdown satu per satu secara visual!
    const form = findVisibleEl(['.input-panel:not(.is-collapsed) form', '.input-panel form']);
    let result = null;
    if (form) {
      const entries = Object.entries(resolved.domFields || {});
      for (let i = 0; i < entries.length; i++) {
        if (runId !== activeTourRunId) return;
        const [fieldName, fieldVal] = entries[i];
        if (fieldVal === '' || fieldVal === null || fieldVal === undefined) continue;
        const el = form.querySelector(`[name="${fieldName}"]`);
        if (!el) continue;
        await moveCursorToElement(el, `Mengisi ${fieldName}...`, `<span class="ai-agent-hud-step">Aksi 3/4</span> Mengisi kolom <strong>${esc(fieldName)}</strong>`, false, runId);
        el.classList.add('ai-field-glow');
        el.value = String(fieldVal);
        try {
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        } catch (e) { /* ignore */ }
        await sleep(420);
        el.classList.remove('ai-field-glow');
      }

      // 5. Klik tombol Submit / Simpan (eksekusi lewat handler resmi aplikasi)
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        await moveCursorToElement(submitBtn, 'Klik Simpan!', `<span class="ai-agent-hud-step">Aksi 4/4</span> Menyimpan data otomatis...`, true, runId);
        if (runId !== activeTourRunId) return;
      }
      result = window.MistyvoriApp.aiExecuteAction(fillCmd.action, fillCmd.fields || {});
      await sleep(500);
    } else {
      result = window.MistyvoriApp.aiExecuteAction(fillCmd.action, fillCmd.fields || {});
    }

    if (result && result.ok) {
      finishAndReopen(runId, {
        role: 'ai',
        text: `✅ **Selesai!** ${result.summary}`,
        actionCard: { mode: 'visual', ...result },
        source: 'Tersimpan Otomatis (Pandu Layar)'
      });
    } else {
      finishAndReopen(runId, {
        role: 'ai',
        text: `⚠️ Belum berhasil disimpan: ${(result && result.error) || 'Data belum valid.'}`,
        source: 'Peringatan Validasi'
      });
    }
  }

  function resumePendingTour() {
    const p = loadPendingTour();
    if (!p) return;
    if (Date.now() - (p.ts || 0) > 120000 || !isAgentEnabled()) { savePendingTour(null); return; }
    savePendingTour(null);
    if (p.kind === 'fill' && p.fillCmd) {
      runVisualFillTour(p.fillCmd, p.reopenDrawer !== false);
    } else if (Array.isArray(p.steps)) {
      runTour(p.steps, p.idx || 0, p.total || p.steps.length, p.reopenDrawer !== false);
    }
  }

  function replayMenuGuide(menu, tab, label, hasInput) {
    if (!isAgentEnabled()) setAgentEnabled(true);
    const plan = buildLocalTourPlan({ menu, tab, label: label || menu, hasInput: !!hasInput }, hasInput ? 'demo input' : 'buka');
    if (plan) runTour(plan, 0, plan.length, true);
  }

  function renderDrawerHeaderState() {
    const statusEl = document.getElementById('ai-mode-badge');
    const sw = document.getElementById('ai-agent-switch');
    const sub = document.getElementById('ai-agent-toggle-sub');
    const hasKey = !!getKey();
    const agentOn = isAgentEnabled();
    if (statusEl) { statusEl.textContent = hasKey ? 'Gemini Aktif' : 'Mode Lokal + Link'; statusEl.className = hasKey ? 'badge badge-green' : 'badge badge-neutral'; }
    if (sw) { sw.classList.toggle('is-on', agentOn); sw.setAttribute('aria-checked', agentOn ? 'true' : 'false'); }
    if (sub) sub.textContent = agentOn ? 'Aktif — kursor bergerak & panel tertutup sementara' : 'Nonaktif — isi data otomatis di belakang layar';
  }

  function renderDrawerContent() {
    const body = document.getElementById('ai-drawer-body');
    const keyArea = document.getElementById('ai-key-box');
    renderDrawerHeaderState();
    if (keyArea) {
      keyArea.style.display = showKeyBox ? 'block' : 'none';
      const inp = document.getElementById('ai-api-key-input');
      if (inp && showKeyBox) inp.value = getKey();
    }
    if (!body) return;

    const agentOn = isAgentEnabled();
    const parts = messages.map((m, idx) => {
      if (m.role === 'user') return `<div class="ai-msg is-user"><div class="ai-msg-text">${esc(m.text).replace(/\n/g, '<br>')}</div></div>`;

      const traceHtml = (Array.isArray(m.trace) && m.trace.length > 0) ? `
        <div class="ai-trace-wrap ${m.traceOpen ? 'is-open' : ''}">
          <button type="button" class="ai-trace-head" onclick="window.MistyvoriAI.toggleTrace(${idx})">
            <span class="ai-dots-grid"><span></span><span></span><span></span><span></span></span>
            <span>Selesai · ${esc(m.elapsedText || '1 dtk')}</span>
            <span class="ai-trace-chevron">›</span>
          </button>
          <div class="ai-trace-list">${m.trace.map(t => `<div class="ai-trace-item"><span>${esc(t)}</span></div>`).join('')}</div>
        </div>` : '';

      const actionCardHtml = m.actionCard ? `
        <div class="ai-action-card">
          <div class="ai-action-card-head">
            <span>✓ ${m.actionCard.mode === 'background' ? 'Tersimpan di Belakang Layar' : 'Tersimpan Otomatis'}</span>
            <span class="badge badge-green" style="font-size:9.5px;padding:1px 7px">${esc(m.actionCard.recordId || 'OK')}</span>
          </div>
          ${(m.actionCard.details || []).map(([k, v]) => `<div class="ai-action-kv"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}
          <div style="margin-top:7px">
            <a href="${esc(PAGE_FILES[m.actionCard.menu] || 'index.html')}${m.actionCard.tab ? `?tab=${encodeURIComponent(m.actionCard.tab)}` : ''}" class="ai-nav-link" onclick="window.MistyvoriAI.navigateTo('${esc(m.actionCard.menu)}','${esc(m.actionCard.tab || '')}',event)">Lihat di Menu →</a>
          </div>
        </div>` : '';

      const clarifyHtml = (Array.isArray(m.clarifySuggestions) && m.clarifySuggestions.length > 0) ? `
        <div class="ai-clarify-row">
          ${m.clarifySuggestions.map(s => `<button type="button" class="ai-clarify-chip" onclick="window.MistyvoriAI.ask('${esc(s).replace(/'/g, "\\'")}')">${esc(s)}</button>`).join('')}
        </div>` : '';

      const replayHtml = (agentOn && m.replayMatch && m.replayMatch.menu) ? `<div><button type="button" class="ai-guide-btn" onclick="window.MistyvoriAI.replayMenuGuide('${esc(m.replayMatch.menu)}','${esc(m.replayMatch.tab || '')}','${esc(m.replayMatch.label || '')}',${m.replayMatch.hasInput ? 'true' : 'false'})">▶ Pandu di Layar</button></div>` : '';

      const voiceSummaryHtml = m.voiceSummary ? `
        <div class="ai-voice-summary">
          <div class="ai-voice-summary-head">
            <span>🎙️ Ringkasan Mist Talk</span>
            <span class="badge badge-coral" style="font-size:9.5px;padding:1px 7px">${m.voiceSummary.turns} percakapan · ${m.voiceSummary.actions} aksi</span>
          </div>
          ${(m.voiceSummary.highlights || []).map(h => `<div class="ai-voice-summary-item">• ${esc(h)}</div>`).join('')}
        </div>` : '';

      return `${traceHtml}<div class="ai-msg is-ai"><div class="ai-msg-text">${formatAiText(m.text)}</div>${voiceSummaryHtml}${actionCardHtml}${clarifyHtml}${replayHtml}${m.source ? `<div class="ai-msg-src">${esc(m.source)}</div>` : ''}</div>`;
    });

    if (isLoading) {
      parts.push(`
        <div id="ai-live-trace" class="ai-trace-wrap ${liveTraceOpen ? 'is-open' : ''}">
          <button type="button" class="ai-trace-head" onclick="window.MistyvoriAI.toggleTrace('live')">
            <span class="ai-dots-grid is-active"><span></span><span></span><span></span><span></span></span>
            <span class="ai-shimmer-text">${esc(SHIMMER_TEXTS[shimmerIdx])}</span>
            <span class="ai-trace-timer">${esc(formatElapsed(Date.now() - loadingStartMs))}</span>
            <span class="ai-trace-chevron">›</span>
          </button>
          <div class="ai-trace-list">${liveTrace.map(t => `<div class="ai-trace-item"><span>${esc(t)}</span></div>`).join('')}</div>
        </div>`);
    }

    body.innerHTML = parts.join('');
    body.scrollTop = body.scrollHeight;
  }

  function clearChat() {
    stopTour(false);
    messages = [{ role: 'ai', text: 'Percakapan dibersihkan. Coba minta isi data bebas (misal: *"buat PO 200 pcs Aziza Tunik Hitam dari Konveksi Berkah"*) atau tanyakan cara pakai menu apa saja.' }];
    saveMessages();
    renderDrawerContent();
  }

  function mount() {
    if (document.getElementById('ai-fab')) return;
    const ico = (n, s = 15) => (window.MistyvoriIcons ? window.MistyvoriIcons.icon(n, s) : '');
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <button type="button" id="ai-fab" class="ai-fab" onclick="window.MistyvoriAI.toggle()" title="Tanya AI · VLINT">${orbAvatar('sm')} <span>Tanya AI</span></button>
      <aside id="ai-drawer" class="ai-drawer" aria-label="Asisten AI Mistyvori">
        <div class="ai-drawer-head">
          <div class="flex-row" style="gap:10px">${orbAvatar('md')}<div><div class="text-bold" style="font-size:13.5px">Tanya AI · VLINT</div><span id="ai-mode-badge" class="badge badge-neutral" style="margin-top:2px;font-size:9.5px;padding:1px 7px">Mode Lokal + Link</span></div></div>
          <div class="flex-row" style="gap:6px">
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.clearChat()" title="Bersihkan Chat">${ico('rotate-ccw', 13)}</button>
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.toggleKeyBox()" title="Atur Gemini API Key">${ico('key', 14)}</button>
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.toggle(false)" title="Tutup">${ico('x', 14)}</button>
          </div>
        </div>
        <div class="ai-agent-toggle-bar">
          <div><div class="ai-agent-toggle-title">Pandu Layar Otomatis</div><div id="ai-agent-toggle-sub" class="ai-agent-toggle-sub">Aktif — kursor bergerak &amp; panel tertutup sementara</div></div>
          <button type="button" id="ai-agent-switch" class="ai-switch is-on" role="switch" aria-checked="true" aria-label="Aktifkan Pandu Layar Otomatis" onclick="window.MistyvoriAI.toggleAgentMode()"></button>
        </div>
        <div id="ai-key-box" class="ai-key-box" style="display:none">
          <label class="form-label" style="font-size:11px">Gemini API Key (Gratis Free Tier · disimpan di browser Anda saja)</label>
          <div class="flex-row" style="gap:6px"><input id="ai-api-key-input" type="password" class="form-control mono" placeholder="AIza..." style="height:34px;font-size:11.5px" /><button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriAI.applyKey()">Simpan</button></div>
          <div class="ai-key-help">Belum punya key? <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Buat API Key Gratis di Google AI Studio →</a></div>
        </div>
        <div class="ai-quick-row">
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Buatkan PO 200 pcs Aziza Tunik Hitam dari Konveksi Berkah')">Contoh Isi PO</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Input pesanan atas nama Rani dari WhatsApp beli Lana Dress Sage 2 pcs')">Contoh Isi Pesanan</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Tunjukkan Buat PO')">Tunjukkan Buat PO</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Apa beda defect Minor dan Mayor?')">Beda Minor/Mayor?</button>
        </div>
        <div id="ai-drawer-body" class="ai-drawer-body"></div>
        <form class="ai-drawer-foot" autocomplete="off" onsubmit="window.MistyvoriAI.handleSubmit(event)">
          <input id="ai-prompt-input" type="text" autocomplete="off" class="form-control" placeholder="Minta isi data atau tanya apa saja..." style="height:38px;font-size:12.5px" />
          <button type="button" class="ai-misttalk-btn" onclick="window.MistTalk && window.MistTalk.open()" title="Mist Talk — Ngobrol Suara dengan AI 3D" aria-label="Buka Mist Talk">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
              <line x1="4" y1="10" x2="4" y2="14"></line>
              <line x1="8" y1="6" x2="8" y2="18"></line>
              <line x1="12" y1="4" x2="12" y2="20"></line>
              <line x1="16" y1="7" x2="16" y2="17"></line>
              <line x1="20" y1="10" x2="20" y2="14"></line>
            </svg>
          </button>
          <button type="submit" class="btn btn-coral" style="height:38px;padding:0 14px">${ico('send', 14)}</button>
        </form>
      </aside>
    `;
    document.body.appendChild(wrap);
    ensureAgentOverlay();
    renderDrawerContent();
    document.addEventListener('keydown', e => { if (e.key === 'Escape') stopTour(true); });
    document.addEventListener('click', e => {
      const drawer = document.getElementById('ai-drawer');
      if (!drawer || !drawer.classList.contains('is-open')) return;
      const t = e.target;
      if (!t || !t.closest) return;
      // Jangan tutup jika klik di dalam drawer, tombol FAB Tanya AI, popup Mist Talk, atau HUD panduan layar
      if (t.closest('#ai-drawer') || t.closest('#ai-fab') || t.closest('#mt-overlay') || t.closest('#ai-agent-hud')) return;
      toggle(false);
    });
    if (window.addEventListener) {
      window.addEventListener('resize', syncSpotlightRect);
      window.addEventListener('scroll', syncSpotlightRect, true);
    }
    setTimeout(resumePendingTour, 340);
  }

  function toggle(forceState) {
    const drawer = document.getElementById('ai-drawer');
    if (!drawer) return;
    const open = typeof forceState === 'boolean' ? forceState : !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', open);
    if (open) renderDrawerContent();
  }

  function toggleAgentMode() { setAgentEnabled(!isAgentEnabled()); }
  function toggleKeyBox() { showKeyBox = !showKeyBox; renderDrawerContent(); }
  function applyKey() {
    const val = document.getElementById('ai-api-key-input')?.value || '';
    saveKey(val); showKeyBox = false; renderDrawerContent();
    if (window.MistyvoriApp?.showToast) window.MistyvoriApp.showToast(val.trim() ? 'Gemini API Key tersimpan!' : 'API Key dihapus.', 'info');
  }

  async function ask(text) {
    const q = String(text || '').trim();
    if (!q || isLoading) return;
    stopTour(false);
    messages.push({ role: 'user', text: q });
    saveMessages();
    isLoading = true;
    const agentOn = isAgentEnabled();
    startLoadingTrace(`Membaca halaman aktif (${getCurrentPage()})`);
    addLiveTrace(agentOn ? 'Pandu Layar aktif — siap gerak & isi otomatis' : 'Pandu Layar nonaktif — aksi berjalan di belakang layar');
    renderDrawerContent();
    toggle(true);

    const state = window.MistyvoriApp?.getState ? window.MistyvoriApp.getState() : window.MistyvoriData.getInitialState();
    let tourToRun = null;
    let fillToRunVisual = null;
    try {
      const res = await callGemini(q, state, agentOn);
      const elapsedText = formatElapsed(Date.now() - loadingStartMs);

      if (res.fillCommand) {
        if (agentOn) {
          messages.push({ role: 'ai', text: res.text + '\n*Menutup panel sementara untuk mengisi formulir di layar...*', source: res.source, trace: [...liveTrace], elapsedText, traceOpen: false });
          fillToRunVisual = res.fillCommand;
        } else {
          // Mode Belakang Layar (OFF): langsung simpan tanpa menutup chat & tanpa menggerakkan kursor!
          const execRes = window.MistyvoriApp?.aiExecuteAction ? window.MistyvoriApp.aiExecuteAction(res.fillCommand.action, res.fillCommand.fields) : { ok: false, error: 'Handler aksi belum tersedia.' };
          if (execRes && execRes.ok) {
            messages.push({ role: 'ai', text: `✅ **Selesai di belakang layar!** ${execRes.summary}`, actionCard: { mode: 'background', ...execRes }, source: `${res.source} · Belakang Layar`, trace: [...liveTrace], elapsedText, traceOpen: false });
          } else {
            messages.push({ role: 'ai', text: `⚠️ Belum berhasil disimpan: ${(execRes && execRes.error) || 'Data tidak valid.'}`, source: res.source, trace: [...liveTrace], elapsedText, traceOpen: false });
          }
        }
      } else {
        messages.push({
          role: 'ai',
          text: res.text,
          source: res.source,
          trace: [...liveTrace],
          elapsedText,
          traceOpen: false,
          clarifySuggestions: res.clarifySuggestions || null,
          replayMatch: res.replayMatch || null
        });
        if (agentOn && Array.isArray(res.tourSteps) && res.tourSteps.length > 0) tourToRun = res.tourSteps;
      }
    } catch (err) {
      addLiveTrace(`Fallback lokal: ${err.message}`);
      const localRes = answerLocally(q, state);
      messages.push({ role: 'ai', text: `Koneksi Gemini API gagal (${err.message}). Menampilkan panduan & link lokal:\n\n` + localRes.text, source: 'Fallback Lokal + Link', trace: [...liveTrace], elapsedText: formatElapsed(Date.now() - loadingStartMs), traceOpen: false });
    } finally {
      isLoading = false;
      stopLoadingTimer();
      saveMessages();
      renderDrawerContent();
    }

    if (fillToRunVisual && agentOn) {
      await sleep(450);
      runVisualFillTour(fillToRunVisual, true);
    } else if (tourToRun && agentOn) {
      await sleep(450);
      runTour(tourToRun, 0, tourToRun.length, true);
    }
  }

  function callBrain(question) {
    const state = window.MistyvoriApp?.getState ? window.MistyvoriApp.getState() : window.MistyvoriData.getInitialState();
    return callGemini(question, state, isAgentEnabled());
  }

  function appendMessages(list) {
    if (!Array.isArray(list) || !list.length) return;
    list.forEach(m => messages.push(m));
    saveMessages();
    renderDrawerContent();
  }

  function handleSubmit(e) {
    e.preventDefault();
    const inp = document.getElementById('ai-prompt-input');
    if (!inp) return;
    const q = inp.value.trim();
    inp.value = '';
    ask(q);
  }

  return {
    mount, toggle, toggleAgentMode, setAgentEnabled, isAgentEnabled,
    toggleKeyBox, applyKey, clearChat, toggleTrace,
    navigateTo, formatAiText, replayMenuGuide, stopTour,
    shouldGuideScreen, parseLocalFillIntent, callBrain, appendMessages,
    runTour, runVisualFillTour, ask, handleSubmit
  };
})();
