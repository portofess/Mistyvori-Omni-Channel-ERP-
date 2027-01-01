/* ==========================================================================
   Mistyvori Retail — Tanya AI · VLINT (Bagian 1 + Bagian 2)
   - Official Gemini Interactions REST API + Automatic Free-Tier Fallback Chain
   - Bagian 2: In-App AI Agent (Function Calling + Virtual Cursor + Spotlight)
   - Toggle ON/OFF "Pandu Layar" (OFF = chatbot biasa, ON = kursor otomatis)
   - Shimmer AI Text Loading + Collapsible Activity Log Accordion
   - AI Orb Avatar (glowing blinking orange orb, pure CSS/SVG, zero CDN)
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
    'Menganalisis pertanyaan...',
    'Menyusun panduan...',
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

  // Peta lengkap seluruh menu, tab, dan panduan singkat Mistyvori Retail
  const MENU_DIRECTORY = [
    {
      menu: 'orders', tab: 'process', label: 'Menu Pesanan (Proses & Resi)', hasInput: true,
      keywords: ['isi pesanan', 'input pesanan', 'buat pesanan', 'order baru', 'tarik otomatis', 'proses massal', 'cetak resi', 'pesanan', 'shopee', 'tiktok', 'whatsapp', 'instagram'],
      guide: 'Untuk mengisi atau memproses pesanan:\n1. Buka [[Menu Pesanan (Proses & Resi)|orders|process]]\n2. Klik **+ Input** untuk catat pesanan manual (WhatsApp / Instagram / Toko), atau klik **Tarik Otomatis** untuk tarik pesanan marketplace.\n3. Klik **Pilih Baru** → **Proses Massal** → **Cetak Resi** agar pesanan masuk ke antrean tim gudang.'
    },
    {
      menu: 'orders', tab: 'shipping', label: 'Pesanan → Pengiriman & Batas Kirim', hasInput: false,
      keywords: ['batas kirim', 'sla', 'tracking', 'pengiriman', 'lacak resi'],
      guide: 'Untuk memantau batas waktu kirim (SLA) & status pengiriman:\n1. Buka [[Pesanan → Tab Pengiriman|orders|shipping]]\n2. Perhatikan label merah (sisa ≤ 4 jam) agar segera diproses dan dikirim sebelum batal otomatis.'
    },
    {
      menu: 'orders', tab: 'cancel', label: 'Pesanan → Batal & Refund', hasInput: true,
      keywords: ['batal pesanan', 'pembatalan', 'refund', 'cancel order'],
      guide: 'Untuk mencatat pembatalan pesanan & pengembalian dana (refund):\n1. Buka [[Pesanan → Batal & Refund|orders|cancel]]\n2. Klik **+ Input**, pilih nomor pesanan & alasan batal — stok yang tereservasi otomatis dilepas kembali.'
    },
    {
      menu: 'inbound', tab: 'create_po', label: 'Inbound → Buat PO', hasInput: true,
      keywords: ['buat po', 'pesanan pembelian', 'po produksi', 'pesan konveksi', 'order konveksi', 'purchase order', 'inbound'],
      guide: 'Untuk membuat Pesanan Pembelian (PO) ke konveksi hingga cek kualitas (QC):\n1. Buka [[Inbound → Tab Buat PO|inbound|create_po]]\n2. Klik **+ Input**, pilih Konveksi, Produk & Varian, Jumlah Pesanan (pcs), lalu klik **Terbitkan Pesanan Pembelian (PO)**.\n3. Nomor PO (contoh: PO2026001) dibuat otomatis dan jumlah datang awal disamakan dengan PO.\n4. Saat barang fisik tiba, lanjut ke [[Inbound → Terima & QC|inbound|receive]] lalu klik tombol **QC**.'
    },
    {
      menu: 'inbound', tab: 'receive', label: 'Inbound → Terima & QC', hasInput: false,
      keywords: ['terima barang', 'terima & qc', 'quality control', 'cek kualitas', 'qc', 'kurang kirim', 'barang masuk'],
      guide: 'Untuk menerima barang datang & melakukan Quality Control (QC):\n1. Buka [[Inbound → Tab Terima & QC|inbound|receive]]\n2. Klik tombol **QC** pada baris PO yang tiba, isi jumlah barang datang, jumlah cacat (jika ada), kategori defect (Minor/Mayor), dan kotak rak tujuan → klik **Simpan & Perbarui Stok**.\n3. Setelah tersimpan, tombol **QC** otomatis berubah menjadi **Edit** dan stok langsung masuk Gudang & Lokasi Rak.'
    },
    {
      menu: 'inbound', tab: 'qc_passed_list', label: 'Inbound → Daftar Lolos QC (Finish Good)', hasInput: false,
      keywords: ['lolos qc', 'finish good', 'barang bagus', 'daftar lolos'],
      guide: 'Untuk melihat daftar rinci barang yang lolos QC (Finish Good):\n1. Buka [[Inbound → Daftar Lolos QC|inbound|qc_passed_list]] (atau klik kotak hijau **Lolos Cek (QC)** di kartu Realtime).\n2. Tersedia fitur pencarian, sortir tanggal Terbaru/Terlama, dan tombol Hapus.'
    },
    {
      menu: 'inbound', tab: 'qc_defect_list', label: 'Inbound → Daftar Barang Cacat (Minor/Mayor)', hasInput: false,
      keywords: ['barang cacat', 'reject', 'defect', 'minor', 'mayor'],
      guide: 'Untuk memeriksa daftar barang cacat & menentukan Defect Minor atau Mayor:\n1. Buka [[Inbound → Daftar Barang Cacat|inbound|qc_defect_list]] (atau klik kotak merah **Barang Cacat**).\n2. Pilih kolom Defect: **Minor** (otomatis masuk [[Gudang Masuk|multiwh|wh_minor_items]]) atau **Mayor** (otomatis masuk [[Retur & Tukar|exchange|list_retur]]).'
    },
    {
      menu: 'inbound', tab: 'history', label: 'Inbound → Riwayat Edit & Hapus (Restore)', hasInput: false,
      keywords: ['riwayat edit', 'riwayat hapus', 'restore', 'kembalikan data', 'hapus po'],
      guide: 'Untuk memantau perubahan Edit/Hapus pada Inbound atau mengembalikan data:\n1. Buka [[Inbound → Riwayat Edit & Hapus|inbound|history]]\n2. Klik tombol **Restore** pada baris yang ingin dikembalikan (simpan QC awal tidak dicatat di sini, khusus Edit & Hapus).'
    },
    {
      menu: 'inbound', tab: 'barcode', label: 'Inbound → Cetak Barcode', hasInput: false,
      keywords: ['barcode', 'cetak label', 'stiker barcode', 'batch produksi'],
      guide: 'Untuk mencetak stiker barcode gelombang produksi (batch):\n1. Buka [[Inbound → Tab Barcode|inbound|barcode]]\n2. Pilih nomor PO/Batch di sebelah kiri, lalu klik **Cetak Label**.'
    },
    {
      menu: 'inbound', tab: 'vendors', label: 'Inbound → Daftar & Tambah Vendor', hasInput: true,
      keywords: ['vendor', 'konveksi', 'pemasok', 'tambah vendor', 'blacklist', 'nomor hp vendor', 'hubungi vendor'],
      guide: 'Untuk menambah vendor, mengecek alamat/HP, atau blacklist konveksi:\n1. Buka [[Inbound → Tab Vendor|inbound|vendors]]\n2. Klik **+ Input** untuk tambah vendor baru. Klik tombol hijau Nomor HP untuk langsung menghubungi via WhatsApp/Telp, atau klik **Blacklist** untuk menandai vendor bermasalah.'
    },
    {
      menu: 'multiwh', tab: 'transfer', label: 'Gudang & Event → Transfer & Gudang Masuk', hasInput: true,
      keywords: ['transfer gudang', 'pindah gudang', 'surat jalan', 'transit', 'gudang masuk', 'total barang gudang', 'gudang'],
      guide: 'Untuk melihat ringkasan Gudang Masuk atau mengirim barang antar-gudang:\n1. Buka [[Menu Gudang & Event|multiwh|transfer]]\n2. Di bagian atas tersedia 3 kartu klik: [[Total Barang Gudang|multiwh|wh_all_items]], [[Total Barang Minor|multiwh|wh_minor_items]], dan [[Total Barang Finish Good|multiwh|wh_finish_items]].\n3. Untuk transfer, klik **+ Input** → pilih lokasi asal & tujuan → kirim ke **Transit** → penerima klik **Konfirmasi Terima**.'
    },
    {
      menu: 'multiwh', tab: 'event', label: 'Gudang & Event → Pameran / Event 7 Hari', hasInput: true,
      keywords: ['event', 'pameran', 'bazar', 'selisih event', 'stok event'],
      guide: 'Untuk menghitung stok & audit selisih pameran 7 hari:\n1. Buka [[Gudang & Event → Tab Event|multiwh|event]]\n2. Klik **+ Input** untuk mengisi stok dikirim, terjual, rusak, dan aktual kembali — sistem otomatis menghitung selisih & PIC.'
    },
    {
      menu: 'multiwh', tab: 'locations_7', label: 'Gudang & Event → 7 Lokasi Penyimpanan', hasInput: false,
      keywords: ['7 lokasi', 'toko bandung', 'cabang', 'area retur', 'area cacat'],
      guide: 'Untuk melihat isi stok di 7 lokasi penyimpanan resmi (Gudang Pusat, Toko Bandung, Cabang, Event, Retur, Cacat, Transit):\nBuka [[Gudang & Event → Tab 7 Lokasi|multiwh|locations_7]].'
    },
    {
      menu: 'multiwh', tab: 'opname', label: 'Gudang & Event → Stock Opname', hasInput: true,
      keywords: ['opname', 'stock opname', 'hitung fisik', 'koreksi stok'],
      guide: 'Untuk melakukan Stock Opname (hitung fisik vs sistem):\n1. Buka [[Gudang & Event → Tab Opname|multiwh|opname]]\n2. Klik **+ Input → Mulai Sesi**, masukkan angka fisik di kolom Fisik, lalu klik **Ajukan Koreksi Selisih**.'
    },
    {
      menu: 'locations', tab: 'putaway', label: 'Menu Lokasi Rak (Atur & Peta Rak)', hasInput: true,
      keywords: ['lokasi rak', 'rak', 'zona', 'kotak', 'bin', 'peta rak', 'alamat simpan'],
      guide: 'Untuk mengatur atau melihat alamat penyimpanan Zona–Rak–Kotak (Bin):\n1. Buka [[Lokasi Rak → Atur Rak|locations|putaway]] untuk menempatkan/memindahkan SKU ke rak.\n2. Atau buka [[Lokasi Rak → Peta Rak|locations|map]] untuk melihat denah visual Zona A, B, dan C.'
    },
    {
      menu: 'fulfillment', tab: 'picking', label: 'Kemas & Kirim (Scanner Ambil, Kemas & Ekspedisi)', hasInput: false,
      keywords: ['kemas', 'kirim', 'picking', 'packing', 'picker', 'packer', 'scanner', 'ambil barang', 'ekspedisi', 'serah kurir', 'produktivitas staf'],
      guide: 'Untuk memproses pengambilan, pengemasan, dan penyerahan ke kurir (9 langkah):\n1. [[Kemas & Kirim → Tab Ambil|fulfillment|picking]] (Picker scan barcode di HP sesuai Zona–Rak–Kotak).\n2. [[Kemas & Kirim → Tab Kemas|fulfillment|packing]] (Packer cek ulang barcode & jumlah + cetak resi — salah warna/size/qty otomatis ditolak).\n3. [[Kemas & Kirim → Tab Ekspedisi|fulfillment|shipping]] (Serah ke kurir & kurangi stok fisik otomatis).'
    },
    {
      menu: 'exchange', tab: 'submit', label: 'Menu Retur & Tukar Produk', hasInput: true,
      keywords: ['retur', 'tukar', 'penukaran', 'tukar ukuran', 'tukar warna', 'tukar model', 'unboxing'],
      guide: 'Untuk mengelola retur barang Mayor atau pengajuan penukaran pelanggan (maks. 2 hari, video unboxing, tarif Rp25k/30k/35k):\n1. Buka [[Menu Retur & Tukar|exchange|submit]] lalu klik **+ Input** untuk pengajuan baru.\n2. Di bagian atas tersedia 3 kartu klik: [[Total Retur & Tukar|exchange|list_all]], [[Total Menu Retur|exchange|list_retur]], dan [[Total Menu Tukar|exchange|list_tukar]].\n3. Untuk pemeriksaan barang kembali & kirim ulang, buka [[Retur & Tukar → Cek & Kirim|exchange|inspect]].'
    },
    {
      menu: 'products', tab: 'sku', label: 'Produk & Stok (Katalog SKU & Sinkron 9 Kanal)', hasInput: true,
      keywords: ['produk', 'sku', 'katalog', 'tambah produk', 'harga kanal', 'sinkron stok', 'safety stock', 'stok aman', 'kanal jual'],
      guide: 'Untuk mengelola katalog produk, generator kode SKU, dan sinkronisasi stok 9 kanal:\n1. [[Produk & Stok → Katalog SKU|products|sku]] (klik **+ Input** untuk Generate SKU otomatis, atau klik **Harga** / **Riwayat**).\n2. [[Produk & Stok → Sinkron Stok|products|sync]] (atur Stok Aman / Safety Stock & tombol Sinkron Ulang).\n3. [[Produk & Stok → Kanal Jual|products|channels]] (cek status 9 kanal penjualan).'
    },
    {
      menu: 'pos', tab: 'pos', label: 'Menu Kasir (POS) Toko & Pameran', hasInput: true,
      keywords: ['kasir', 'pos', 'toko offline', 'struk', 'qris', 'bayar toko', 'foto produk'],
      guide: 'Untuk melayani penjualan tatap muka di Toko Bandung atau booth Pameran:\n1. Buka [[Menu Kasir (POS)|pos|pos]]\n2. Pilih lokasi (**Toko Bandung** atau **Pameran 7 Hari**), klik kartu foto produk untuk masuk keranjang, pilih metode bayar (QRIS/Tunai/Transfer), lalu klik **Bayar & Potong Stok**.\n3. Klik **+ Input** di atas jika ingin menambahkan produk baru beserta fotonya.'
    },
    {
      menu: 'intelligence', tab: 'capital', label: 'Menu Analisis Stok & Modal Tertahan', hasInput: false,
      keywords: ['modal tertahan', 'analisis stok', 'stok mati', 'dead stock', 'slow moving', 'fast moving', 'umur stok', 'cuci gudang', 'reorder', 'pesan ulang'],
      guide: 'Untuk memantau nilai modal kerja yang tertahan di stok & menyusun strategi pencairan:\n1. [[Analisis Stok → Modal Stok|intelligence|capital]] (lihat total modal tertahan & umur stok).\n2. [[Analisis Stok → Indikator|intelligence|indicators]] (8 indikator kesehatan stok dalam bahasa sederhana).\n3. [[Analisis Stok → Rencana|intelligence|actions]] (catat rencana cuci gudang, bundling, atau pesan ulang).'
    },
    {
      menu: 'dashboard', tab: 'overview', label: 'Menu Dashboard (Ringkasan & Analitik Jual)', hasInput: false,
      keywords: ['dashboard', 'ringkasan', 'grafik', 'omzet', 'analitik jual', 'warna terlaris', 'ukuran terlaris', 'laporan owner'],
      guide: 'Untuk memantau ringkasan bisnis, grafik vendor, dan performa omzet:\n1. [[Dashboard → Ringkasan|dashboard|overview]] (4 kartu KPI utama & grafik kualitas).\n2. [[Dashboard → Analitik Jual|dashboard|analytics]] (omzet per kanal, warna/ukuran terlaris, dan performa koleksi).'
    },
    {
      menu: 'finance', tab: 'placeholder', label: 'Menu Keuangan', hasInput: false,
      keywords: ['keuangan', 'akuntansi', 'pembukuan', 'laporan keuangan'],
      guide: 'Halaman [[Menu Keuangan|finance|placeholder]] saat ini disiapkan sebagai penampung integrasi modul Keuangan & Akuntansi yang sedang dikerjakan terpisah.'
    }
  ];

  // --- SVG/CSS AI Orb Avatar (@odysseyui orange preset, unique filter IDs) ---
  let orbSeq = 0;
  function orbAvatar(size = 'sm') {
    orbSeq += 1;
    const nId = `mvOrbN${orbSeq}`;
    const gId = `mvOrbG${orbSeq}`;
    return `
      <span class="ai-orb is-${size}" aria-hidden="true">
        <svg class="ai-orb-noise" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="${nId}" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>
          <rect width="100%" height="100%" filter="url(#${nId})" />
        </svg>
        <svg class="ai-orb-noise" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="${gId}" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="3.2" numOctaves="1" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>
          <rect width="100%" height="100%" filter="url(#${gId})" />
        </svg>
        <span class="ai-orb-shine"></span>
        <span class="ai-orb-shade"></span>
        <span class="ai-orb-eyes">
          <span class="ai-orb-eye"></span>
          <span class="ai-orb-eye"></span>
        </span>
      </span>
    `;
  }

  // --- Storage helpers ---
  function loadMessages() {
    try {
      const raw = sessionStorage.getItem(CHAT_STORAGE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(-24);
      }
    } catch (e) { /* ignore */ }
    return [
      {
        role: 'ai',
        text: 'Halo! Saya asisten **Tanya AI Mistyvori**. Tanyakan apa saja atau aktifkan **Pandu Layar** di atas supaya saya bisa menggerakkan kursor dan membuka menunya langsung untuk Anda.'
      }
    ];
  }

  function saveMessages() {
    try { sessionStorage.setItem(CHAT_STORAGE, JSON.stringify(messages.slice(-24))); } catch (e) { /* ignore */ }
  }

  function isAgentEnabled() {
    try {
      const val = localStorage.getItem(AGENT_STORAGE);
      return val === null ? true : val === '1';
    } catch (e) { return true; }
  }

  function setAgentEnabled(on) {
    try { localStorage.setItem(AGENT_STORAGE, on ? '1' : '0'); } catch (e) { /* ignore */ }
    if (!on) stopTour();
    renderDrawerHeaderState();
    renderDrawerContent();
    if (window.MistyvoriApp?.showToast) {
      window.MistyvoriApp.showToast(
        on ? 'Pandu Layar AKTIF — AI bisa menggerakkan kursor & klik menu otomatis.' : 'Pandu Layar NONAKTIF — mode chatbot teks biasa.',
        'info'
      );
    }
  }

  function getKey() {
    try { return localStorage.getItem(KEY_STORAGE) || ''; } catch (e) { return ''; }
  }

  function saveKey(k) {
    try {
      if (k && k.trim()) localStorage.setItem(KEY_STORAGE, k.trim());
      else localStorage.removeItem(KEY_STORAGE);
    } catch (e) { /* ignore */ }
  }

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

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  }
  function fmtRp(n) { return 'Rp' + new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0)); }
  function fmt(n) { return new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0)); }
  function getCurrentPage() {
    return (document.body && document.body.getAttribute && document.body.getAttribute('data-page')) || 'orders';
  }

  function addLiveTrace(label) {
    liveTrace.push(label);
    updateLoadingRow();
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

  function stopLoadingTimer() {
    if (loadingTimerId) {
      clearInterval(loadingTimerId);
      loadingTimerId = null;
    }
  }

  function formatElapsed(ms) {
    const sec = Math.max(0, Math.round(ms / 1000));
    if (sec >= 60) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${m} mnt ${s} dtk`;
    }
    return `${sec} dtk`;
  }

  function updateLoadingRow() {
    const wrap = document.getElementById('ai-live-trace');
    if (!wrap) return;
    const textEl = wrap.querySelector('.ai-shimmer-text');
    const timerEl = wrap.querySelector('.ai-trace-timer');
    const listEl = wrap.querySelector('.ai-trace-list');
    if (textEl) {
      textEl.textContent = SHIMMER_TEXTS[shimmerIdx];
    }
    if (timerEl) {
      timerEl.textContent = formatElapsed(Date.now() - loadingStartMs);
    }
    if (listEl) {
      listEl.innerHTML = liveTrace.map(item => `<div class="ai-trace-item"><span>${esc(item)}</span></div>`).join('');
    }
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

  // --- Navigasi langsung saat user klik link kapsul di dalam balon chat ---
  function navigateTo(menu, tab, event) {
    if (event && event.preventDefault) event.preventDefault();
    const targetFile = PAGE_FILES[menu];
    if (!targetFile) return;

    const currentPage = getCurrentPage();
    if (currentPage === menu && window.MistyvoriApp && window.MistyvoriApp.switchSubTab) {
      if (tab) window.MistyvoriApp.switchSubTab(tab);
      if (window.innerWidth <= 1024) toggle(false);
      if (window.MistyvoriApp.showToast) window.MistyvoriApp.showToast(`Membuka bagian ${tab || menu}`, 'info');
      return;
    }

    const url = targetFile + (tab ? `?tab=${encodeURIComponent(tab)}` : '');
    if (window.MistyvoriApp && window.MistyvoriApp.switchMenu) {
      window.MistyvoriApp.switchMenu(menu, tab);
    } else if (typeof window !== 'undefined' && window.location) {
      window.location.href = url;
    }
  }

  // Format teks AI dengan aman: support [[Label|menu|tab]], [Label](file.html?tab=...), **bold**, *italic*, dan baris baru
  function formatAiText(rawText) {
    const tokens = [];
    const placeholder = idx => `__AI_LINK_${idx}__`;

    let safeSource = String(rawText || '').replace(/\[\[([^|\]]+)\|([a-z]+)(?:\|([a-z0-9_]+))?\]\]/gi, (_, label, menu, tab) => {
      const mKey = String(menu || '').toLowerCase();
      const tKey = tab ? String(tab) : '';
      if (!PAGE_FILES[mKey]) return label;
      const href = PAGE_FILES[mKey] + (tKey ? `?tab=${encodeURIComponent(tKey)}` : '');
      const idx = tokens.length;
      tokens.push(`<a href="${esc(href)}" class="ai-nav-link" onclick="window.MistyvoriAI.navigateTo('${esc(mKey)}','${esc(tKey)}',event)">${esc(label)} →</a>`);
      return placeholder(idx);
    });

    safeSource = safeSource.replace(/\[([^\]]+)\]\(([a-z0-9_-]+\.html(?:\?tab=[a-z0-9_]+)?)\)/gi, (_, label, url) => {
      const [filePart, queryPart] = url.split('?');
      const mEntry = Object.entries(PAGE_FILES).find(([, f]) => f.toLowerCase() === filePart.toLowerCase());
      const tabMatch = queryPart ? queryPart.match(/tab=([a-z0-9_]+)/i) : null;
      const mKey = mEntry ? mEntry[0] : '';
      const tKey = tabMatch ? tabMatch[1] : '';
      const idx = tokens.length;
      if (mKey) {
        tokens.push(`<a href="${esc(url)}" class="ai-nav-link" onclick="window.MistyvoriAI.navigateTo('${esc(mKey)}','${esc(tKey)}',event)">${esc(label)} →</a>`);
      } else {
        tokens.push(`<a href="${esc(url)}" class="ai-nav-link">${esc(label)} →</a>`);
      }
      return placeholder(idx);
    });

    let html = esc(safeSource)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');

    tokens.forEach((linkHtml, idx) => {
      html = html.replace(placeholder(idx), linkHtml);
    });
    return html;
  }

  function buildContext(state) {
    const ev = state.activeEvent || { sentQty: 0, soldQty: 0, damagedQty: 0, actualReturnQty: 0, name: '-', pic: '-' };
    const expected = Math.max(0, (ev.sentQty || 0) - (ev.soldQty || 0) - (ev.damagedQty || 0));
    const diff = expected - (ev.actualReturnQty || 0);
    const aging = state.inventoryAgingCore || [];
    const slowCap = aging.filter(x => x.ageDays >= 90).reduce((s, x) => s + x.stock * x.hpp, 0);
    const totalCap = aging.reduce((s, x) => s + x.stock * x.hpp, 0);
    const inbound = state.inboundOrders || [];
    const confirmedInbound = inbound.filter(o => o.status !== 'Menunggu Barang Datang');
    const finishGoodPcs = confirmedInbound.reduce((s, o) => s + (o.qcPassedQty || 0), 0);
    let minorPcs = 0;
    let mayorPcs = 0;
    confirmedInbound.forEach(o => {
      (o.defects || []).forEach(d => {
        if (d.severity === 'Mayor') mayorPcs += (d.qty || 0);
        else minorPcs += (d.qty || 0);
      });
    });

    const rankedVendors = [...(state.vendors || [])].map(v => ({
      name: v.name,
      blacklisted: !!v.blacklisted,
      defectPct: ((v.totalRejected / Math.max(1, v.totalReceived)) * 100).toFixed(1),
      shortPct: ((v.totalShortage / Math.max(1, v.totalPO)) * 100).toFixed(1),
      rejected: v.totalRejected,
      shortage: v.totalShortage
    })).sort((a, b) => Number(b.defectPct) - Number(a.defectPct));

    return {
      currentPage: getCurrentPage(),
      totalOrders: (state.orders || []).length,
      newOrders: (state.orders || []).filter(o => o.status === 'Pesanan Baru').length,
      totalInboundPO: inbound.length,
      pendingInboundPO: inbound.filter(o => o.status === 'Menunggu Barang Datang').length,
      finishGoodPcs,
      minorDefectPcs: minorPcs,
      mayorDefectPcs: mayorPcs,
      totalExchanges: (state.exchanges || []).length,
      totalSkuCatalog: (state.skuList || []).length,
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
      topDefectVendor: rankedVendors[0] || null,
      allVendors: rankedVendors,
      aging,
      opnameDiffItems: (state.opnameSession && state.opnameSession.items ? state.opnameSession.items : []).filter(i => i.physicalQty !== i.systemQty)
    };
  }

  function findBestMenuMatch(question) {
    const q = String(question || '').toLowerCase();
    let best = null;
    let bestScore = 0;
    MENU_DIRECTORY.forEach(item => {
      let score = 0;
      item.keywords.forEach(kw => {
        if (q.includes(kw)) score += kw.length + 5;
      });
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    });
    return bestScore > 0 ? best : null;
  }

  // Deteksi cerdas: hanya gerakkan layar jika user meminta ditunjukkan/dibuka/didemokan
  function shouldGuideScreen(question) {
    const q = String(question || '').toLowerCase().trim();
    if (!q || q.length < 4) return false;
    // Sapaan atau pertanyaan penjelasan/teori sederhana TIDAK menggerakkan kursor
    const isSimpleChat = /^(hai|halo|hi|hello|pagi|siang|sore|malam|makasih|terima kasih|ok|oke|siap)\b/.test(q);
    if (isSimpleChat) return false;
    const isTheoryOnly = (q.includes('apa itu') || q.includes('apa beda') || q.includes('perbedaan') || q.includes('kenapa') || q.includes('jelaskan') || q.includes('berapa total') || q.includes('hitung ')) &&
      !/(tunjukkan|buka|arahkan|antar|perlihatkan|klik|demo|pandu|gerakkan)/.test(q);
    if (isTheoryOnly) return false;

    return /(tunjukkan|tunjuin|buka |bukakan|arahkan|antar|perlihatkan|contohkan|demo|pandu|gerakkan|klik |bawa saya|langsung ke|di mana tempat|dimana tempat|dimana isi|di mana isi)/.test(q);
  }

  function buildLocalTourPlan(matched, question) {
    if (!matched) return null;
    const q = String(question || '').toLowerCase();
    const steps = [];

    steps.push({
      menu: matched.menu,
      tab: matched.tab,
      action: 'open_menu',
      label: `Buka ${matched.label.split('→')[0].trim()}`,
      detail: `Mengarahkan Anda ke ${matched.label}`
    });

    if (matched.menu === 'inbound' && matched.tab === 'history') {
      steps.push({ menu: 'inbound', tab: 'receive', action: 'open_history', label: 'Klik tombol Riwayat', detail: 'Menampilkan riwayat Edit & Hapus beserta tombol Restore.' });
    } else if (matched.hasInput && /(input|buat|tambah|isi|catat|baru|demo|tunjukkan|pandu|cara)/.test(q)) {
      steps.push({
        menu: matched.menu,
        tab: matched.tab,
        action: 'click_input',
        label: 'Klik tombol + Input',
        detail: `Formulir input di ${matched.label} dibuka otomatis agar siap diisi.`
      });
    } else {
      steps.push({
        menu: matched.menu,
        tab: matched.tab,
        action: 'highlight_table',
        label: 'Lihat area data ini',
        detail: `Gunakan area ini untuk mengelola ${matched.label}.`
      });
    }
    return steps;
  }

  function answerLocally(question, state) {
    const q = String(question || '').toLowerCase();
    const ctx = buildContext(state);
    const isHowOrWhere = q.includes('cara') || q.includes('dimana') || q.includes('di mana') || q.includes('tempat') || q.includes('menu');

    if ((q.includes('berapa') || q.includes('total') || (q.includes('cek') && !isHowOrWhere)) && (q.includes('modal') || q.includes('tertahan') || q.includes('90'))) {
      if (!ctx.aging.length) {
        return {
          text: 'Total modal tertahan saat ini **Rp0** (belum ada stok masuk dari Inbound QC).\n\nMulai buat PO di [[Inbound → Buat PO|inbound|create_po]] atau lihat rinciannya di [[Analisis Stok|intelligence|capital]].',
          guideMatch: null
        };
      }
      const items = ctx.aging.map(x => `• ${x.product}: ${fmt(x.stock)} pcs × ${fmtRp(x.hpp)} = **${fmtRp(x.stock * x.hpp)}** (${x.ageDays} hari)`).join('\n');
      return {
        text: `Total modal tertahan saat ini **${fmtRp(ctx.totalCapital)}** (≥ 90 hari: **${fmtRp(ctx.slowCapital90Days)}**):\n${items}\n\nBuka rincian lengkapnya di [[Analisis Stok → Modal Stok|intelligence|capital]].`,
        guideMatch: null
      };
    }

    if ((q.includes('berapa') || q.includes('total') || q.includes('ringkasan')) && !isHowOrWhere && !q.includes('cacat') && !q.includes('defect') && !q.includes('reject') && (q.includes('gudang') || q.includes('finish') || q.includes('minor'))) {
      return {
        text: `Ringkasan **Gudang Masuk** saat ini:\n• Total Barang Gudang: **${fmt(ctx.finishGoodPcs + ctx.minorDefectPcs)} pcs**\n• Total Finish Good (Lolos QC): **${fmt(ctx.finishGoodPcs)} pcs**\n• Total Barang Minor: **${fmt(ctx.minorDefectPcs)} pcs**\n• Cacat Mayor (masuk Retur): **${fmt(ctx.mayorDefectPcs)} pcs**\n\nLihat daftar lengkapnya di [[Gudang & Event|multiwh|transfer]] atau [[Daftar Finish Good|multiwh|wh_finish_items]].`,
        guideMatch: null
      };
    }

    if (q.includes('ganti peran') || q.includes('peran') || q.includes('role') || q.includes('akses')) {
      return {
        text: 'Untuk mengganti peran tampilan (**Owner**, **Penjualan**, **Gudang**, **Tim Event**, atau **Semua Akses**):\nKlik tombol **OW · PN · GD** di pojok kanan atas layar (atau kartu peran di kiri bawah sidebar). Menu kiri otomatis menyesuaikan tugas divisi yang dipilih.',
        guideMatch: null
      };
    }

    const matched = findBestMenuMatch(q);
    if (matched) {
      return { text: matched.guide, guideMatch: matched };
    }

    const hasKey = !!getKey();
    const tipLine = hasKey ? '' : '\n\n*Tip: Klik ikon kunci (🔑) di kanan atas untuk mengaktifkan **Gemini AI** agar bisa tanya jawab bebas.*';
    return {
      text: `Ringkasan kondisi Mistyvori saat ini:\n• Pesanan baru: **${ctx.newOrders}** dari ${ctx.totalOrders} pesanan\n• Inbound PO: **${ctx.totalInboundPO} PO** (Finish Good: **${fmt(ctx.finishGoodPcs)} pcs**, Minor: **${fmt(ctx.minorDefectPcs)} pcs**, Mayor: **${fmt(ctx.mayorDefectPcs)} pcs**)\n• Modal tertahan: **${fmtRp(ctx.totalCapital)}**\n\nPintasan cepat menu:\n[[Pesanan|orders|process]] [[Inbound → Buat PO|inbound|create_po]] [[Gudang & Event|multiwh|transfer]] [[Kasir (POS)|pos|pos]]${tipLine}`,
      guideMatch: null
    };
  }

  function buildSystemPrompt(state, agentOn) {
    const ctx = buildContext(state);
    const routesList = MENU_DIRECTORY.map(m => `- [[${m.label}|${m.menu}|${m.tab}]]${m.hasInput ? ' (ada tombol + Input)' : ''} : ${m.keywords.slice(0, 6).join(', ')}`).join('\n');

    const agentRule = agentOn
      ? `\n4. MODE PANDU LAYAR AKTIF: Kamu memiliki tool \`guide_screen\`.
   - Panggil \`guide_screen\` HANYA jika pengguna meminta ditunjukkan, diarahkan, dibuka menunya, didemokan langkahnya, atau diantar ke tempat mengisi data.
   - JANGAN panggil \`guide_screen\` untuk sapaan (hai/halo), pertanyaan teori/penjelasan sederhana (misal: "apa beda minor & mayor?"), atau ringkasan angka. Untuk kasus itu, balas teks biasa saja!`
      : '\n4. MODE PANDU LAYAR NONAKTIF: Jangan menawarkan atau menjalankan penggerakan layar otomatis; jawab sebagai chatbot teks biasa disertai link menu klik [[Label|menu|tab]].';

    return `Kamu adalah asisten AI resmi aplikasi **Mistyvori Retail** (sistem Omnichannel, Kasir POS, dan Gudang untuk brand modest fashion Mistyvori Bandung).
Tugasmu:
1. Jawab pertanyaan pengguna dengan bahasa Indonesia yang ramah, ringkas, mudah dipahami orang awam, dan praktis langkah demi langkah.
2. SETIAP kali kamu menyebut menu, halaman, atau tempat melakukan sesuatu, WAJIB sertakan link klik langsung memakai format persis: [[Nama Link|menuKey|tabKey]]
3. Jangan mengarang menuKey atau tabKey di luar daftar resmi berikut:
${routesList}${agentRule}

Data aktual sistem saat ini (JSON):
${JSON.stringify(ctx)}

Aturan alur penting Mistyvori:
- Inbound: Buat PO dulu (tab paling kiri) → Terima & QC (klik tombol QC → setelah simpan berubah jadi Edit; tombol Hapus & Edit masuk ke Riwayat yang bisa di-Restore; simpan QC awal tidak masuk Riwayat).
- Barang Cacat QC: pilih Defect **Minor** → otomatis masuk **Gudang Masuk (Total Barang Minor)**; pilih **Mayor** → otomatis masuk **Retur & Tukar (Total Menu Retur)**.
- Kemas & Kirim: 9 langkah (Ambil via HP Scanner → Cek Ulang Packer tolak jika salah warna/ukuran/qty → Serah Ekspedisi kurangi stok fisik).
- Retur & Tukar: aturan maksimal 2 hari, wajib video unboxing, tarif layanan Rp25.000 (ukuran), Rp30.000 (warna), Rp35.000 (model) + selisih harga.`;
  }

  function buildGuideToolDeclaration() {
    return [{
      type: 'function',
      name: 'guide_screen',
      description: 'Gerakkan kursor virtual dan sorot menu/tombol di layar untuk memandu pengguna secara visual. Gunakan HANYA ketika pengguna meminta ditunjukkan, dibuka menunya, diarahkan langsung, atau didemokan.',
      parameters: {
        type: 'object',
        properties: {
          reply: {
            type: 'string',
            description: 'Jawaban singkat ramah dalam bahasa Indonesia, boleh menyertakan [[Nama Link|menuKey|tabKey]].'
          },
          steps: {
            type: 'array',
            description: 'Maksimal 3 langkah visual yang dilakukan kursor virtual.',
            items: {
              type: 'object',
              properties: {
                menu: { type: 'string', description: 'menuKey resmi (orders, inbound, multiwh, locations, fulfillment, exchange, products, pos, intelligence, dashboard, finance)' },
                tab: { type: 'string', description: 'tabKey resmi (opsional)' },
                action: { type: 'string', description: 'Salah satu: open_menu, click_input, highlight_table, highlight_card, open_history' },
                label: { type: 'string', description: 'Label pendek di samping kursor virtual (maks 6 kata)' },
                detail: { type: 'string', description: 'Instruksi singkat untuk panel bawah layar' }
              },
              required: ['menu', 'action', 'label']
            }
          }
        },
        required: ['reply', 'steps']
      }
    }];
  }

  function extractApiError(status, rawText) {
    try {
      const parsed = JSON.parse(rawText || '{}');
      const msg = parsed?.error?.message || '';
      if (status === 503) return 'Server Gemini sedang sibuk sementara (503).';
      if (status === 429) return 'Kuota permintaan menit ini penuh (429). Tunggu sebentar lalu coba lagi.';
      if (msg.toLowerCase().includes('api key')) return 'API Key Gemini tidak valid atau sudah dinonaktifkan. Cek kembali di ikon kunci.';
      return `HTTP ${status}${msg ? ' — ' + msg.slice(0, 140) : ''}`;
    } catch (e) {
      return `HTTP ${status}${rawText ? ' — ' + rawText.slice(0, 120) : ''}`;
    }
  }

  function sanitizeSteps(rawSteps) {
    if (!Array.isArray(rawSteps)) return [];
    const allowedActions = ['open_menu', 'click_input', 'highlight_table', 'highlight_card', 'open_history'];
    return rawSteps
      .filter(s => s && s.menu && PAGE_FILES[String(s.menu).toLowerCase()])
      .slice(0, 4)
      .map(s => ({
        menu: String(s.menu).toLowerCase(),
        tab: s.tab ? String(s.tab) : '',
        action: allowedActions.includes(s.action) ? s.action : 'open_menu',
        label: String(s.label || 'Arahkan ke sini').slice(0, 48),
        detail: String(s.detail || s.label || '').slice(0, 140)
      }));
  }

  async function callGemini(question, state, agentOn) {
    const key = getKey();
    if (!key) {
      addLiveTrace('Mode Lokal aktif (tanpa API Key)');
      const localRes = answerLocally(question, state);
      const wantGuide = agentOn && shouldGuideScreen(question) && localRes.guideMatch;
      const tourSteps = wantGuide ? buildLocalTourPlan(localRes.guideMatch, question) : null;
      if (tourSteps) addLiveTrace(`Menyusun ${tourSteps.length} langkah kursor virtual`);
      else addLiveTrace('Menjawab langsung di chat tanpa menggerakkan layar');
      return {
        text: localRes.text,
        source: 'Asisten Lokal (Gratis · Tanpa API Key)',
        tourSteps,
        replayMatch: localRes.guideMatch ? { menu: localRes.guideMatch.menu, tab: localRes.guideMatch.tab, label: localRes.guideMatch.label, hasInput: !!localRes.guideMatch.hasInput } : null
      };
    }

    const recentTurns = messages.slice(-6, -1).map(m => `${m.role === 'user' ? 'Pengguna' : 'Asisten'}: ${m.text}`).join('\n');
    const userInput = recentTurns
      ? `Riwayat percakapan terakhir:\n${recentTurns}\n\nPertanyaan pengguna saat ini: ${question}`
      : question;
    const systemPrompt = buildSystemPrompt(state, agentOn);
    const bodyBase = { system_instruction: systemPrompt, input: userInput };
    if (agentOn) {
      bodyBase.tools = buildGuideToolDeclaration();
    }

    let lastErr = null;
    for (let mIdx = 0; mIdx < MODELS.length; mIdx++) {
      const activeModel = MODELS[mIdx];
      addLiveTrace(mIdx === 0 ? `Memanggil Gemini AI (${activeModel})` : `Pindah ke model cadangan (${activeModel})`);
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: {
          'x-goog-api-key': key,
          'Content-Type': 'application/json'
        },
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
      let reply = '';
      let tourSteps = null;

      // 1. Cek function_call `guide_screen` di dalam steps (Interactions API baru) atau outputs (legacy)
      const listSources = [];
      if (Array.isArray(data.steps)) listSources.push(...data.steps);
      if (Array.isArray(data.outputs)) listSources.push(...data.outputs);

      for (const item of listSources) {
        if (item && item.type === 'function_call' && item.name === 'guide_screen') {
          const args = typeof item.arguments === 'string' ? (() => { try { return JSON.parse(item.arguments); } catch (e) { return {}; } })() : (item.arguments || {});
          const safeSteps = sanitizeSteps(args.steps);
          if (safeSteps.length > 0) tourSteps = safeSteps;
          if (args.reply) reply = String(args.reply);
          addLiveTrace(`Gemini memilih mode Pandu Layar (${safeSteps.length} langkah)`);
          break;
        }
      }

      // 2. Jika bukan function_call, ambil teks jawaban biasa
      if (!reply) {
        reply = data.output_text || '';
        if (!reply && Array.isArray(data.steps)) {
          for (let i = data.steps.length - 1; i >= 0; i--) {
            const s = data.steps[i];
            if (s.type === 'model_output' && Array.isArray(s.content)) {
              const textParts = s.content.filter(c => c.type === 'text' && c.text).map(c => c.text);
              if (textParts.length) { reply = textParts.join('\n'); break; }
            }
          }
        }
        if (!reply && Array.isArray(data.outputs)) {
          const textParts = data.outputs.filter(o => o.type === 'text' && o.text).map(o => o.text);
          if (textParts.length) reply = textParts.join('\n');
        }
      }

      const autoMatch = findBestMenuMatch(question);
      if (reply && !reply.includes('[[') && !reply.includes('.html') && autoMatch) {
        reply += `\n\nPintasan langsung: [[Buka ${autoMatch.label}|${autoMatch.menu}|${autoMatch.tab}]]`;
        addLiveTrace('Menambahkan link pintasan menu otomatis');
      }

      if (!tourSteps && agentOn && shouldGuideScreen(question) && autoMatch) {
        tourSteps = buildLocalTourPlan(autoMatch, question);
        addLiveTrace('Menambahkan langkah panduan kursor otomatis');
      } else if (!tourSteps) {
        addLiveTrace('Jawaban teks biasa (tidak perlu menggerakkan layar)');
      }

      return {
        text: reply || 'Tidak ada teks balasan dari Gemini.',
        source: `Gemini AI (${activeModel})${tourSteps ? ' · Function Call' : ''}`,
        tourSteps,
        replayMatch: autoMatch ? { menu: autoMatch.menu, tab: autoMatch.tab, label: autoMatch.label, hasInput: !!autoMatch.hasInput } : null
      };
    }

    throw lastErr || new Error('Semua model Gemini sedang sibuk sementara.');
  }

  // =========================================================================
  // IN-APP AI AGENT ENGINE — Virtual Cursor + Spotlight + Cross-Page Resume
  // =========================================================================
  function ensureAgentOverlay() {
    if (!document.body) return null;
    let spot = document.getElementById('ai-agent-spotlight');
    let cur = document.getElementById('ai-agent-cursor');
    let hud = document.getElementById('ai-agent-hud');
    if (!spot) {
      spot = document.createElement('div');
      spot.id = 'ai-agent-spotlight';
      spot.className = 'ai-agent-spotlight';
      document.body.appendChild(spot);
    }
    if (!cur) {
      cur = document.createElement('div');
      cur.id = 'ai-agent-cursor';
      cur.className = 'ai-agent-cursor';
      cur.innerHTML = `
        <svg class="ai-agent-cursor-arrow" width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M4 3L20 11.2L12.6 13.4L10.2 21L4 3Z" fill="#141414" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>
        </svg>
        <div class="ai-agent-cursor-pill">
          ${orbAvatar('xs')}
          <span id="ai-agent-cursor-label">Memandu layar...</span>
        </div>
      `;
      document.body.appendChild(cur);
    }
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'ai-agent-hud';
      hud.className = 'ai-agent-hud';
      hud.innerHTML = `
        ${orbAvatar('sm')}
        <div class="ai-agent-hud-text" id="ai-agent-hud-text">AI sedang memandu...</div>
        <button type="button" class="ai-agent-hud-stop" onclick="window.MistyvoriAI.stopTour()">Hentikan</button>
      `;
      document.body.appendChild(hud);
    }
    return { spot, cur, hud };
  }

  function savePendingTour(payload) {
    try {
      if (payload) sessionStorage.setItem(TOUR_STORAGE, JSON.stringify(payload));
      else sessionStorage.removeItem(TOUR_STORAGE);
    } catch (e) { /* ignore */ }
  }

  function loadPendingTour() {
    try {
      const raw = sessionStorage.getItem(TOUR_STORAGE);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function spawnRipple(x, y) {
    if (!document.body || !document.createElement) return;
    const r = document.createElement('div');
    r.className = 'ai-click-ripple';
    r.style.left = `${x}px`;
    r.style.top = `${y}px`;
    document.body.appendChild(r);
    setTimeout(() => { if (r.parentNode) r.parentNode.removeChild(r); }, 600);
  }

  function hideAgentVisuals() {
    activeSpotlightEl = null;
    const spot = document.getElementById('ai-agent-spotlight');
    const cur = document.getElementById('ai-agent-cursor');
    const hud = document.getElementById('ai-agent-hud');
    if (spot) spot.classList.remove('is-visible');
    if (cur) cur.classList.remove('is-visible', 'is-clicking');
    if (hud) hud.classList.remove('is-visible');
  }

  function stopTour() {
    activeTourRunId += 1;
    savePendingTour(null);
    hideAgentVisuals();
  }

  function findVisibleEl(selectors) {
    if (!document.querySelectorAll) return null;
    for (const sel of selectors) {
      const list = document.querySelectorAll(sel);
      for (const el of list) {
        const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : { width: 0, height: 0 };
        if (rect.width > 0 && rect.height > 0) return el;
      }
    }
    return null;
  }

  function resolveStepTarget(step) {
    if (step.action === 'open_menu') {
      const curPage = getCurrentPage();
      if (curPage !== step.menu) {
        return { el: findVisibleEl([`a[data-nav="${step.menu}"]`, `[data-mobile-nav="${step.menu}"]`]), mode: 'nav_page' };
      }
      if (step.tab) {
        const tabBtn = findVisibleEl([`button[onclick*="switchSubTab('${step.tab}')"]`]);
        if (tabBtn) return { el: tabBtn, mode: 'click' };
      }
      return { el: findVisibleEl([`a[data-nav="${step.menu}"]`]), mode: 'highlight' };
    }
    if (step.action === 'click_input') {
      return { el: findVisibleEl(['.panel-toggle-btn', 'button[onclick*="openEditInboundModal"]', 'button[onclick*="syncMarketplaceOrders"]']), mode: 'click_input' };
    }
    if (step.action === 'open_history') {
      return { el: findVisibleEl([`button[onclick*="switchSubTab('history')"]`]), mode: 'click' };
    }
    if (step.action === 'highlight_card') {
      return { el: findVisibleEl(['.sim-card', '.kpi-card', '.card']), mode: 'highlight' };
    }
    return { el: findVisibleEl(['.table-wrap', '.data-table', '.card']), mode: 'highlight' };
  }

  async function moveCursorToElement(el, labelText, hudText, shouldClick, runId) {
    const ov = ensureAgentOverlay();
    if (!ov || !el || runId !== activeTourRunId) return;

    try { if (el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' }); } catch (e) { /* ignore */ }
    await sleep(240);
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
    if (!wasVisible) {
      void ov.spot.offsetWidth;
      ov.spot.classList.remove('is-snap');
    }
    ov.spot.classList.add('is-visible');

    const lblEl = document.getElementById('ai-agent-cursor-label');
    const hudEl = document.getElementById('ai-agent-hud-text');
    if (lblEl) lblEl.textContent = labelText;
    if (hudEl) hudEl.innerHTML = hudText;
    ov.hud.classList.add('is-visible');

    const cx = Math.min(window.innerWidth - 34, Math.max(12, rect.left + rect.width * 0.5));
    const cy = Math.min(window.innerHeight - 34, Math.max(12, rect.top + rect.height * 0.5));
    const flipLeft = cx > window.innerWidth - 220;
    ov.cur.classList.toggle('is-flip-left', flipLeft);
    // Offset transform left when flipped so the arrow tip stays directly on (cx, cy)
    const tx = flipLeft ? Math.max(12, cx - (ov.cur.offsetWidth || 180) + 18) : cx;
    ov.cur.classList.add('is-visible');
    ov.cur.style.transform = `translate(${tx}px, ${cy}px)`;

    await sleep(780);
    if (runId !== activeTourRunId) return;

    if (shouldClick) {
      ov.cur.classList.add('is-clicking');
      spawnRipple(cx, cy);
      await sleep(170);
      ov.cur.classList.remove('is-clicking');
      await sleep(150);
    }
  }

  async function runTour(steps, startIdx = 0, totalCount = null) {
    if (!isAgentEnabled()) return;
    const list = sanitizeSteps(steps);
    if (!list.length) return;

    const total = totalCount || list.length;
    const runId = ++activeTourRunId;

    // Tutup panel chat sementara jika layar sempit agar kursor terlihat lega
    if (window.innerWidth <= 1180) toggle(false);

    for (let i = startIdx; i < list.length; i++) {
      if (runId !== activeTourRunId) return;
      const step = list[i];
      const stepBadge = `<span class="ai-agent-hud-step">Langkah ${i + 1}/${total}</span> ${esc(step.detail || step.label)}`;
      const curPage = getCurrentPage();

      // Jika perlu pindah halaman (.html)
      if (curPage !== step.menu) {
        const navBtn = findVisibleEl([`a[data-nav="${step.menu}"]`, `[data-mobile-nav="${step.menu}"]`]);
        if (navBtn) {
          await moveCursorToElement(navBtn, step.label, stepBadge, true, runId);
        }
        if (runId !== activeTourRunId) return;

        // Simpan sisa langkah supaya otomatis lanjut di halaman tujuan!
        const nextIdx = (step.action === 'open_menu' && step.tab) ? i : i + 1;
        savePendingTour({ steps: list, idx: nextIdx, total, ts: Date.now(), forceTabAfterLoad: step.tab || '' });
        const targetFile = PAGE_FILES[step.menu] + (step.tab ? `?tab=${encodeURIComponent(step.tab)}` : '');
        window.location.href = targetFile;
        return;
      }

      // Sudah di halaman tujuan — jalankan klik sub-tab jika perlu
      if (step.action === 'open_menu' && step.tab) {
        const tabBtn = findVisibleEl([`button[onclick*="switchSubTab('${step.tab}')"]`]);
        if (tabBtn) {
          const isActive = tabBtn.classList && tabBtn.classList.contains('is-active');
          await moveCursorToElement(tabBtn, step.label, stepBadge, !isActive, runId);
          if (!isActive && window.MistyvoriApp?.switchSubTab) {
            window.MistyvoriApp.switchSubTab(step.tab);
            await sleep(340);
          }
        } else if (window.MistyvoriApp?.switchSubTab) {
          window.MistyvoriApp.switchSubTab(step.tab);
          await sleep(280);
        }
        continue;
      }

      const target = resolveStepTarget(step);
      if (target.el) {
        const doClick = target.mode === 'click' || target.mode === 'click_input';
        await moveCursorToElement(target.el, step.label, stepBadge, doClick, runId);
        if (runId !== activeTourRunId) return;
        if (doClick && typeof target.el.click === 'function') {
          target.el.click();
          await sleep(360);
          if (target.mode === 'click_input') {
            const formEl = findVisibleEl(['.input-panel:not(.is-collapsed) form', '.input-panel:not(.is-collapsed)']);
            if (formEl) {
              await moveCursorToElement(formEl, 'Isi data di formulir ini', `<span class="ai-agent-hud-step">Selesai</span> Silakan lengkapi data di formulir ini.`, false, runId);
              await sleep(1600);
            }
          }
        } else {
          await sleep(1500);
        }
      } else {
        await sleep(500);
      }
    }

    if (runId === activeTourRunId) {
      savePendingTour(null);
      hideAgentVisuals();
      if (window.MistyvoriApp?.showToast) window.MistyvoriApp.showToast('Panduan layar selesai!', 'info');
    }
  }

  function resumePendingTour() {
    const pending = loadPendingTour();
    if (!pending || !Array.isArray(pending.steps)) return;
    // Abaikan tour lama (> 2 menit)
    if (Date.now() - (pending.ts || 0) > 120000) {
      savePendingTour(null);
      return;
    }
    if (!isAgentEnabled()) {
      savePendingTour(null);
      return;
    }
    savePendingTour(null);
    runTour(pending.steps, pending.idx || 0, pending.total || pending.steps.length);
  }

  function replayMenuGuide(menu, tab, label, hasInput) {
    if (!isAgentEnabled()) {
      setAgentEnabled(true);
    }
    const plan = buildLocalTourPlan({ menu, tab, label: label || menu, hasInput: !!hasInput }, hasInput ? 'demo input' : 'buka');
    if (plan) runTour(plan, 0, plan.length);
  }

  // --- Drawer UI Rendering ---
  function renderDrawerHeaderState() {
    const statusEl = document.getElementById('ai-mode-badge');
    const sw = document.getElementById('ai-agent-switch');
    const sub = document.getElementById('ai-agent-toggle-sub');
    const hasKey = !!getKey();
    const agentOn = isAgentEnabled();

    if (statusEl) {
      statusEl.textContent = hasKey ? 'Gemini Aktif' : 'Mode Lokal + Link';
      statusEl.className = hasKey ? 'badge badge-green' : 'badge badge-neutral';
    }
    if (sw) {
      sw.classList.toggle('is-on', agentOn);
      sw.setAttribute('aria-checked', agentOn ? 'true' : 'false');
    }
    if (sub) {
      sub.textContent = agentOn
        ? 'Aktif — bisa gerakkan kursor & klik menu otomatis'
        : 'Nonaktif — hanya chatbot teks & link biasa';
    }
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
    const htmlParts = messages.map((m, idx) => {
      if (m.role === 'user') {
        return `<div class="ai-msg is-user"><div class="ai-msg-text">${esc(m.text).replace(/\n/g, '<br>')}</div></div>`;
      }

      const traceHtml = (Array.isArray(m.trace) && m.trace.length > 0) ? `
        <div class="ai-trace-wrap ${m.traceOpen ? 'is-open' : ''}">
          <button type="button" class="ai-trace-head" onclick="window.MistyvoriAI.toggleTrace(${idx})">
            <span class="ai-dots-grid"><span></span><span></span><span></span><span></span></span>
            <span>Selesai · ${esc(m.elapsedText || '1 dtk')}</span>
            <span class="ai-trace-chevron">›</span>
          </button>
          <div class="ai-trace-list">
            ${m.trace.map(t => `<div class="ai-trace-item"><span>${esc(t)}</span></div>`).join('')}
          </div>
        </div>
      ` : '';

      const replayHtml = (agentOn && m.replayMatch && m.replayMatch.menu) ? `
        <div>
          <button type="button" class="ai-guide-btn" onclick="window.MistyvoriAI.replayMenuGuide('${esc(m.replayMatch.menu)}','${esc(m.replayMatch.tab || '')}','${esc(m.replayMatch.label || '')}',${m.replayMatch.hasInput ? 'true' : 'false'})">
            ▶ Pandu di Layar
          </button>
        </div>
      ` : '';

      return `
        ${traceHtml}
        <div class="ai-msg is-ai">
          <div class="ai-msg-text">${formatAiText(m.text)}</div>
          ${replayHtml}
          ${m.source ? `<div class="ai-msg-src">${esc(m.source)}</div>` : ''}
        </div>
      `;
    });

    if (isLoading) {
      htmlParts.push(`
        <div id="ai-live-trace" class="ai-trace-wrap ${liveTraceOpen ? 'is-open' : ''}">
          <button type="button" class="ai-trace-head" onclick="window.MistyvoriAI.toggleTrace('live')">
            <span class="ai-dots-grid is-active"><span></span><span></span><span></span><span></span></span>
            <span class="ai-shimmer-text">${esc(SHIMMER_TEXTS[shimmerIdx])}</span>
            <span class="ai-trace-timer">${esc(formatElapsed(Date.now() - loadingStartMs))}</span>
            <span class="ai-trace-chevron">›</span>
          </button>
          <div class="ai-trace-list">
            ${liveTrace.map(t => `<div class="ai-trace-item"><span>${esc(t)}</span></div>`).join('')}
          </div>
        </div>
      `);
    }

    body.innerHTML = htmlParts.join('');
    body.scrollTop = body.scrollHeight;
  }

  function clearChat() {
    stopTour();
    messages = [{
      role: 'ai',
      text: 'Percakapan dibersihkan. Tanyakan apa saja atau ketik perintah seperti *"tunjukkan cara buat PO"* agar kursor otomatis memandu Anda.'
    }];
    saveMessages();
    renderDrawerContent();
  }

  function mount() {
    if (document.getElementById('ai-fab')) return;
    const ico = (n, s = 15) => (window.MistyvoriIcons ? window.MistyvoriIcons.icon(n, s) : '');
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <button type="button" id="ai-fab" class="ai-fab" onclick="window.MistyvoriAI.toggle()" title="Tanya AI · VLINT">
        ${orbAvatar('sm')} <span>Tanya AI</span>
      </button>

      <aside id="ai-drawer" class="ai-drawer" aria-label="Asisten AI Mistyvori">
        <div class="ai-drawer-head">
          <div class="flex-row" style="gap:10px">
            ${orbAvatar('md')}
            <div>
              <div class="text-bold" style="font-size:13.5px">Tanya AI · VLINT</div>
              <span id="ai-mode-badge" class="badge badge-neutral" style="margin-top:2px;font-size:9.5px;padding:1px 7px">Mode Lokal + Link</span>
            </div>
          </div>
          <div class="flex-row" style="gap:6px">
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.clearChat()" title="Bersihkan Chat">${ico('rotate-ccw', 13)}</button>
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.toggleKeyBox()" title="Atur Gemini API Key">${ico('key', 14)}</button>
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.toggle(false)" title="Tutup">${ico('x', 14)}</button>
          </div>
        </div>

        <div class="ai-agent-toggle-bar">
          <div>
            <div class="ai-agent-toggle-title">Pandu Layar Otomatis</div>
            <div id="ai-agent-toggle-sub" class="ai-agent-toggle-sub">Aktif — bisa gerakkan kursor &amp; klik menu otomatis</div>
          </div>
          <button type="button" id="ai-agent-switch" class="ai-switch is-on" role="switch" aria-checked="true" aria-label="Aktifkan Pandu Layar Otomatis" onclick="window.MistyvoriAI.toggleAgentMode()"></button>
        </div>

        <div id="ai-key-box" class="ai-key-box" style="display:none">
          <label class="form-label" style="font-size:11px">Gemini API Key (Gratis Free Tier · disimpan di browser Anda saja)</label>
          <div class="flex-row" style="gap:6px">
            <input id="ai-api-key-input" type="password" class="form-control mono" placeholder="AIza..." style="height:34px;font-size:11.5px" />
            <button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriAI.applyKey()">Simpan</button>
          </div>
          <div class="ai-key-help">
            Belum punya key? <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Buat API Key Gratis di Google AI Studio →</a>
          </div>
        </div>

        <div class="ai-quick-row">
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Tunjukkan cara isi pesanan baru')">Tunjukkan isi pesanan</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Tunjukkan cara buat PO')">Tunjukkan Buat PO</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Apa beda defect Minor dan Mayor?')">Beda Minor/Mayor?</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Buka menu retur dan tukar produk')">Buka Retur &amp; Tukar</button>
        </div>

        <div id="ai-drawer-body" class="ai-drawer-body"></div>

        <form class="ai-drawer-foot" autocomplete="off" onsubmit="window.MistyvoriAI.handleSubmit(event)">
          <input id="ai-prompt-input" type="text" autocomplete="off" class="form-control" placeholder="Tanya atau ketik: tunjukkan cara buat PO..." style="height:38px;font-size:12.5px" />
          <button type="submit" class="btn btn-coral" style="height:38px;padding:0 14px">${ico('send', 14)}</button>
        </form>
      </aside>
    `;
    document.body.appendChild(wrap);
    ensureAgentOverlay();
    renderDrawerContent();

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') stopTour();
    });
    if (window.addEventListener) {
      window.addEventListener('resize', syncSpotlightRect);
      window.addEventListener('scroll', syncSpotlightRect, true);
    }

    // Lanjutkan panduan kursor otomatis jika baru berpindah halaman .html
    setTimeout(resumePendingTour, 320);
  }

  function toggle(forceState) {
    const drawer = document.getElementById('ai-drawer');
    if (!drawer) return;
    const shouldOpen = typeof forceState === 'boolean' ? forceState : !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', shouldOpen);
    if (shouldOpen) renderDrawerContent();
  }

  function toggleAgentMode() {
    setAgentEnabled(!isAgentEnabled());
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
      window.MistyvoriApp.showToast(val.trim() ? 'Gemini API Key tersimpan — Gemini AI sekarang aktif!' : 'API Key dihapus — kembali ke Mode Lokal + Link.', 'info');
    }
  }

  async function ask(text) {
    const q = String(text || '').trim();
    if (!q || isLoading) return;
    stopTour();
    messages.push({ role: 'user', text: q });
    saveMessages();
    isLoading = true;
    const agentOn = isAgentEnabled();
    startLoadingTrace(`Membaca halaman aktif (${getCurrentPage()})`);
    addLiveTrace(agentOn ? 'Pandu Layar aktif — menilai apakah perlu kursor' : 'Pandu Layar nonaktif — mode chatbot teks');
    renderDrawerContent();
    toggle(true);

    const state = window.MistyvoriApp && window.MistyvoriApp.getState ? window.MistyvoriApp.getState() : window.MistyvoriData.getInitialState();
    let tourToRun = null;
    try {
      const res = await callGemini(q, state, agentOn);
      const elapsedText = formatElapsed(Date.now() - loadingStartMs);
      messages.push({
        role: 'ai',
        text: res.text,
        source: res.source,
        trace: [...liveTrace],
        elapsedText,
        traceOpen: false,
        replayMatch: res.replayMatch || null
      });
      if (agentOn && Array.isArray(res.tourSteps) && res.tourSteps.length > 0) {
        tourToRun = res.tourSteps;
      }
    } catch (err) {
      addLiveTrace(`Fallback lokal: ${err.message}`);
      const localRes = answerLocally(q, state);
      const elapsedText = formatElapsed(Date.now() - loadingStartMs);
      messages.push({
        role: 'ai',
        text: `Koneksi Gemini API gagal (${err.message}). Menampilkan panduan & link lokal:\n\n` + localRes.text,
        source: 'Fallback Lokal + Link',
        trace: [...liveTrace],
        elapsedText,
        traceOpen: false,
        replayMatch: localRes.guideMatch ? { menu: localRes.guideMatch.menu, tab: localRes.guideMatch.tab, label: localRes.guideMatch.label, hasInput: !!localRes.guideMatch.hasInput } : null
      });
    } finally {
      isLoading = false;
      stopLoadingTimer();
      saveMessages();
      renderDrawerContent();
    }

    if (tourToRun && agentOn) {
      await sleep(350);
      runTour(tourToRun, 0, tourToRun.length);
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

  return {
    mount, toggle, toggleAgentMode, setAgentEnabled, isAgentEnabled,
    toggleKeyBox, applyKey, clearChat, toggleTrace,
    navigateTo, formatAiText, replayMenuGuide, stopTour,
    shouldGuideScreen, ask, handleSubmit
  };
})();
