/* ==========================================================================
   Mistyvori Retail — Tanya AI · VLINT (Bagian 1: Gemini API + Link Menu Aktif)
   - Official Gemini Interactions REST API (model: gemini-4-hydrogen, Free Tier)
   - Full Mistyvori Menu & SOP Knowledge Base with Clickable Inline Menu Links
   - Persistent chat history across pages (sessionStorage)
   - Smart Zero-Token Local Assistant fallback when no API key is entered yet
   ========================================================================== */

window.MistyvoriAI = (function () {
  const KEY_STORAGE = 'mistyvori_gemini_api_key_v1';
  const CHAT_STORAGE = 'mistyvori_ai_chat_history_v1';
  const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'];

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
      menu: 'orders', tab: 'process', label: 'Menu Pesanan (Proses & Resi)',
      keywords: ['isi pesanan', 'input pesanan', 'buat pesanan', 'order baru', 'tarik otomatis', 'proses massal', 'cetak resi', 'pesanan', 'shopee', 'tiktok', 'whatsapp', 'instagram'],
      guide: 'Untuk mengisi atau memproses pesanan:\n1. Buka [[Menu Pesanan (Proses & Resi)|orders|process]]\n2. Klik **+ Input** untuk catat pesanan manual (WhatsApp / Instagram / Toko), atau klik **Tarik Otomatis** untuk tarik pesanan marketplace.\n3. Klik **Pilih Baru** → **Proses Massal** → **Cetak Resi** agar pesanan masuk ke antrean tim gudang.'
    },
    {
      menu: 'orders', tab: 'shipping', label: 'Pesanan → Pengiriman & Batas Kirim',
      keywords: ['batas kirim', 'sla', 'tracking', 'pengiriman', 'lacak resi'],
      guide: 'Untuk memantau batas waktu kirim (SLA) & status pengiriman:\n1. Buka [[Pesanan → Tab Pengiriman|orders|shipping]]\n2. Perhatikan label merah (sisa ≤ 4 jam) agar segera diproses dan dikirim sebelum batal otomatis.'
    },
    {
      menu: 'orders', tab: 'cancel', label: 'Pesanan → Batal & Refund',
      keywords: ['batal pesanan', 'pembatalan', 'refund', 'cancel order'],
      guide: 'Untuk mencatat pembatalan pesanan & pengembalian dana (refund):\n1. Buka [[Pesanan → Batal & Refund|orders|cancel]]\n2. Klik **+ Input**, pilih nomor pesanan & alasan batal — stok yang tereservasi otomatis dilepas kembali.'
    },
    {
      menu: 'inbound', tab: 'create_po', label: 'Inbound → Buat PO',
      keywords: ['buat po', 'pesanan pembelian', 'po produksi', 'pesan konveksi', 'order konveksi', 'purchase order', 'inbound'],
      guide: 'Untuk membuat Pesanan Pembelian (PO) ke konveksi hingga cek kualitas (QC):\n1. Buka [[Inbound → Tab Buat PO|inbound|create_po]]\n2. Klik **+ Input**, pilih Konveksi, Produk & Varian, Jumlah Pesanan (pcs), lalu klik **Terbitkan Pesanan Pembelian (PO)**.\n3. Nomor PO (contoh: PO2026001) dibuat otomatis dan jumlah datang awal disamakan dengan PO.\n4. Saat barang fisik tiba, lanjut ke [[Inbound → Terima & QC|inbound|receive]] lalu klik tombol **QC**.'
    },
    {
      menu: 'inbound', tab: 'receive', label: 'Inbound → Terima & QC',
      keywords: ['terima barang', 'terima & qc', 'quality control', 'cek kualitas', 'qc', 'kurang kirim', 'barang masuk'],
      guide: 'Untuk menerima barang datang & melakukan Quality Control (QC):\n1. Buka [[Inbound → Tab Terima & QC|inbound|receive]]\n2. Klik tombol **QC** pada baris PO yang tiba, isi jumlah barang datang, jumlah cacat (jika ada), kategori defect (Minor/Mayor), dan kotak rak tujuan → klik **Simpan & Perbarui Stok**.\n3. Setelah tersimpan, tombol **QC** otomatis berubah menjadi **Edit** dan stok langsung masuk Gudang & Lokasi Rak.'
    },
    {
      menu: 'inbound', tab: 'qc_passed_list', label: 'Inbound → Daftar Lolos QC (Finish Good)',
      keywords: ['lolos qc', 'finish good', 'barang bagus', 'daftar lolos'],
      guide: 'Untuk melihat daftar rinci barang yang lolos QC (Finish Good):\n1. Buka [[Inbound → Daftar Lolos QC|inbound|qc_passed_list]] (atau klik kotak hijau **Lolos Cek (QC)** di kartu Realtime).\n2. Tersedia fitur pencarian, sortir tanggal Terbaru/Terlama, dan tombol Hapus.'
    },
    {
      menu: 'inbound', tab: 'qc_defect_list', label: 'Inbound → Daftar Barang Cacat (Minor/Mayor)',
      keywords: ['barang cacat', 'reject', 'defect', 'minor', 'mayor'],
      guide: 'Untuk memeriksa daftar barang cacat & menentukan Defect Minor atau Mayor:\n1. Buka [[Inbound → Daftar Barang Cacat|inbound|qc_defect_list]] (atau klik kotak merah **Barang Cacat**).\n2. Pilih kolom Defect: **Minor** (otomatis masuk [[Gudang Masuk|multiwh|wh_minor_items]]) atau **Mayor** (otomatis masuk [[Retur & Tukar|exchange|list_retur]]).'
    },
    {
      menu: 'inbound', tab: 'history', label: 'Inbound → Riwayat Edit & Hapus (Restore)',
      keywords: ['riwayat edit', 'riwayat hapus', 'restore', 'kembalikan data', 'hapus po'],
      guide: 'Untuk memantau perubahan Edit/Hapus pada Inbound atau mengembalikan data:\n1. Buka [[Inbound → Riwayat Edit & Hapus|inbound|history]]\n2. Klik tombol **Restore** pada baris yang ingin dikembalikan (simpan QC awal tidak dicatat di sini, khusus Edit & Hapus).'
    },
    {
      menu: 'inbound', tab: 'barcode', label: 'Inbound → Cetak Barcode',
      keywords: ['barcode', 'cetak label', 'stiker barcode', 'batch produksi'],
      guide: 'Untuk mencetak stiker barcode gelombang produksi (batch):\n1. Buka [[Inbound → Tab Barcode|inbound|barcode]]\n2. Pilih nomor PO/Batch di sebelah kiri, lalu klik **Cetak Label**.'
    },
    {
      menu: 'inbound', tab: 'vendors', label: 'Inbound → Daftar & Tambah Vendor',
      keywords: ['vendor', 'konveksi', 'pemasok', 'tambah vendor', 'blacklist', 'nomor hp vendor', 'hubungi vendor'],
      guide: 'Untuk menambah vendor, mengecek alamat/HP, atau blacklist konveksi:\n1. Buka [[Inbound → Tab Vendor|inbound|vendors]]\n2. Klik **+ Input** untuk tambah vendor baru. Klik tombol hijau Nomor HP untuk langsung menghubungi via WhatsApp/Telp, atau klik **Blacklist** untuk menandai vendor bermasalah.'
    },
    {
      menu: 'multiwh', tab: 'transfer', label: 'Gudang & Event → Transfer & Gudang Masuk',
      keywords: ['transfer gudang', 'pindah gudang', 'surat jalan', 'transit', 'gudang masuk', 'total barang gudang', 'gudang'],
      guide: 'Untuk melihat ringkasan Gudang Masuk atau mengirim barang antar-gudang:\n1. Buka [[Menu Gudang & Event|multiwh|transfer]]\n2. Di bagian atas tersedia 3 kartu klik: [[Total Barang Gudang|multiwh|wh_all_items]], [[Total Barang Minor|multiwh|wh_minor_items]], dan [[Total Barang Finish Good|multiwh|wh_finish_items]].\n3. Untuk transfer, klik **+ Input** → pilih lokasi asal & tujuan → kirim ke **Transit** → penerima klik **Konfirmasi Terima**.'
    },
    {
      menu: 'multiwh', tab: 'event', label: 'Gudang & Event → Pameran / Event 7 Hari',
      keywords: ['event', 'pameran', 'bazar', 'selisih event', 'stok event'],
      guide: 'Untuk menghitung stok & audit selisih pameran 7 hari:\n1. Buka [[Gudang & Event → Tab Event|multiwh|event]]\n2. Klik **+ Input** untuk mengisi stok dikirim, terjual, rusak, dan aktual kembali — sistem otomatis menghitung selisih & PIC.'
    },
    {
      menu: 'multiwh', tab: 'locations_7', label: 'Gudang & Event → 7 Lokasi Penyimpanan',
      keywords: ['7 lokasi', 'toko bandung', 'cabang', 'area retur', 'area cacat'],
      guide: 'Untuk melihat isi stok di 7 lokasi penyimpanan resmi (Gudang Pusat, Toko Bandung, Cabang, Event, Retur, Cacat, Transit):\nBuka [[Gudang & Event → Tab 7 Lokasi|multiwh|locations_7]].'
    },
    {
      menu: 'multiwh', tab: 'opname', label: 'Gudang & Event → Stock Opname',
      keywords: ['opname', 'stock opname', 'hitung fisik', 'koreksi stok'],
      guide: 'Untuk melakukan Stock Opname (hitung fisik vs sistem):\n1. Buka [[Gudang & Event → Tab Opname|multiwh|opname]]\n2. Klik **+ Input → Mulai Sesi**, masukkan angka fisik di kolom Fisik, lalu klik **Ajukan Koreksi Selisih**.'
    },
    {
      menu: 'locations', tab: 'putaway', label: 'Menu Lokasi Rak (Atur & Peta Rak)',
      keywords: ['lokasi rak', 'rak', 'zona', 'kotak', 'bin', 'peta rak', 'alamat simpan'],
      guide: 'Untuk mengatur atau melihat alamat penyimpanan Zona–Rak–Kotak (Bin):\n1. Buka [[Lokasi Rak → Atur Rak|locations|putaway]] untuk menempatkan/memindahkan SKU ke rak.\n2. Atau buka [[Lokasi Rak → Peta Rak|locations|map]] untuk melihat denah visual Zona A, B, dan C.'
    },
    {
      menu: 'fulfillment', tab: 'picking', label: 'Kemas & Kirim (Scanner Ambil, Kemas & Ekspedisi)',
      keywords: ['kemas', 'kirim', 'picking', 'packing', 'picker', 'packer', 'scanner', 'ambil barang', 'ekspedisi', 'serah kurir', 'produktivitas staf'],
      guide: 'Untuk memproses pengambilan, pengemasan, dan penyerahan ke kurir (9 langkah):\n1. [[Kemas & Kirim → Tab Ambil|fulfillment|picking]] (Picker scan barcode di HP sesuai Zona–Rak–Kotak).\n2. [[Kemas & Kirim → Tab Kemas|fulfillment|packing]] (Packer cek ulang barcode & jumlah + cetak resi — salah warna/size/qty otomatis ditolak).\n3. [[Kemas & Kirim → Tab Ekspedisi|fulfillment|shipping]] (Serah ke kurir & kurangi stok fisik otomatis).'
    },
    {
      menu: 'exchange', tab: 'submit', label: 'Menu Retur & Tukar Produk',
      keywords: ['retur', 'tukar', 'penukaran', 'tukar ukuran', 'tukar warna', 'tukar model', 'unboxing'],
      guide: 'Untuk mengelola retur barang Mayor atau pengajuan penukaran pelanggan (maks. 2 hari, video unboxing, tarif Rp25k/30k/35k):\n1. Buka [[Menu Retur & Tukar|exchange|submit]] lalu klik **+ Input** untuk pengajuan baru.\n2. Di bagian atas tersedia 3 kartu klik: [[Total Retur & Tukar|exchange|list_all]], [[Total Menu Retur|exchange|list_retur]], dan [[Total Menu Tukar|exchange|list_tukar]].\n3. Untuk pemeriksaan barang kembali & kirim ulang, buka [[Retur & Tukar → Cek & Kirim|exchange|inspect]].'
    },
    {
      menu: 'products', tab: 'sku', label: 'Produk & Stok (Katalog SKU & Sinkron 9 Kanal)',
      keywords: ['produk', 'sku', 'katalog', 'tambah produk', 'harga kanal', 'sinkron stok', 'safety stock', 'stok aman', 'kanal jual'],
      guide: 'Untuk mengelola katalog produk, generator kode SKU, dan sinkronisasi stok 9 kanal:\n1. [[Produk & Stok → Katalog SKU|products|sku]] (klik **+ Input** untuk Generate SKU otomatis, atau klik **Harga** / **Riwayat**).\n2. [[Produk & Stok → Sinkron Stok|products|sync]] (atur Stok Aman / Safety Stock & tombol Sinkron Ulang).\n3. [[Produk & Stok → Kanal Jual|products|channels]] (cek status 9 kanal penjualan).'
    },
    {
      menu: 'pos', tab: 'pos', label: 'Menu Kasir (POS) Toko & Pameran',
      keywords: ['kasir', 'pos', 'toko offline', 'struk', 'qris', 'bayar toko', 'foto produk'],
      guide: 'Untuk melayani penjualan tatap muka di Toko Bandung atau booth Pameran:\n1. Buka [[Menu Kasir (POS)|pos|pos]]\n2. Pilih lokasi (**Toko Bandung** atau **Pameran 7 Hari**), klik kartu foto produk untuk masuk keranjang, pilih metode bayar (QRIS/Tunai/Transfer), lalu klik **Bayar & Potong Stok**.\n3. Klik **+ Input** di atas jika ingin menambahkan produk baru beserta fotonya.'
    },
    {
      menu: 'intelligence', tab: 'capital', label: 'Menu Analisis Stok & Modal Tertahan',
      keywords: ['modal tertahan', 'analisis stok', 'stok mati', 'dead stock', 'slow moving', 'fast moving', 'umur stok', 'cuci gudang', 'reorder', 'pesan ulang'],
      guide: 'Untuk memantau nilai modal kerja yang tertahan di stok & menyusun strategi pencairan:\n1. [[Analisis Stok → Modal Stok|intelligence|capital]] (lihat total modal tertahan & umur stok).\n2. [[Analisis Stok → Indikator|intelligence|indicators]] (8 indikator kesehatan stok dalam bahasa sederhana).\n3. [[Analisis Stok → Rencana|intelligence|actions]] (catat rencana cuci gudang, bundling, atau pesan ulang).'
    },
    {
      menu: 'dashboard', tab: 'overview', label: 'Menu Dashboard (Ringkasan & Analitik Jual)',
      keywords: ['dashboard', 'ringkasan', 'grafik', 'omzet', 'analitik jual', 'warna terlaris', 'ukuran terlaris', 'laporan owner'],
      guide: 'Untuk memantau ringkasan bisnis, grafik vendor, dan performa omzet:\n1. [[Dashboard → Ringkasan|dashboard|overview]] (4 kartu KPI utama & grafik kualitas).\n2. [[Dashboard → Analitik Jual|dashboard|analytics]] (omzet per kanal, warna/ukuran terlaris, dan performa koleksi).'
    },
    {
      menu: 'finance', tab: 'placeholder', label: 'Menu Keuangan',
      keywords: ['keuangan', 'akuntansi', 'pembukuan', 'laporan keuangan'],
      guide: 'Halaman [[Menu Keuangan|finance|placeholder]] saat ini disiapkan sebagai penampung integrasi modul Keuangan & Akuntansi yang sedang dikerjakan terpisah.'
    }
  ];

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
        text: 'Halo! Saya asisten **Tanya AI Mistyvori**. Tanyakan apa saja — mulai dari *di mana tempat isi pesanan*, *cara buat PO & QC*, hingga ringkasan data stok. Jawaban akan disertai **link langsung ke menu** yang Anda cari.'
      }
    ];
  }

  function saveMessages() {
    try { sessionStorage.setItem(CHAT_STORAGE, JSON.stringify(messages.slice(-24))); } catch (e) { /* ignore */ }
  }

  let messages = loadMessages();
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

  function fmt(n) {
    return new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0));
  }

  // Navigasi langsung saat user klik link menu di dalam balon chat AI
  function navigateTo(menu, tab, event) {
    if (event && event.preventDefault) event.preventDefault();
    const targetFile = PAGE_FILES[menu];
    if (!targetFile) return;

    // Jika sedang di halaman yang sama, langsung ganti tab tanpa reload
    const currentPage = document.body && document.body.getAttribute ? document.body.getAttribute('data-page') : null;
    if (currentPage === menu && window.MistyvoriApp && window.MistyvoriApp.switchSubTab) {
      if (tab) window.MistyvoriApp.switchSubTab(tab);
      if (window.innerWidth <= 1024) toggle(false);
      if (window.MistyvoriApp.showToast) window.MistyvoriApp.showToast(`Membuka bagian ${tab || menu}`, 'info');
      return;
    }

    // Jika halaman berbeda, arahkan ke halaman + tab tujuan (chat history tetap aman di sessionStorage)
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

    // 1. Tangkap format [[Label|menu|tab]]
    let safeSource = String(rawText || '').replace(/\[\[([^|\]]+)\|([a-z]+)(?:\|([a-z0-9_]+))?\]\]/gi, (_, label, menu, tab) => {
      const mKey = String(menu || '').toLowerCase();
      const tKey = tab ? String(tab) : '';
      if (!PAGE_FILES[mKey]) return label;
      const href = PAGE_FILES[mKey] + (tKey ? `?tab=${encodeURIComponent(tKey)}` : '');
      const idx = tokens.length;
      tokens.push(`<a href="${esc(href)}" class="ai-nav-link" onclick="window.MistyvoriAI.navigateTo('${esc(mKey)}','${esc(tKey)}',event)">${esc(label)} →</a>`);
      return placeholder(idx);
    });

    // 2. Tangkap juga format markdown [Label](namafile.html?tab=...) jika Gemini memakainya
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

    // 3. Escape HTML seluruh sisa teks agar 100% aman dari XSS
    let html = esc(safeSource);

    // 4. Bold (**teks**) dan Italic (*teks*) ringan + baris baru
    html = html
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');

    // 5. Kembalikan link tombol menu yang sudah aman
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
      currentPage: (document.body && document.body.getAttribute && document.body.getAttribute('data-page')) || 'orders',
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

  function answerLocally(question, state) {
    const q = String(question || '').toLowerCase();
    const ctx = buildContext(state);
    const isHowOrWhere = q.includes('cara') || q.includes('dimana') || q.includes('di mana') || q.includes('tempat') || q.includes('menu');

    // 1. Cek pertanyaan spesifik data angka bisnis terlebih dahulu (kecuali jika menanyakan "cara/dimana" menu cacat/defect)
    if ((q.includes('berapa') || q.includes('total') || (q.includes('cek') && !isHowOrWhere)) && (q.includes('modal') || q.includes('tertahan') || q.includes('90'))) {
      if (!ctx.aging.length) {
        return 'Total modal tertahan saat ini **Rp0** (belum ada stok masuk dari Inbound QC).\n\nMulai buat PO di [[Inbound → Buat PO|inbound|create_po]] atau lihat rinciannya di [[Analisis Stok|intelligence|capital]].';
      }
      const items = ctx.aging.map(x => `• ${x.product}: ${fmt(x.stock)} pcs × ${fmtRp(x.hpp)} = **${fmtRp(x.stock * x.hpp)}** (${x.ageDays} hari)`).join('\n');
      return `Total modal tertahan saat ini **${fmtRp(ctx.totalCapital)}** (≥ 90 hari: **${fmtRp(ctx.slowCapital90Days)}**):\n${items}\n\nBuka rincian lengkapnya di [[Analisis Stok → Modal Stok|intelligence|capital]].`;
    }

    if ((q.includes('berapa') || q.includes('total') || q.includes('ringkasan')) && !isHowOrWhere && !q.includes('cacat') && !q.includes('defect') && !q.includes('reject') && (q.includes('gudang') || q.includes('finish') || q.includes('minor'))) {
      return `Ringkasan **Gudang Masuk** saat ini:\n• Total Barang Gudang: **${fmt(ctx.finishGoodPcs + ctx.minorDefectPcs)} pcs**\n• Total Finish Good (Lolos QC): **${fmt(ctx.finishGoodPcs)} pcs**\n• Total Barang Minor: **${fmt(ctx.minorDefectPcs)} pcs**\n• Cacat Mayor (masuk Retur): **${fmt(ctx.mayorDefectPcs)} pcs**\n\nLihat daftar lengkapnya di [[Gudang & Event|multiwh|transfer]] atau [[Daftar Finish Good|multiwh|wh_finish_items]].`;
    }

    if (q.includes('ganti peran') || q.includes('peran') || q.includes('role') || q.includes('akses')) {
      return 'Untuk mengganti peran tampilan (**Owner**, **Penjualan**, **Gudang**, **Tim Event**, atau **Semua Akses**):\nKlik tombol **OW · PN · GD** di pojok kanan atas layar (atau kartu peran di kiri bawah sidebar). Menu kiri otomatis menyesuaikan tugas divisi yang dipilih.';
    }

    // 2. Cocokkan pertanyaan navigasi / "dimana" / "bagaimana cara" ke seluruh peta menu Mistyvori
    const matched = findBestMenuMatch(q);
    if (matched) {
      return matched.guide;
    }

    // 3. Fallback ringkasan bisnis + pintasan menu utama
    const hasKey = !!getKey();
    const tipLine = hasKey ? '' : '\n\n*Tip: Klik ikon kunci (🔑) di kanan atas untuk mengaktifkan **Gemini AI** agar bisa tanya jawab bebas.*';
    return `Ringkasan kondisi Mistyvori saat ini:\n• Pesanan baru: **${ctx.newOrders}** dari ${ctx.totalOrders} pesanan\n• Inbound PO: **${ctx.totalInboundPO} PO** (Finish Good: **${fmt(ctx.finishGoodPcs)} pcs**, Minor: **${fmt(ctx.minorDefectPcs)} pcs**, Mayor: **${fmt(ctx.mayorDefectPcs)} pcs**)\n• Modal tertahan: **${fmtRp(ctx.totalCapital)}**\n\nPintasan cepat menu:\n[[Pesanan|orders|process]] [[Inbound → Buat PO|inbound|create_po]] [[Gudang & Event|multiwh|transfer]] [[Kasir (POS)|pos|pos]]${tipLine}`;
  }

  function buildSystemPrompt(state) {
    const ctx = buildContext(state);
    const routesList = MENU_DIRECTORY.map(m => `- [[${m.label}|${m.menu}|${m.tab}]] : ${m.keywords.slice(0, 6).join(', ')}`).join('\n');

    return `Kamu adalah asisten AI resmi aplikasi **Mistyvori Retail** (sistem Omnichannel, Kasir POS, dan Gudang untuk brand modest fashion Mistyvori Bandung).
Tugasmu:
1. Jawab pertanyaan pengguna dengan bahasa Indonesia yang ramah, ringkas, mudah dipahami orang awam, dan praktis langkah demi langkah.
2. SETIAP kali kamu menyebut menu, halaman, atau tempat melakukan sesuatu, WAJIB sertakan link klik langsung memakai format persis: [[Nama Link|menuKey|tabKey]]
   Contoh benar:
   - "Untuk mengisi pesanan manual atau tarik otomatis, buka [[Menu Pesanan|orders|process]] lalu klik tombol **+ Input**."
   - "Untuk menerbitkan PO baru, masuk ke [[Inbound → Buat PO|inbound|create_po]]."
   - "Setelah barang tiba, klik tombol **QC** di [[Inbound → Terima & QC|inbound|receive]]."
3. Jangan mengarang menuKey atau tabKey di luar daftar resmi berikut:
${routesList}

Data aktual sistem saat ini (JSON):
${JSON.stringify(ctx)}

Aturan alur penting Mistyvori:
- Inbound: Buat PO dulu (tab paling kiri) → Terima & QC (klik tombol QC → setelah simpan berubah jadi Edit; tombol Hapus & Edit masuk ke Riwayat yang bisa di-Restore; simpan QC awal tidak masuk Riwayat).
- Barang Cacat QC: pilih Defect **Minor** → otomatis masuk **Gudang Masuk (Total Barang Minor)**; pilih **Mayor** → otomatis masuk **Retur & Tukar (Total Menu Retur)**.
- Kemas & Kirim: 9 langkah (Ambil via HP Scanner → Cek Ulang Packer tolak jika salah warna/ukuran/qty → Serah Ekspedisi kurangi stok fisik).
- Retur & Tukar: aturan maksimal 2 hari, wajib video unboxing, tarif layanan Rp25.000 (ukuran), Rp30.000 (warna), Rp35.000 (model) + selisih harga.`;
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

  async function callGemini(question, state) {
    const key = getKey();
    if (!key) return { text: answerLocally(question, state), source: 'Asisten Lokal (Gratis · Tanpa API Key)' };

    const recentTurns = messages.slice(-6, -1).map(m => `${m.role === 'user' ? 'Pengguna' : 'Asisten'}: ${m.text}`).join('\n');
    const userInput = recentTurns
      ? `Riwayat percakapan terakhir:\n${recentTurns}\n\nPertanyaan pengguna saat ini: ${question}`
      : question;
    const systemPrompt = buildSystemPrompt(state);

    let lastErr = null;
    for (let mIdx = 0; mIdx < MODELS.length; mIdx++) {
      const activeModel = MODELS[mIdx];
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: {
          'x-goog-api-key': key,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: activeModel,
          system_instruction: systemPrompt,
          input: userInput
        })
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        lastErr = new Error(extractApiError(res.status, errText));
        // Jika model sedang sibuk/overloaded/rate-limit, otomatis coba model cadangan berikutnya
        if ([429, 500, 502, 503, 504, 404].includes(res.status) && mIdx < MODELS.length - 1) {
          continue;
        }
        throw lastErr;
      }

      const data = await res.json();
      let reply = data.output_text || '';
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

      // Jika Gemini menjawab tanpa menyertakan [[...]] padahal pertanyaan cocok dengan sebuah menu, tambahkan link pintasan otomatis di akhir
      if (reply && !reply.includes('[[') && !reply.includes('.html')) {
        const autoMatch = findBestMenuMatch(question);
        if (autoMatch) {
          reply += `\n\nPintasan langsung: [[Buka ${autoMatch.label}|${autoMatch.menu}|${autoMatch.tab}]]`;
        }
      }

      return { text: reply || 'Tidak ada teks balasan dari Gemini.', source: `Gemini AI (${activeModel})` };
    }

    throw lastErr || new Error('Semua model Gemini sedang sibuk sementara.');
  }

  function renderDrawerContent() {
    const body = document.getElementById('ai-drawer-body');
    const keyArea = document.getElementById('ai-key-box');
    const statusEl = document.getElementById('ai-mode-badge');
    const hasKey = !!getKey();

    if (statusEl) {
      statusEl.textContent = hasKey ? 'Gemini Aktif' : 'Mode Lokal + Link';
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
        <div class="ai-msg-text">${m.role === 'user' ? esc(m.text).replace(/\n/g, '<br>') : formatAiText(m.text)}</div>
        ${m.source ? `<div class="ai-msg-src">${esc(m.source)}</div>` : ''}
      </div>
    `).join('') + (isLoading ? `<div class="ai-msg is-ai"><div class="ai-msg-text">Sedang menyiapkan jawaban &amp; link menu...</div></div>` : '');
    body.scrollTop = body.scrollHeight;
  }

  function clearChat() {
    messages = [{
      role: 'ai',
      text: 'Percakapan dibersihkan. Tanyakan cara pakai menu apa saja (misal: *di mana isi pesanan?*, *cara buat PO?*, atau *cek barang cacat*) — saya akan sertakan link langsung ke menunya.'
    }];
    saveMessages();
    renderDrawerContent();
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
              <span id="ai-mode-badge" class="badge badge-neutral" style="margin-top:2px;font-size:9.5px;padding:1px 7px">Mode Lokal + Link</span>
            </div>
          </div>
          <div class="flex-row" style="gap:6px">
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.clearChat()" title="Bersihkan Chat">${ico('rotate-ccw', 13)}</button>
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.toggleKeyBox()" title="Atur Gemini API Key">${ico('key', 14)}</button>
            <button type="button" class="icon-btn-sm" onclick="window.MistyvoriAI.toggle(false)" title="Tutup">${ico('x', 14)}</button>
          </div>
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
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Di mana tempat isi pesanan baru?')">Di mana isi pesanan?</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Bagaimana cara buat PO dan QC?')">Cara Buat PO &amp; QC?</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Bagaimana cek barang cacat Minor dan Mayor?')">Barang cacat Minor/Mayor?</button>
          <button type="button" class="ai-chip" onclick="window.MistyvoriAI.ask('Di mana menu retur dan tukar produk?')">Cara Retur &amp; Tukar?</button>
        </div>

        <div id="ai-drawer-body" class="ai-drawer-body"></div>

        <form class="ai-drawer-foot" autocomplete="off" onsubmit="window.MistyvoriAI.handleSubmit(event)">
          <input id="ai-prompt-input" type="text" autocomplete="off" class="form-control" placeholder="Tanya apa saja (misal: di mana isi pesanan?)..." style="height:38px;font-size:12.5px" />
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
      window.MistyvoriApp.showToast(val.trim() ? 'Gemini API Key tersimpan — Gemini AI sekarang aktif!' : 'API Key dihapus — kembali ke Mode Lokal + Link.', 'info');
    }
  }

  async function ask(text) {
    const q = String(text || '').trim();
    if (!q || isLoading) return;
    messages.push({ role: 'user', text: q });
    saveMessages();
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
        text: `Koneksi Gemini API gagal (${err.message}). Menampilkan panduan & link lokal:\n\n` + answerLocally(q, state),
        source: 'Fallback Lokal + Link'
      });
    } finally {
      isLoading = false;
      saveMessages();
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

  return { mount, toggle, toggleKeyBox, applyKey, clearChat, navigateTo, formatAiText, ask, handleSubmit };
})();
