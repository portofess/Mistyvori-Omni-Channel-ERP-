/* ==========================================================================
   Mistyvori Integrated Retail System — Master Dataset (All 8 Main Menus)
   Includes exact acceptance simulations for Omnichannel + WMS A, B, C, D, E, F
   ========================================================================== */

window.MistyvoriData = (function () {
  const initialData = {
    meta: {
      brand: 'Mistyvori',
      systemName: 'Mistyvori Retail',
      edition: 'Sistem Terpadu v2.0',
      lastSyncAt: '31 Des 2026 · 08:30 WIB',
      autoSyncEnabled: true
    },

    // =====================================================================
    // CATALOG / MASTER PRODUK (Dipakai untuk Dropdown Input di Semua Menu)
    // =====================================================================
    catalog: [
      { sku: 'AZT-BLK-SM', name: 'Aziza Tunik', color: 'Hitam', size: 'SM', sellPrice: 414000, hpp: 150000, defaultBin: 'A-01-02' },
      { sku: 'AZT-BLK-LXL', name: 'Aziza Tunik', color: 'Hitam', size: 'LXL', sellPrice: 414000, hpp: 150000, defaultBin: 'A-01-03' },
      { sku: 'AZT-CRM-SM', name: 'Aziza Tunik', color: 'Cream', size: 'SM', sellPrice: 414000, hpp: 150000, defaultBin: 'B-03-01' },
      { sku: 'RMT-MCH-SM', name: 'Ruma Tunik', color: 'Mocha', size: 'SM', sellPrice: 294000, hpp: 110000, defaultBin: 'B-01-01' },
      { sku: 'LND-SGE-SM', name: 'Lana Dress', color: 'Sage', size: 'SM', sellPrice: 334000, hpp: 140000, defaultBin: 'A-02-01' },
      { sku: 'ZKK-NVY-LXL', name: 'Zea Koko', color: 'Navy', size: 'LXL', sellPrice: 264000, hpp: 132000, defaultBin: 'B-02-01' },
      { sku: 'FRK-WHT-SM', name: 'Fara Koko', color: 'Putih Tulang', size: 'SM', sellPrice: 264000, hpp: 128000, defaultBin: 'B-02-02' },
      { sku: 'SCF-CRM-ALL', name: 'Voal Daily Scarf', color: 'Cream', size: 'All Size', sellPrice: 99000, hpp: 42000, defaultBin: 'C-01-01' }
    ],

    // =====================================================================
    // MENU 1: PESANAN PENJUALAN (KOSONG DARI 0 — SIAP INPUT / TARIK OTOMATIS)
    // =====================================================================
    orders: [],

    // Antrean simulasi saat tombol "Tarik Pesanan Otomatis" diklik
    syncQueueTemplates: [
      { channel: 'Shopee', customer: 'Mega Wulandari', phone: '0812-6655-3100', sku: 'AZT-CRM-SM', product: 'Aziza Tunik (Cream · SM)', qty: 1, total: 414000, courier: 'SPX Express', slaHoursLeft: 4.5 },
      { channel: 'TikTok Shop', customer: 'Zahra Aliyah', phone: '0878-4411-9022', sku: 'SCF-CRM-ALL', product: 'Voal Daily Scarf (Cream)', qty: 3, total: 297000, courier: 'J&T Express', slaHoursLeft: 2.0 },
      { channel: 'Website Mistyvori', customer: 'Luthfi Hakim', phone: '0811-2233-4455', sku: 'ZKK-NVY-LXL', product: 'Zea Koko (Navy · LXL)', qty: 1, total: 264000, courier: 'JNE Reguler', slaHoursLeft: 9.0 }
    ],

    // =====================================================================
    // MENU 2 (A): INBOUND (MASTER KONVEKSI TETAP ADA, DATA INPUT MULAI DARI 0)
    // =====================================================================
    vendors: [
      { id: 'VND-01', name: 'Konveksi Berkah Textile', city: 'Bandung', specialty: 'Tunik & Dress', address: 'Jl. Cisirung No. 48, Dayeuhkolot, Kab. Bandung', phone: '0812-2211-4401', blacklisted: false, blacklistReason: '', totalPO: 0, totalReceived: 0, totalPassed: 0, totalRejected: 0, totalShortage: 0 },
      { id: 'VND-02', name: 'CV Rapi Jahit Modest', city: 'Cimahi', specialty: 'Koko & Kemeja', address: 'Jl. Leuwigajah No. 112, Cimahi Selatan', phone: '0813-9400-8821', blacklisted: false, blacklistReason: '', totalPO: 0, totalReceived: 0, totalPassed: 0, totalRejected: 0, totalShortage: 0 },
      { id: 'VND-03', name: 'Atelier Sinar Garment', city: 'Bandung', specialty: 'Outerwear & Family', address: 'Jl. Soekarno Hatta No. 305, Bandung Kidul', phone: '0811-2244-7790', blacklisted: false, blacklistReason: '', totalPO: 0, totalReceived: 0, totalPassed: 0, totalRejected: 0, totalShortage: 0 },
      { id: 'VND-04', name: 'Sentra Scarf Nusantara', city: 'Majalaya', specialty: 'Scarf & Mukena', address: 'Jl. Raya Laswi No. 19, Majalaya, Kab. Bandung', phone: '0857-2009-3318', blacklisted: false, blacklistReason: '', totalPO: 0, totalReceived: 0, totalPassed: 0, totalRejected: 0, totalShortage: 0 },
      { id: 'VND-05', name: 'Konveksi Al-Falah', city: 'Garut', specialty: 'Pakaian Anak & Tunik', address: 'Jl. Ahmad Yani No. 74, Garut Kota', phone: '0821-1880-5502', blacklisted: false, blacklistReason: '', totalPO: 0, totalReceived: 0, totalPassed: 0, totalRejected: 0, totalShortage: 0 }
    ],

    inboundHistory: [],

    inboundOrders: [],

    inboundTrend: [
      { month: 'JUL', po: 0, passed: 0 },
      { month: 'AGU', po: 0, passed: 0 },
      { month: 'SEP', po: 0, passed: 0 },
      { month: 'OKT', po: 0, passed: 0 },
      { month: 'NOV', po: 0, passed: 0 },
      { month: 'DES', po: 0, passed: 0 }
    ],

    // =====================================================================
    // MENU 3 (B): BANYAK GUDANG & PAMERAN (MASTER 7 LOKASI TETAP ADA, ISI = 0)
    // =====================================================================
    warehouses: [
      { id: 'WH-MAIN', name: 'Gudang Pusat (Main Warehouse)', category: 'Gudang Utama', fungsi: 'Gudang pusat penyimpanan & kirim online', address: 'Kawasan Gudang Kopo, Bandung', totalPcs: 0, capacity: 12000, pic: 'Hendra Wijaya', sellable: true },
      { id: 'WH-STR-BDG', name: 'Toko Bandung (Store Bandung)', category: 'Toko Utama', fungsi: 'Stok penjualan toko flagship Bandung', address: 'Jl. Cendana No. 10, Bandung Wetan', totalPcs: 0, capacity: 2200, pic: 'Nadia Putri', sellable: true },
      { id: 'WH-STR-OTH', name: 'Toko Cabang Lainnya', category: 'Toko Cabang', fungsi: 'Stok cabang retail Jakarta & Surabaya', address: 'FX Sudirman & Tunjungan', totalPcs: 0, capacity: 1800, pic: 'Arif Rahman', sellable: true },
      { id: 'WH-EVENT', name: 'Gudang Pameran (Event Warehouse)', category: 'Pameran & Bazar', fungsi: 'Stok khusus pameran dan bazar aktif', address: 'Trans Convention Center (7 Hari)', totalPcs: 0, capacity: 2500, pic: 'Raka Pratama', sellable: true },
      { id: 'WH-RET', name: 'Area Barang Retur (Return Area)', category: 'Pemeriksaan', fungsi: 'Barang retur & tukar sedang diperiksa', address: 'Gudang Pusat — Zona Karantina 1', totalPcs: 0, capacity: 400, pic: 'Dina Rahmawati', sellable: false },
      { id: 'WH-REJ', name: 'Area Barang Cacat (Reject Area)', category: 'Karantina Cacat', fungsi: 'Barang cacat hasil cek kualitas & event', address: 'Gudang Pusat — Zona Karantina 2', totalPcs: 0, capacity: 500, pic: 'Budi Santoso', sellable: false },
      { id: 'WH-TRN', name: 'Dalam Perjalanan (Transit)', category: 'Sedang Dikirim', fungsi: 'Barang dalam perpindahan antar-gudang', address: 'Kurir Internal / Ekspedisi Cabang', totalPcs: 0, capacity: 1000, pic: 'Otomatis Sistem', sellable: false }
    ],

    activeEvent: {
      id: 'EVT-2027-01',
      name: 'Pameran / Bazar Aktif (7 Hari)',
      duration: '7 Hari',
      location: 'Trans Convention Center, Bandung',
      pic: 'Raka Pratama (Penanggung Jawab Event)',
      transferRef: '-',
      sentQty: 0,
      soldQty: 0,
      damagedQty: 0,
      actualReturnQty: 0,
      missingBreakdown: [],
      movementHistory: []
    },

    transfers: [],

    // =====================================================================
    // MENU 4 (C): LOKASI RAK & KOTAK (MASTER 15 ALAMAT TETAP ADA, ISI = 0)
    // =====================================================================
    bins: [
      { id: 'A-01-01', zone: 'A', rack: '01', bin: '01', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'A-01-02', zone: 'A', rack: '01', bin: '02', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'A-01-03', zone: 'A', rack: '01', bin: '03', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'A-01-04', zone: 'A', rack: '01', bin: '04', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'A-02-01', zone: 'A', rack: '02', bin: '01', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'A-02-02', zone: 'A', rack: '02', bin: '02', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'A-02-03', zone: 'A', rack: '02', bin: '03', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'B-01-01', zone: 'B', rack: '01', bin: '01', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'B-01-02', zone: 'B', rack: '01', bin: '02', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'B-02-01', zone: 'B', rack: '02', bin: '01', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'B-02-02', zone: 'B', rack: '02', bin: '02', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'B-03-01', zone: 'B', rack: '03', bin: '01', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'B-03-02', zone: 'B', rack: '03', bin: '02', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'C-01-01', zone: 'C', rack: '01', bin: '01', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 300, batch: '-' },
      { id: 'C-01-02', zone: 'C', rack: '01', bin: '02', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' }
    ],

    // =====================================================================
    // MENU 5 (D): AMBIL BARANG, KEMAS & KIRIM (KOSONG DARI 0)
    // =====================================================================
    fulfillmentTasks: [],

    staffProductivity: [
      { id: 'STF-01', name: 'Rizky Pratama', role: 'Pengambil Barang (Picker)', completedToday: 0, avgMinutes: 0, scanAccuracy: 100.0, errorsBlocked: 0 },
      { id: 'STF-02', name: 'Andi Saputra', role: 'Pengambil Barang (Picker)', completedToday: 0, avgMinutes: 0, scanAccuracy: 100.0, errorsBlocked: 0 },
      { id: 'STF-03', name: 'Siti Aisyah', role: 'Pengecek & Pengemas (Packer)', completedToday: 0, avgMinutes: 0, scanAccuracy: 100.0, errorsBlocked: 0 },
      { id: 'STF-04', name: 'Putri Ayu', role: 'Pengecek & Pengemas (Packer)', completedToday: 0, avgMinutes: 0, scanAccuracy: 100.0, errorsBlocked: 0 }
    ],

    // =====================================================================
    // MENU 6 (E): RETUR & PENUKARAN (MASTER ATURAN TETAP ADA, DATA = KOSONG)
    // =====================================================================
    exchangeChannelRules: [
      { channel: 'Website Mistyvori', maxDays: 2, feeSize: 25000, feeColor: 30000, feeModel: 35000, requireVideo: true, note: 'Aturan resmi halaman produk Mistyvori (maks. 2 hari)' },
      { channel: 'WhatsApp', maxDays: 2, feeSize: 25000, feeColor: 30000, feeModel: 35000, requireVideo: true, note: 'Sama dengan aturan Website, transfer biaya layanan manual' },
      { channel: 'Shopee', maxDays: 3, feeSize: 25000, feeColor: 30000, feeModel: 35000, requireVideo: true, note: 'Mengikuti masa garansi Shopee sebelum pesanan selesai' },
      { channel: 'TikTok Shop', maxDays: 2, feeSize: 25000, feeColor: 30000, feeModel: 35000, requireVideo: true, note: 'Wajib video unboxing tanpa jeda untuk klaim retur' },
      { channel: 'Toko Fisik (Bandung)', maxDays: 3, feeSize: 0, feeColor: 0, feeModel: 15000, requireVideo: false, note: 'Tukar langsung bawa struk & hangtag utuh di toko' }
    ],

    exchanges: [],

    // =====================================================================
    // MENU 7 (F): ANALISIS KESEHATAN STOK & MODAL (MULAI DARI 0)
    // =====================================================================
    inventoryAgingCore: [],

    stockActionPlans: [],

    // =====================================================================
    // GELOMBANG 1: PRODUK & MATRIKS SKU, SINKRON STOK, 9 KANAL, KASIR POS
    // =====================================================================
    skuList: [
      { sku: 'AZT-BLK-SM', name: 'Aziza Tunik', category: "Women's Wear", collection: 'Raya Collections', color: 'Hitam', size: 'SM', stock: 120, hpp: 150000, priceShopee: 414000, priceTiktok: 409000, priceWeb: 399000, priceStore: 414000, bin: 'A-01-02', image: 'assets/img/products/aziza-tunik-black.jpg', history: ['+965 Masuk PO-MV-2026-041', '-15 Terjual TikTok', '-10 Terjual Shopee'] },
      { sku: 'AZT-BLK-LXL', name: 'Aziza Tunik', category: "Women's Wear", collection: 'Raya Collections', color: 'Hitam', size: 'LXL', stock: 90, hpp: 150000, priceShopee: 414000, priceTiktok: 409000, priceWeb: 399000, priceStore: 414000, bin: 'A-01-03', image: 'assets/img/products/aziza-tunik-black.jpg', history: ['+120 Masuk Batch 01', '-30 Terjual Multi-Kanal'] },
      { sku: 'AZT-CRM-SM', name: 'Aziza Tunik', category: "Women's Wear", collection: 'Raya Collections', color: 'Cream', size: 'SM', stock: 75, hpp: 150000, priceShopee: 414000, priceTiktok: 409000, priceWeb: 399000, priceStore: 414000, bin: 'B-03-01', image: 'assets/img/products/aziza-tunik-cream.jpg', history: ['+100 Masuk Batch 01', '-25 Terjual Website & Toko'] },
      { sku: 'RMT-MCH-SM', name: 'Ruma Tunik', category: "Women's Wear", collection: 'Meraih', color: 'Mocha', size: 'SM', stock: 110, hpp: 110000, priceShopee: 294000, priceTiktok: 289000, priceWeb: 279000, priceStore: 294000, bin: 'B-01-01', image: 'assets/img/products/ruma-tunik-mocha.jpg', history: ['+438 Masuk PO-MV-2026-042', '-48 Terjual Event'] },
      { sku: 'LND-SGE-SM', name: 'Lana Dress', category: "Women's Wear", collection: 'Somewhere', color: 'Sage', size: 'SM', stock: 142, hpp: 140000, priceShopee: 334000, priceTiktok: 329000, priceWeb: 319000, priceStore: 334000, bin: 'A-02-01', image: 'assets/img/products/lana-dress-sage.jpg', history: ['+494 Masuk PO-MV-2026-039', '-24 Retur Lolos QC'] },
      { sku: 'ZKK-NVY-LXL', name: 'Zea Koko', category: "Men's Wear", collection: 'Menyapa Kembali', color: 'Navy', size: 'LXL', stock: 128, hpp: 132000, priceShopee: 264000, priceTiktok: 259000, priceWeb: 249000, priceStore: 264000, bin: 'B-02-01', image: 'assets/img/products/zea-koko-navy.jpg', history: ['+528 Masuk PO-MV-2026-040', '-90 Transfer Cabang'] },
      { sku: 'FRK-WHT-SM', name: 'Fara Koko', category: "Men's Wear", collection: 'Hajj & Umrah', color: 'Putih Tulang', size: 'SM', stock: 58, hpp: 128000, priceShopee: 264000, priceTiktok: 259000, priceWeb: 249000, priceStore: 264000, bin: 'B-02-02', image: 'assets/img/products/fara-koko-white.jpg', history: ['+80 Masuk Batch 01', '-22 Terjual Shopee'] },
      { sku: 'SCF-CRM-ALL', name: 'Voal Daily Scarf', category: 'Muslim Essentials', collection: 'Hajj & Umrah', color: 'Cream', size: 'All Size', stock: 240, hpp: 42000, priceShopee: 99000, priceTiktok: 95000, priceWeb: 89000, priceStore: 99000, bin: 'C-01-01', image: 'assets/img/products/voal-scarf-cream.jpg', history: ['+720 Masuk PO-MV-2026-038', '-120 Terjual Live'] }
    ],

    sharedStockDemo: {
      sku: 'AZT-BLK-SM',
      product: 'Aziza Tunik (Hitam · SM)',
      initial: 100,
      soldShopee: 10,
      soldTiktok: 15,
      soldWeb: 5,
      soldOffline: 8,
      safetyStock: 5,
      preventDouble: true,
      quotas: { shopee: 40, tiktok: 30, web: 20, offline: 10 }
    },

    syncLogs: [
      { id: 'SYN-01', channel: 'Shopee', sku: 'AZT-BLK-SM', message: 'Batas panggilan API tercapai (rate limit) — perlu sinkron ulang', time: '09:12 WIB', status: 'Gagal' },
      { id: 'SYN-02', channel: 'TikTok Shop', sku: 'RMT-MCH-SM', message: 'Stok diperbarui serentak (110 pcs)', time: '09:15 WIB', status: 'Berhasil' },
      { id: 'SYN-03', channel: 'Website Mistyvori', sku: 'AZT-BLK-SM', message: 'Stok diperbarui serentak (62 pcs)', time: '09:15 WIB', status: 'Berhasil' }
    ],

    salesChannels: [
      { id: 'CH-1', name: 'Shopee', type: 'Marketplace', accounts: 2, status: 'Terhubung', lastSync: '2 mnt lalu' },
      { id: 'CH-2', name: 'TikTok Shop', type: 'Social Commerce', accounts: 1, status: 'Terhubung', lastSync: '1 mnt lalu' },
      { id: 'CH-3', name: 'Tokopedia', type: 'Marketplace', accounts: 1, status: 'Terhubung', lastSync: '5 mnt lalu' },
      { id: 'CH-4', name: 'Lazada', type: 'Marketplace', accounts: 1, status: 'Perlu Cek', lastSync: '1 jam lalu' },
      { id: 'CH-5', name: 'Website Mistyvori', type: 'Direct Sales', accounts: 1, status: 'Terhubung', lastSync: 'Real-time' },
      { id: 'CH-6', name: 'WhatsApp', type: 'Direct Sales & CS', accounts: 2, status: 'Manual', lastSync: '-' },
      { id: 'CH-7', name: 'Instagram', type: 'Social Commerce', accounts: 1, status: 'Manual', lastSync: '-' },
      { id: 'CH-8', name: 'Toko Bandung', type: 'Retail (POS)', accounts: 1, status: 'Terhubung', lastSync: 'Real-time' },
      { id: 'CH-9', name: 'Pameran / Event', type: 'Bazar (POS)', accounts: 1, status: 'Terhubung', lastSync: 'Real-time' }
    ],

    posTransactions: [
      { id: 'POS-2612-01', location: 'Toko Bandung', items: 'Aziza Tunik (Hitam · SM) × 1', total: 414000, method: 'QRIS', time: '09:05 WIB' },
      { id: 'POS-2612-02', location: 'Pameran 7 Hari', items: 'Voal Daily Scarf × 2', total: 198000, method: 'Tunai', time: '09:18 WIB' }
    ],

    // =====================================================================
    // TAB BARU: STOCK OPNAME (DI DALAM GUDANG & EVENT — MULAI DARI 0)
    // =====================================================================
    opnameSession: {
      id: 'OPN-2701-01',
      location: 'Gudang Pusat',
      date: '01 Jan 2027',
      items: []
    },

    // =====================================================================
    // TAB BARU: ANALITIK JUAL (DI DALAM DASHBOARD — MULAI DARI 0)
    // =====================================================================
    salesAnalytics: {
      aov: 0,
      cancelRate: 0,
      returnRate: 0,
      topChannel: '-',
      revenueByChannel: [
        { name: 'Shopee', revenue: 0, pct: 0 },
        { name: 'TikTok Shop', revenue: 0, pct: 0 },
        { name: 'Toko & Event', revenue: 0, pct: 0 },
        { name: 'Website', revenue: 0, pct: 0 }
      ],
      popularColors: [
        { label: 'Hitam', pct: 0, hex: '#18181B' },
        { label: 'Cream', pct: 0, hex: '#E8DCCB' },
        { label: 'Sage', pct: 0, hex: '#9CAF9C' },
        { label: 'Mocha', pct: 0, hex: '#9C7B63' }
      ],
      popularSizes: [
        { label: 'SM', pct: 0 },
        { label: 'LXL', pct: 0 },
        { label: 'XXL', pct: 0 }
      ],
      collectionPerf: [
        { name: 'Raya Collections', sold: 0, revenue: 0, stockLeft: 0 },
        { name: 'Menyapa Kembali', sold: 0, revenue: 0, stockLeft: 0 },
        { name: 'Hajj & Umrah', sold: 0, revenue: 0, stockLeft: 0 },
        { name: 'Meraih', sold: 0, revenue: 0, stockLeft: 0 },
        { name: 'Somewhere', sold: 0, revenue: 0, stockLeft: 0 }
      ]
    }
  };

  function getClone() {
    return JSON.parse(JSON.stringify(initialData));
  }

  return { getInitialState: getClone };
})();
