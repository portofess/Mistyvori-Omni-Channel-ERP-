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
    // MENU 1: PESANAN PENJUALAN (SEMUA KANAL / OMNICHANNEL — 8 FITUR LENGKAP)
    // =====================================================================
    orders: [
      {
        id: 'MV-2612-001', channel: 'Shopee', customer: 'Siti Nurhaliza', phone: '0812-3456-1101',
        sku: 'AZT-BLK-SM', product: 'Aziza Tunik (Hitam · SM)', qty: 1, total: 414000,
        status: 'Pesanan Baru', courier: 'SPX Express', awb: '', slaHoursLeft: 2.5,
        orderTime: '31 Des · 07:15', reserved: true, cancelReason: '', refundStatus: '-'
      },
      {
        id: 'MV-2612-002', channel: 'TikTok Shop', customer: 'Rani Kusuma', phone: '0813-9900-2204',
        sku: 'RMT-MCH-SM', product: 'Ruma Tunik (Mocha · SM)', qty: 1, total: 294000,
        status: 'Pesanan Baru', courier: 'J&T Express', awb: '', slaHoursLeft: 3.2,
        orderTime: '31 Des · 07:40', reserved: true, cancelReason: '', refundStatus: '-'
      },
      {
        id: 'MV-2612-003', channel: 'Website Mistyvori', customer: 'Aulia Putri', phone: '0857-2211-8890',
        sku: 'LND-SGE-SM', product: 'Lana Dress (Sage · SM)', qty: 1, total: 334000,
        status: 'Siap Diambil', courier: 'JNE Reguler', awb: 'JNE-MV-8841201', slaHoursLeft: 6.0,
        orderTime: '31 Des · 06:20', reserved: true, cancelReason: '', refundStatus: '-'
      },
      {
        id: 'MV-2612-004', channel: 'WhatsApp', customer: 'Fajar Nugroho', phone: '0821-7788-4411',
        sku: 'ZKK-NVY-LXL', product: 'Zea Koko (Navy · LXL)', qty: 2, total: 528000,
        status: 'Pesanan Baru', courier: 'SiCepat', awb: '', slaHoursLeft: 11.5,
        orderTime: '31 Des · 08:05', reserved: true, cancelReason: '', refundStatus: '-'
      },
      {
        id: 'MV-2612-005', channel: 'Shopee', customer: 'Dina Mardiana', phone: '0819-3322-7766',
        sku: 'AZT-BLK-LXL', product: 'Aziza Tunik (Hitam · LXL)', qty: 1, total: 414000,
        status: 'Sedang Dikirim', courier: 'SPX Express', awb: 'SPX-ID-9921044', slaHoursLeft: 0,
        orderTime: '30 Des · 14:10', reserved: false, cancelReason: '', refundStatus: '-',
        deliveryStep: 'Dalam Pengantaran Kurir (Bandung → Bekasi)'
      },
      {
        id: 'MV-2612-006', channel: 'Tokopedia', customer: 'Nisa Rahman', phone: '0812-8877-5544',
        sku: 'AZT-CRM-SM', product: 'Aziza Tunik (Cream · SM)', qty: 1, total: 414000,
        status: 'Selesai', courier: 'JNE YES', awb: 'JNE-MV-8839012', slaHoursLeft: 0,
        orderTime: '29 Des · 10:30', reserved: false, cancelReason: '', refundStatus: '-',
        deliveryStep: 'Diterima Pembeli · 30 Des 16:40'
      },
      {
        id: 'MV-2612-007', channel: 'Lazada', customer: 'Hana Pertiwi', phone: '0856-9090-1234',
        sku: 'FRK-WHT-SM', product: 'Fara Koko (Putih Tulang · SM)', qty: 1, total: 264000,
        status: 'Dibatalkan', courier: 'LEX ID', awb: '-', slaHoursLeft: 0,
        orderTime: '30 Des · 19:20', reserved: false, cancelReason: 'Pembeli salah pilih alamat pengiriman', refundStatus: 'Dana Dikembalikan (Refund Selesai)'
      }
    ],

    // Antrean simulasi saat tombol "Tarik Pesanan Otomatis" diklik
    syncQueueTemplates: [
      { channel: 'Shopee', customer: 'Mega Wulandari', phone: '0812-6655-3100', sku: 'AZT-CRM-SM', product: 'Aziza Tunik (Cream · SM)', qty: 1, total: 414000, courier: 'SPX Express', slaHoursLeft: 4.5 },
      { channel: 'TikTok Shop', customer: 'Zahra Aliyah', phone: '0878-4411-9022', sku: 'SCF-CRM-ALL', product: 'Voal Daily Scarf (Cream)', qty: 3, total: 297000, courier: 'J&T Express', slaHoursLeft: 2.0 },
      { channel: 'Website Mistyvori', customer: 'Luthfi Hakim', phone: '0811-2233-4455', sku: 'ZKK-NVY-LXL', product: 'Zea Koko (Navy · LXL)', qty: 1, total: 264000, courier: 'JNE Reguler', slaHoursLeft: 9.0 }
    ],

    // =====================================================================
    // MENU 2 (A): BARANG MASUK & PEMERIKSAAN KUALITAS (INBOUND MANAGEMENT)
    // =====================================================================
    vendors: [
      { id: 'VND-01', name: 'Konveksi Berkah Textile', city: 'Bandung', specialty: 'Tunik & Dress', address: 'Jl. Cisirung No. 48, Dayeuhkolot, Kab. Bandung', phone: '0812-2211-4401', blacklisted: false, blacklistReason: '', totalPO: 2400, totalReceived: 2375, totalPassed: 2315, totalRejected: 60, totalShortage: 25 },
      { id: 'VND-02', name: 'CV Rapi Jahit Modest', city: 'Cimahi', specialty: 'Koko & Kemeja', address: 'Jl. Leuwigajah No. 112, Cimahi Selatan', phone: '0813-9400-8821', blacklisted: false, blacklistReason: '', totalPO: 1800, totalReceived: 1742, totalPassed: 1620, totalRejected: 122, totalShortage: 58 },
      { id: 'VND-03', name: 'Atelier Sinar Garment', city: 'Bandung', specialty: 'Outerwear & Family', address: 'Jl. Soekarno Hatta No. 305, Bandung Kidul', phone: '0811-2244-7790', blacklisted: false, blacklistReason: '', totalPO: 1500, totalReceived: 1495, totalPassed: 1478, totalRejected: 17, totalShortage: 5 },
      { id: 'VND-04', name: 'Sentra Scarf Nusantara', city: 'Majalaya', specialty: 'Scarf & Mukena', address: 'Jl. Raya Laswi No. 19, Majalaya, Kab. Bandung', phone: '0857-2009-3318', blacklisted: false, blacklistReason: '', totalPO: 2100, totalReceived: 2040, totalPassed: 1930, totalRejected: 110, totalShortage: 60 },
      { id: 'VND-05', name: 'Konveksi Al-Falah', city: 'Garut', specialty: 'Pakaian Anak & Tunik', address: 'Jl. Ahmad Yani No. 74, Garut Kota', phone: '0821-1880-5502', blacklisted: false, blacklistReason: '', totalPO: 1200, totalReceived: 1188, totalPassed: 1166, totalRejected: 22, totalShortage: 12 }
    ],

    inboundHistory: [],

    inboundOrders: [
      {
        id: 'PO2026004', batchCode: 'BTH-2612-AZT-01', vendorId: 'VND-01', vendorName: 'Konveksi Berkah Textile',
        sku: 'AZT-BLK-SM', productName: 'Aziza Tunik', variant: 'Hitam · SM', collection: 'Raya Collections 2027',
        orderDate: '22 Des 2026', receivedDate: '30 Des 2026', isoDate: '2026-12-30',
        poQty: 1000, receivedQty: 990, qcPassedQty: 965, qcRejectedQty: 25, shortageQty: 10, sellableQty: 965,
        hppUnit: 150000, targetBin: 'A-01-02', status: 'Selesai Cek (Ada Selisih)', inspector: 'Dina Rahmawati',
        defects: [
          { category: 'Jahitan Lepas / Tidak Rapi', severity: 'Mayor', qty: 11, disposition: 'Retur & Tukar (Konveksi)', note: 'Bagian kerah & lengan kiri kurang terkunci', photoTag: 'FOTO_CACAT_041A.jpg' },
          { category: 'Noda Minyak / Kain', severity: 'Minor', qty: 8, disposition: 'Gudang Masuk (Minor)', note: 'Noda titik tinta/minyak mesin di bagian depan bawah', photoTag: 'FOTO_CACAT_041B.jpg' },
          { category: 'Kancing / Aksesori Hilang', severity: 'Minor', qty: 6, disposition: 'Gudang Masuk (Minor)', note: 'Kancing manset kurang 1 buah', photoTag: 'FOTO_CACAT_041C.jpg' }
        ],
        shortageNote: 'Konveksi mengonfirmasi 10 pcs tertinggal di tahap finishing, dikirim susulan 2 Jan 2027.'
      },
      {
        id: 'PO2026003', batchCode: 'BTH-2612-ZKK-04', vendorId: 'VND-02', vendorName: 'CV Rapi Jahit Modest',
        sku: 'ZKK-NVY-LXL', productName: 'Zea Koko', variant: 'Navy · LXL', collection: 'Menyapa Kembali',
        orderDate: '19 Des 2026', receivedDate: '28 Des 2026', isoDate: '2026-12-28',
        poQty: 600, receivedQty: 572, qcPassedQty: 528, qcRejectedQty: 44, shortageQty: 28, sellableQty: 528,
        hppUnit: 132000, targetBin: 'B-02-01', status: 'Perlu Klaim Vendor', inspector: 'Budi Santoso',
        defects: [
          { category: 'Ukuran Tidak Sesuai Standar', severity: 'Mayor', qty: 26, disposition: 'Retur & Tukar (Konveksi)', note: 'Lingkar dada meleset -2.5cm dari standar LXL', photoTag: 'FOTO_CACAT_040A.jpg' },
          { category: 'Warna Belang Antar Kain', severity: 'Mayor', qty: 18, disposition: 'Retur & Tukar (Konveksi)', note: 'Perbedaan lot warna antara saku dan badan', photoTag: 'FOTO_CACAT_040B.jpg' }
        ],
        shortageNote: 'Kekurangan 28 pcs karena kain habis — diajukan pemotongan tagihan.'
      },
      {
        id: 'PO2026002', batchCode: 'BTH-2612-LND-02', vendorId: 'VND-03', vendorName: 'Atelier Sinar Garment',
        sku: 'LND-SGE-SM', productName: 'Lana Dress', variant: 'Sage · SM', collection: 'Somewhere',
        orderDate: '18 Des 2026', receivedDate: '27 Des 2026', isoDate: '2026-12-27',
        poQty: 500, receivedQty: 500, qcPassedQty: 494, qcRejectedQty: 6, shortageQty: 0, sellableQty: 494,
        hppUnit: 140000, targetBin: 'A-02-01', status: 'Selesai Cek Kualitas', inspector: 'Dina Rahmawati',
        defects: [{ category: 'Resleting Seret', severity: 'Minor', qty: 6, disposition: 'Gudang Masuk (Minor)', note: 'Resleting belakang perlu ganti kepala zip', photoTag: 'FOTO_CACAT_039A.jpg' }],
        shortageNote: 'Pengiriman lengkap 100% sesuai pesanan.'
      },
      {
        id: 'PO2026001', batchCode: 'BTH-2612-SCF-09', vendorId: 'VND-04', vendorName: 'Sentra Scarf Nusantara',
        sku: 'SCF-CRM-ALL', productName: 'Voal Daily Scarf', variant: 'Cream · All Size', collection: 'Hajj & Umrah',
        orderDate: '15 Des 2026', receivedDate: '26 Des 2026', isoDate: '2026-12-26',
        poQty: 800, receivedQty: 768, qcPassedQty: 720, qcRejectedQty: 48, shortageQty: 32, sellableQty: 720,
        hppUnit: 42000, targetBin: 'C-01-01', status: 'Perlu Klaim Vendor', inspector: 'Siti Aisyah',
        defects: [
          { category: 'Potongan Laser Tepi Gosong', severity: 'Mayor', qty: 34, disposition: 'Retur & Tukar (Konveksi)', note: 'Pinggiran scarf terlalu panas meninggalkan garis coklat', photoTag: 'FOTO_CACAT_038A.jpg' },
          { category: 'Benang Ketarik', severity: 'Minor', qty: 14, disposition: 'Gudang Masuk (Minor)', note: 'Serat voal ketarik di bagian tengah', photoTag: 'FOTO_CACAT_038B.jpg' }
        ],
        shortageNote: 'Kurang kirim 32 pcs (1 karton tertahan ekspedisi pemasok).'
      },
      {
        id: 'PO2026005', batchCode: 'BTH-2612-RMT-05', vendorId: 'VND-05', vendorName: 'Konveksi Al-Falah',
        sku: 'RMT-MCH-SM', productName: 'Ruma Tunik', variant: 'Mocha · SM', collection: 'Meraih',
        orderDate: '30 Des 2026', receivedDate: '-', isoDate: '2026-12-30',
        poQty: 400, receivedQty: 400, qcPassedQty: 400, qcRejectedQty: 0, shortageQty: 0, sellableQty: 400,
        hppUnit: 110000, targetBin: 'B-01-01', status: 'Menunggu Barang Datang', inspector: '-',
        defects: [],
        shortageNote: 'Pesanan sudah dikirim ke konveksi — estimasi tiba 3 Jan 2027.'
      }
    ],

    inboundTrend: [
      { month: 'JUL', po: 2600, passed: 2440 },
      { month: 'AGU', po: 3100, passed: 2950 },
      { month: 'SEP', po: 2850, passed: 2680 },
      { month: 'OKT', po: 3450, passed: 3290 },
      { month: 'NOV', po: 3900, passed: 3710 },
      { month: 'DES', po: 3300, passed: 3107 }
    ],

    // =====================================================================
    // MENU 3 (B): BANYAK GUDANG & PAMERAN (MULTI-WAREHOUSE — 7 LOKASI)
    // =====================================================================
    warehouses: [
      { id: 'WH-MAIN', name: 'Gudang Pusat (Main Warehouse)', category: 'Gudang Utama', fungsi: 'Gudang pusat penyimpanan & kirim online', address: 'Kawasan Gudang Kopo, Bandung', totalPcs: 8420, capacity: 12000, pic: 'Hendra Wijaya', sellable: true },
      { id: 'WH-STR-BDG', name: 'Toko Bandung (Store Bandung)', category: 'Toko Utama', fungsi: 'Stok penjualan toko flagship Bandung', address: 'Jl. Cendana No. 10, Bandung Wetan', totalPcs: 1640, capacity: 2200, pic: 'Nadia Putri', sellable: true },
      { id: 'WH-STR-OTH', name: 'Toko Cabang Lainnya', category: 'Toko Cabang', fungsi: 'Stok cabang retail Jakarta & Surabaya', address: 'FX Sudirman & Tunjungan', totalPcs: 1120, capacity: 1800, pic: 'Arif Rahman', sellable: true },
      { id: 'WH-EVENT', name: 'Gudang Pameran (Event Warehouse)', category: 'Pameran & Bazar', fungsi: 'Stok khusus pameran dan bazar aktif', address: 'Trans Convention Center (7 Hari)', totalPcs: 635, capacity: 2500, pic: 'Raka Pratama', sellable: true },
      { id: 'WH-RET', name: 'Area Barang Retur (Return Area)', category: 'Pemeriksaan', fungsi: 'Barang retur & tukar sedang diperiksa', address: 'Gudang Pusat — Zona Karantina 1', totalPcs: 84, capacity: 400, pic: 'Dina Rahmawati', sellable: false },
      { id: 'WH-REJ', name: 'Area Barang Cacat (Reject Area)', category: 'Karantina Cacat', fungsi: 'Barang cacat hasil cek kualitas & event', address: 'Gudang Pusat — Zona Karantina 2', totalPcs: 141, capacity: 500, pic: 'Budi Santoso', sellable: false },
      { id: 'WH-TRN', name: 'Dalam Perjalanan (Transit)', category: 'Sedang Dikirim', fungsi: 'Barang dalam perpindahan antar-gudang', address: 'Kurir Internal / Ekspedisi Cabang', totalPcs: 240, capacity: 1000, pic: 'Otomatis Sistem', sellable: false }
    ],

    activeEvent: {
      id: 'EVT-2026-BMFW',
      name: 'Pameran Bandung Modest Fashion Week (7 Hari)',
      duration: '7 Hari (23 – 29 Des 2026)',
      location: 'Trans Convention Center, Bandung',
      pic: 'Raka Pratama (Penanggung Jawab Event)',
      transferRef: 'TRF-2026-081',
      sentQty: 2000,
      soldQty: 1350,
      damagedQty: 10,
      actualReturnQty: 635,
      missingBreakdown: [
        { sku: 'AZT-BLK-SM', product: 'Aziza Tunik Hitam SM', missingQty: 2, hpp: 150000, lastLog: 'Shift Sore Hari ke-6 · Booth A2', pic: 'Raka Pratama' },
        { sku: 'SCF-CRM-ALL', product: 'Voal Daily Scarf Cream', missingQty: 2, hpp: 42000, lastLog: 'Bongkar Muat Penutupan · Karton #04', pic: 'Bagas (Kru Pameran)' },
        { sku: 'RMT-MCH-SM', product: 'Ruma Tunik Mocha SM', missingQty: 1, hpp: 110000, lastLog: 'Display Manekin · Hari ke-7', pic: 'Laras (Staf Booth)' }
      ],
      movementHistory: [
        { time: '22 Des 19:30', action: 'Kirim stok dari Gudang Pusat ke Gudang Pameran', ref: 'TRF-2026-081', delta: '+2.000 pcs', actor: 'Hendra Wijaya → Raka Pratama', type: 'in' },
        { time: '23–29 Des', action: 'Total terjual selama pameran (7 hari)', ref: 'POS-EVT-7D', delta: '-1.350 pcs', actor: 'Tim Kasir Pameran (4 Shift)', type: 'sale' },
        { time: '29 Des 21:15', action: 'Pencatatan barang rusak display ke Area Cacat', ref: 'QC-EVT-010', delta: '-10 pcs', actor: 'Raka Pratama (Disetujui Tim QC)', type: 'damage' },
        { time: '30 Des 09:40', action: 'Hitung fisik barang kembali di Gudang Pusat', ref: 'TRF-2026-090', delta: '635 / 640 pcs', actor: 'Dina Rahmawati (Penerima Gudang)', type: 'return' },
        { time: '30 Des 10:05', action: 'Sistem mendeteksi selisih stok & mencatat tanggung jawab PIC', ref: 'AUD-EVT-005', delta: '-5 pcs SELISIH', actor: 'Sistem Rekonsiliasi Otomatis', type: 'variance' }
      ]
    },

    transfers: [
      { id: 'TRF-2026-092', date: '31 Des · 08:10', fromWh: 'WH-MAIN', fromName: 'Gudang Pusat', toWh: 'WH-STR-BDG', toName: 'Toko Bandung', sku: 'AZT-BLK-SM', product: 'Aziza Tunik Hitam SM', sentQty: 150, receivedQty: null, senderPic: 'Hendra Wijaya', receiverPic: 'Nadia Putri', status: 'Dalam Perjalanan (Transit)', note: 'Isi ulang stok akhir pekan Toko Cendana' },
      { id: 'TRF-2026-091', date: '30 Des · 15:45', fromWh: 'WH-MAIN', fromName: 'Gudang Pusat', toWh: 'WH-STR-OTH', toName: 'Toko Cabang Lainnya', sku: 'ZKK-NVY-LXL', product: 'Zea Koko Navy LXL', sentQty: 90, receivedQty: null, senderPic: 'Hendra Wijaya', receiverPic: 'Arif Rahman', status: 'Dalam Perjalanan (Transit)', note: 'Kirim kargo untuk cabang Jakarta' },
      { id: 'TRF-2026-090', date: '30 Des · 09:40', fromWh: 'WH-EVENT', fromName: 'Gudang Pameran', toWh: 'WH-MAIN', toName: 'Gudang Pusat', sku: 'MULTI-PRODUK', product: 'Pengembalian Sisa Pameran 7 Hari', sentQty: 640, receivedQty: 635, senderPic: 'Raka Pratama', receiverPic: 'Dina Rahmawati', status: 'Diterima Selisih (-5)', note: 'Kurang 5 pcs saat bongkar — masuk audit pameran' },
      { id: 'TRF-2026-088', date: '28 Des · 15:10', fromWh: 'WH-RET', fromName: 'Area Barang Retur', toWh: 'WH-MAIN', toName: 'Gudang Pusat', sku: 'LND-SGE-SM', product: 'Lana Dress Sage SM', sentQty: 24, receivedQty: 24, senderPic: 'Dina Rahmawati', receiverPic: 'Hendra Wijaya', status: 'Diterima Lengkap', note: 'Lolos pemeriksaan ulang retur tukar ukuran' }
    ],

    // =====================================================================
    // MENU 4 (C): LOKASI RAK & KOTAK GUDANG (WAREHOUSE LOCATION MANAGEMENT)
    // =====================================================================
    bins: [
      { id: 'A-01-02', zone: 'A', rack: '01', bin: '02', sku: 'AZT-BLK-SM', product: 'Aziza Tunik', color: 'Hitam', colorHex: '#18181B', size: 'SM', qty: 120, capacity: 150, batch: 'BTH-2612-AZT-01' },
      { id: 'A-01-03', zone: 'A', rack: '01', bin: '03', sku: 'AZT-BLK-LXL', product: 'Aziza Tunik', color: 'Hitam', colorHex: '#18181B', size: 'LXL', qty: 90, capacity: 150, batch: 'BTH-2612-AZT-01' },
      { id: 'B-03-01', zone: 'B', rack: '03', bin: '01', sku: 'AZT-CRM-SM', product: 'Aziza Tunik', color: 'Cream', colorHex: '#E8DCCB', size: 'SM', qty: 75, capacity: 150, batch: 'BTH-2612-AZT-01' },
      { id: 'A-01-01', zone: 'A', rack: '01', bin: '01', sku: 'AZT-BLK-XXL', product: 'Aziza Tunik', color: 'Hitam', colorHex: '#18181B', size: 'XXL', qty: 65, capacity: 150, batch: 'BTH-2612-AZT-01' },
      { id: 'A-01-04', zone: 'A', rack: '01', bin: '04', sku: 'AZT-CRM-LXL', product: 'Aziza Tunik', color: 'Cream', colorHex: '#E8DCCB', size: 'LXL', qty: 138, capacity: 150, batch: 'BTH-2612-AZT-01' },
      { id: 'A-02-01', zone: 'A', rack: '02', bin: '01', sku: 'LND-SGE-SM', product: 'Lana Dress', color: 'Sage', colorHex: '#9CAF9C', size: 'SM', qty: 142, capacity: 150, batch: 'BTH-2612-LND-02' },
      { id: 'A-02-02', zone: 'A', rack: '02', bin: '02', sku: 'LND-SGE-LXL', product: 'Lana Dress', color: 'Sage', colorHex: '#9CAF9C', size: 'LXL', qty: 84, capacity: 150, batch: 'BTH-2612-LND-02' },
      { id: 'A-02-03', zone: 'A', rack: '02', bin: '03', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'B-01-01', zone: 'B', rack: '01', bin: '01', sku: 'RMT-MCH-SM', product: 'Ruma Tunik', color: 'Mocha', colorHex: '#9C7B63', size: 'SM', qty: 110, capacity: 150, batch: 'BTH-2612-RMT-03' },
      { id: 'B-01-02', zone: 'B', rack: '01', bin: '02', sku: 'RMT-MCH-LXL', product: 'Ruma Tunik', color: 'Mocha', colorHex: '#9C7B63', size: 'LXL', qty: 132, capacity: 150, batch: 'BTH-2612-RMT-03' },
      { id: 'B-02-01', zone: 'B', rack: '02', bin: '01', sku: 'ZKK-NVY-LXL', product: 'Zea Koko', color: 'Navy', colorHex: '#1E3A5F', size: 'LXL', qty: 128, capacity: 150, batch: 'BTH-2612-ZKK-04' },
      { id: 'B-02-02', zone: 'B', rack: '02', bin: '02', sku: 'FRK-WHT-SM', product: 'Fara Koko', color: 'Putih Tulang', colorHex: '#F3F1EA', size: 'SM', qty: 58, capacity: 150, batch: 'BTH-2612-FRK-01' },
      { id: 'B-03-02', zone: 'B', rack: '03', bin: '02', sku: null, product: 'Kotak Kosong — Siap Diisi', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-' },
      { id: 'C-01-01', zone: 'C', rack: '01', bin: '01', sku: 'SCF-CRM-ALL', product: 'Voal Daily Scarf', color: 'Cream', colorHex: '#E8DCCB', size: 'All Size', qty: 240, capacity: 300, batch: 'BTH-2612-SCF-09' },
      { id: 'C-01-02', zone: 'C', rack: '01', bin: '02', sku: 'PRY-SGE-ALL', product: 'Safiya Praying Set', color: 'Sage', colorHex: '#9CAF9C', size: 'All Size', qty: 105, capacity: 150, batch: 'BTH-2612-PRY-02' }
    ],

    // =====================================================================
    // MENU 5 (D): AMBIL BARANG, KEMAS & KIRIM (9 LANGKAH + PRODUKTIVITAS STAF)
    // =====================================================================
    fulfillmentTasks: [
      {
        id: 'FLF-001', orderId: 'MV-2612-001', channel: 'Shopee', customer: 'Siti Nurhaliza',
        sku: 'AZT-BLK-SM', product: 'Aziza Tunik', color: 'Hitam', size: 'SM', qty: 1,
        zone: 'A', rack: '01', bin: '02', locationCode: 'A-01-02',
        courier: 'SPX Express', awb: 'SPX-MV-991001',
        stage: 'picking', // picking -> packing -> shipping -> shipped
        pickerName: 'Rizky Pratama', packerName: 'Siti Aisyah', pickedAt: null, packedAt: null, shippedAt: null
      },
      {
        id: 'FLF-002', orderId: 'MV-2612-002', channel: 'TikTok Shop', customer: 'Rani Kusuma',
        sku: 'RMT-MCH-SM', product: 'Ruma Tunik', color: 'Mocha', size: 'SM', qty: 1,
        zone: 'B', rack: '01', bin: '01', locationCode: 'B-01-01',
        courier: 'J&T Express', awb: 'JNT-MV-774202',
        stage: 'picking',
        pickerName: 'Rizky Pratama', packerName: 'Putri Ayu', pickedAt: null, packedAt: null, shippedAt: null
      },
      {
        id: 'FLF-003', orderId: 'MV-2612-003', channel: 'Website Mistyvori', customer: 'Aulia Putri',
        sku: 'LND-SGE-SM', product: 'Lana Dress', color: 'Sage', size: 'SM', qty: 1,
        zone: 'A', rack: '02', bin: '01', locationCode: 'A-02-01',
        courier: 'JNE Reguler', awb: 'JNE-MV-8841201',
        stage: 'packing',
        pickerName: 'Andi Saputra', packerName: 'Siti Aisyah', pickedAt: '08:12 WIB', packedAt: null, shippedAt: null
      },
      {
        id: 'FLF-004', orderId: 'MV-2612-004', channel: 'WhatsApp', customer: 'Fajar Nugroho',
        sku: 'ZKK-NVY-LXL', product: 'Zea Koko', color: 'Navy', size: 'LXL', qty: 2,
        zone: 'B', rack: '02', bin: '01', locationCode: 'B-02-01',
        courier: 'SiCepat', awb: 'SCP-MV-553004',
        stage: 'shipping',
        pickerName: 'Andi Saputra', packerName: 'Putri Ayu', pickedAt: '07:50 WIB', packedAt: '08:05 WIB', shippedAt: null
      }
    ],

    staffProductivity: [
      { id: 'STF-01', name: 'Rizky Pratama', role: 'Pengambil Barang (Picker)', completedToday: 42, avgMinutes: 2.1, scanAccuracy: 99.5, errorsBlocked: 1 },
      { id: 'STF-02', name: 'Andi Saputra', role: 'Pengambil Barang (Picker)', completedToday: 38, avgMinutes: 2.4, scanAccuracy: 98.8, errorsBlocked: 2 },
      { id: 'STF-03', name: 'Siti Aisyah', role: 'Pengecek & Pengemas (Packer)', completedToday: 45, avgMinutes: 1.9, scanAccuracy: 100.0, errorsBlocked: 3 },
      { id: 'STF-04', name: 'Putri Ayu', role: 'Pengecek & Pengemas (Packer)', completedToday: 39, avgMinutes: 2.2, scanAccuracy: 99.4, errorsBlocked: 1 }
    ],

    // =====================================================================
    // MENU 6 (E): RETUR & PENUKARAN PRODUK (ATURAN KHUSUS MISTYVORI)
    // =====================================================================
    exchangeChannelRules: [
      { channel: 'Website Mistyvori', maxDays: 2, feeSize: 25000, feeColor: 30000, feeModel: 35000, requireVideo: true, note: 'Aturan resmi halaman produk Mistyvori (maks. 2 hari)' },
      { channel: 'WhatsApp', maxDays: 2, feeSize: 25000, feeColor: 30000, feeModel: 35000, requireVideo: true, note: 'Sama dengan aturan Website, transfer biaya layanan manual' },
      { channel: 'Shopee', maxDays: 3, feeSize: 25000, feeColor: 30000, feeModel: 35000, requireVideo: true, note: 'Mengikuti masa garansi Shopee sebelum pesanan selesai' },
      { channel: 'TikTok Shop', maxDays: 2, feeSize: 25000, feeColor: 30000, feeModel: 35000, requireVideo: true, note: 'Wajib video unboxing tanpa jeda untuk klaim retur' },
      { channel: 'Toko Fisik (Bandung)', maxDays: 3, feeSize: 0, feeColor: 0, feeModel: 15000, requireVideo: false, note: 'Tukar langsung bawa struk & hangtag utuh di toko' }
    ],

    exchanges: [
      {
        id: 'EXG-2612-01', orderId: 'MV-2612-006', channel: 'Website Mistyvori', customer: 'Nisa Rahman',
        receivedDate: '2026-12-30', requestDate: '2026-12-31', daysElapsed: 1, validWindow: true,
        type: 'Penukaran Ukuran', qty: 1, serviceFee: 25000,
        origSku: 'ZKK-NVY-LXL', origProduct: 'Zea Koko (Navy · LXL)', origPrice: 264000,
        newSku: 'ZKK-NVY-SM', newProduct: 'Zea Koko (Navy · SM)', newPrice: 264000, priceDiff: 0,
        totalCustomerPay: 25000,
        videoProof: 'unboxing_nisa_zeakoko.mp4', photoProof: 'hangtag_utuh_01.jpg',
        replacementReserved: true,
        stage: 'Menunggu Pemeriksaan Barang Kembali', // Menunggu Pemeriksaan Barang Kembali -> Siap Kirim Ulang -> Selesai & Tercatat Pembukuan
        accountingSynced: false,
        reshipAwb: ''
      },
      {
        id: 'EXG-2612-02', orderId: 'MV-2612-005', channel: 'Shopee', customer: 'Dina Mardiana',
        receivedDate: '2026-12-29', requestDate: '2026-12-31', daysElapsed: 2, validWindow: true,
        type: 'Penukaran Warna', qty: 1, serviceFee: 30000,
        origSku: 'AZT-BLK-LXL', origProduct: 'Aziza Tunik (Hitam · LXL)', origPrice: 414000,
        newSku: 'AZT-CRM-SM', newProduct: 'Aziza Tunik (Cream · SM)', newPrice: 414000, priceDiff: 0,
        totalCustomerPay: 30000,
        videoProof: 'video_unbox_dina.mp4', photoProof: 'paket_segel_02.jpg',
        replacementReserved: true,
        stage: 'Siap Kirim Ulang',
        accountingSynced: false,
        reshipAwb: ''
      },
      {
        id: 'EXG-2612-03', orderId: 'MV-2612-003', channel: 'WhatsApp', customer: 'Tari Handayani',
        receivedDate: '2026-12-28', requestDate: '2026-12-29', daysElapsed: 1, validWindow: true,
        type: 'Penukaran Model', qty: 1, serviceFee: 35000,
        origSku: 'RMT-MCH-SM', origProduct: 'Ruma Tunik (Mocha · SM)', origPrice: 294000,
        newSku: 'AZT-BLK-SM', newProduct: 'Aziza Tunik (Hitam · SM)', newPrice: 414000, priceDiff: 120000,
        totalCustomerPay: 155000,
        videoProof: 'unboxing_tari_wa.mp4', photoProof: 'nota_wa_03.jpg',
        replacementReserved: false,
        stage: 'Selesai & Tercatat Pembukuan',
        accountingSynced: true,
        reshipAwb: 'JNE-RESHIP-99812'
      }
    ],

    // =====================================================================
    // MENU 7 (F): ANALISIS KESEHATAN STOK & MODAL (INVENTORY INTELLIGENCE)
    // EXACT PROMPT SIMULATION: Aziza 500×150k=75jt(30h), Ruma 800×110k=88jt(90h), Lana 600×140k=84jt(180h) = 1.900 pcs / Rp247 jt
    // =====================================================================
    inventoryAgingCore: [
      {
        id: 'INV-01', product: 'Aziza Tunik', collection: 'Raya Collections', stock: 500, hpp: 150000, ageDays: 30,
        velocity: 'Cepat Laku (Fast Moving)', sellThrough: 78, daysOfInventory: 24, reorderPoint: 300,
        recommendation: 'Pesan Ulang Produksi (Stok mendekati batas aman 24 hari)'
      },
      {
        id: 'INV-02', product: 'Ruma Tunik', collection: 'Meraih', stock: 800, hpp: 110000, ageDays: 90,
        velocity: 'Lambat Terjual (Slow Moving)', sellThrough: 34, daysOfInventory: 112, reorderPoint: 150,
        recommendation: 'Buat Paket Bundling / Diskon 15% & Redistribusi ke Pameran'
      },
      {
        id: 'INV-03', product: 'Lana Dress', collection: 'Somewhere (Koleksi Lama)', stock: 600, hpp: 140000, ageDays: 180,
        velocity: 'Stok Tidak Bergerak (Dead Stock)', sellThrough: 12, daysOfInventory: 260, reorderPoint: 0,
        recommendation: 'Cuci Gudang (Clearance Sale 35–40%) untuk cairkan Rp84 jt modal'
      }
    ],

    stockActionPlans: [
      { id: 'ACT-01', product: 'Lana Dress', actionType: 'Cuci Gudang (Clearance Sale)', targetQty: 600, note: 'Diskon 35% di Live TikTok & Bazar Akhir Tahun untuk mencairkan modal Rp84 juta', pic: 'Tim Marketing & Event', status: 'Sedang Berjalan' },
      { id: 'ACT-02', product: 'Ruma Tunik', actionType: 'Paket Bundling dengan Scarf', targetQty: 400, note: 'Bundling Ruma Tunik + Voal Scarf hemat Rp45.000', pic: 'Admin Shopee & Website', status: 'Direncanakan' }
    ],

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
    // TAB BARU: STOCK OPNAME (DI DALAM GUDANG & EVENT)
    // =====================================================================
    opnameSession: {
      id: 'OPN-2612-01',
      location: 'Gudang Pusat',
      date: '31 Des 2026',
      items: [
        { sku: 'AZT-BLK-SM', product: 'Aziza Tunik (Hitam · SM)', bin: 'A-01-02', systemQty: 120, physicalQty: 120, status: 'Sesuai' },
        { sku: 'AZT-BLK-LXL', product: 'Aziza Tunik (Hitam · LXL)', bin: 'A-01-03', systemQty: 90, physicalQty: 87, status: 'Selisih' },
        { sku: 'AZT-CRM-SM', product: 'Aziza Tunik (Cream · SM)', bin: 'B-03-01', systemQty: 75, physicalQty: 75, status: 'Sesuai' },
        { sku: 'RMT-MCH-SM', product: 'Ruma Tunik (Mocha · SM)', bin: 'B-01-01', systemQty: 110, physicalQty: 112, status: 'Selisih' },
        { sku: 'ZKK-NVY-LXL', product: 'Zea Koko (Navy · LXL)', bin: 'B-02-01', systemQty: 128, physicalQty: 128, status: 'Sesuai' }
      ]
    },

    // =====================================================================
    // TAB BARU: ANALITIK JUAL (DI DALAM DASHBOARD)
    // =====================================================================
    salesAnalytics: {
      aov: 318500,
      cancelRate: 3.1,
      returnRate: 2.4,
      topChannel: 'Shopee',
      revenueByChannel: [
        { name: 'Shopee', revenue: 1200000000, pct: 40 },
        { name: 'TikTok Shop', revenue: 900000000, pct: 30 },
        { name: 'Toko & Event', revenue: 500000000, pct: 17 },
        { name: 'Website', revenue: 400000000, pct: 13 }
      ],
      popularColors: [
        { label: 'Hitam', pct: 38, hex: '#18181B' },
        { label: 'Cream', pct: 27, hex: '#E8DCCB' },
        { label: 'Sage', pct: 19, hex: '#9CAF9C' },
        { label: 'Mocha', pct: 16, hex: '#9C7B63' }
      ],
      popularSizes: [
        { label: 'SM', pct: 46 },
        { label: 'LXL', pct: 39 },
        { label: 'XXL', pct: 15 }
      ],
      collectionPerf: [
        { name: 'Raya Collections', sold: 3420, revenue: 1320000000, stockLeft: 620 },
        { name: 'Menyapa Kembali', sold: 2150, revenue: 640000000, stockLeft: 480 },
        { name: 'Hajj & Umrah', sold: 1980, revenue: 460000000, stockLeft: 510 },
        { name: 'Meraih', sold: 1120, revenue: 330000000, stockLeft: 800 },
        { name: 'Somewhere', sold: 750, revenue: 250000000, stockLeft: 600 }
      ]
    }
  };

  function getClone() {
    return JSON.parse(JSON.stringify(initialData));
  }

  return { getInitialState: getClone };
})();
