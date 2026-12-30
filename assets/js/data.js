/* ==========================================================================
   Mistyvori WMS — Structured Domain & Simulation Dataset
   Includes exact acceptance simulations from PRD-MV-IRS-001 (Modules A, B, C)
   ========================================================================== */

window.MistyvoriData = (function () {
  const initialData = {
    meta: {
      brand: 'Mistyvori',
      systemName: 'Mistyvori IRS',
      edition: 'WMS · Phase 1',
      user: { name: 'Val', role: 'System Architect · VLINT', initials: 'VL' }
    },

    // =====================================================================
    // MODULE A: INBOUND MANAGEMENT (PO, Receiving, QC, Defects, Batch, Vendors)
    // =====================================================================
    vendors: [
      {
        id: 'VND-01',
        name: 'Konveksi Berkah Textile',
        city: 'Bandung',
        specialty: 'Tunik & Dress',
        totalPO: 2400,
        totalReceived: 2375,
        totalPassed: 2315,
        totalRejected: 60,
        totalShortage: 25
      },
      {
        id: 'VND-02',
        name: 'CV Rapi Jahit Modest',
        city: 'Cimahi',
        specialty: 'Koko & Shirt',
        totalPO: 1800,
        totalReceived: 1742,
        totalPassed: 1620,
        totalRejected: 122,
        totalShortage: 58
      },
      {
        id: 'VND-03',
        name: 'Atelier Sinar Garment',
        city: 'Bandung',
        specialty: 'Outerwear & Family',
        totalPO: 1500,
        totalReceived: 1495,
        totalPassed: 1478,
        totalRejected: 17,
        totalShortage: 5
      },
      {
        id: 'VND-04',
        name: 'Sentra Scarf Nusantara',
        city: 'Majalaya',
        specialty: 'Scarf & Praying Set',
        totalPO: 2100,
        totalReceived: 2040,
        totalPassed: 1930,
        totalRejected: 110,
        totalShortage: 60
      },
      {
        id: 'VND-05',
        name: 'Konveksi Al-Falah',
        city: 'Garut',
        specialty: 'Kids Wear & Tunik',
        totalPO: 1200,
        totalReceived: 1188,
        totalPassed: 1166,
        totalRejected: 22,
        totalShortage: 12
      }
    ],

    inboundOrders: [
      {
        // EXACT PROMPT SIMULATION: PO 1.000 -> Terima 990 -> Lolos QC 965 -> Reject 25 -> Kurang 10 -> Siap Jual 965
        id: 'PO-MV-2026-041',
        batchCode: 'BTH-2612-AZT-01',
        vendorId: 'VND-01',
        vendorName: 'Konveksi Berkah Textile',
        sku: 'AZT-BLK-SM',
        productName: 'Aziza Tunik',
        variant: 'Black · SM',
        collection: 'Raya Collections 2027',
        orderDate: '2026-12-22',
        receivedDate: '2026-12-30',
        poQty: 1000,
        receivedQty: 990,
        qcPassedQty: 965,
        qcRejectedQty: 25,
        shortageQty: 10,
        sellableQty: 965,
        hppUnit: 145000,
        targetBin: 'A-01-02',
        status: 'QC Selesai (Selisih)',
        inspector: 'Dina Rahmawati',
        defects: [
          { category: 'Jahitan Lepas / Tidak Rapi', qty: 11, disposition: 'Retur Perbaikan Konveksi', note: 'Bagian kerah & lengan kiri kurang terkunci', photoTag: 'IMG_QC_041A.jpg' },
          { category: 'Noda Minyak / Kain', qty: 8, disposition: 'Reject Area (Diskon Defect)', note: 'Noda titik tinta/minyak mesin di bagian depan bawah', photoTag: 'IMG_QC_041B.jpg' },
          { category: 'Kancing / Aksesori Hilang', qty: 6, disposition: 'Retur Perbaikan Konveksi', note: 'Kancing manset kurang 1 pcs', photoTag: 'IMG_QC_041C.jpg' }
        ],
        shortageNote: 'Vendor mengonfirmasi 10 pcs tertinggal di tahap finishing, dijadwalkan susulan 2 Jan 2027.'
      },
      {
        id: 'PO-MV-2026-040',
        batchCode: 'BTH-2612-ZKK-04',
        vendorId: 'VND-02',
        vendorName: 'CV Rapi Jahit Modest',
        sku: 'ZKK-NVY-LXL',
        productName: 'Zea Koko',
        variant: 'Navy · LXL',
        collection: 'Menyapa Kembali',
        orderDate: '2026-12-19',
        receivedDate: '2026-12-28',
        poQty: 600,
        receivedQty: 572,
        qcPassedQty: 528,
        qcRejectedQty: 44,
        shortageQty: 28,
        sellableQty: 528,
        hppUnit: 132000,
        targetBin: 'B-02-01',
        status: 'Perlu Klaim Vendor',
        inspector: 'Budi Santoso',
        defects: [
          { category: 'Ukuran Tidak Sesuai Spec', qty: 26, disposition: 'Retur ke Vendor', note: 'Lingkar dada meleset -2.5cm dari size chart LXL', photoTag: 'IMG_QC_040A.jpg' },
          { category: 'Warna Belang Antar Panel', qty: 18, disposition: 'Reject Area', note: 'Perbedaan lot pewarnaan kain antara saku dan badan', photoTag: 'IMG_QC_040B.jpg' }
        ],
        shortageNote: 'Kekurangan 28 pcs karena kain roll habis di pihak konveksi — diajukan pemotongan invoice AP.'
      },
      {
        id: 'PO-MV-2026-039',
        batchCode: 'BTH-2612-LND-02',
        vendorId: 'VND-03',
        vendorName: 'Atelier Sinar Garment',
        sku: 'LND-SGE-SM',
        productName: 'Lana Dress',
        variant: 'Sage · SM',
        collection: 'Somewhere',
        orderDate: '2026-12-18',
        receivedDate: '2026-12-27',
        poQty: 500,
        receivedQty: 500,
        qcPassedQty: 494,
        qcRejectedQty: 6,
        shortageQty: 0,
        sellableQty: 494,
        hppUnit: 158000,
        targetBin: 'A-02-01',
        status: 'QC Selesai',
        inspector: 'Dina Rahmawati',
        defects: [
          { category: 'Resleting Seret', qty: 6, disposition: 'Perbaikan Internal', note: 'Resleting jepang belakang perlu ganti kepala zip', photoTag: 'IMG_QC_039A.jpg' }
        ],
        shortageNote: 'Pengiriman lengkap 100% sesuai PO.'
      },
      {
        id: 'PO-MV-2026-038',
        batchCode: 'BTH-2612-SCF-09',
        vendorId: 'VND-04',
        vendorName: 'Sentra Scarf Nusantara',
        sku: 'SCF-CRM-ALL',
        productName: 'Voal Daily Scarf',
        variant: 'Cream · All Size',
        collection: 'Hajj & Umrah',
        orderDate: '2026-12-15',
        receivedDate: '2026-12-26',
        poQty: 800,
        receivedQty: 768,
        qcPassedQty: 720,
        qcRejectedQty: 48,
        shortageQty: 32,
        sellableQty: 720,
        hppUnit: 42000,
        targetBin: 'C-01-01',
        status: 'Perlu Klaim Vendor',
        inspector: 'Siti Aisyah',
        defects: [
          { category: 'Laser Cut Tepi Gosong', qty: 34, disposition: 'Retur ke Vendor', note: 'Potongan pinggir terlalu panas meninggalkan garis coklat', photoTag: 'IMG_QC_038A.jpg' },
          { category: 'Benang Ketarik (Snagging)', qty: 14, disposition: 'Reject Area', note: 'Serat voal ketarik di sisi tengah', photoTag: 'IMG_QC_038B.jpg' }
        ],
        shortageNote: 'Kurang kirim 32 pcs (1 karton tertahan ekspedisi supplier).'
      },
      {
        id: 'PO-MV-2026-042',
        batchCode: 'BTH-2612-RMT-03',
        vendorId: 'VND-05',
        vendorName: 'Konveksi Al-Falah',
        sku: 'RMT-MCH-SM',
        productName: 'Ruma Tunik',
        variant: 'Mocha · SM',
        collection: 'Meraih',
        orderDate: '2026-12-26',
        receivedDate: '2026-12-30',
        poQty: 450,
        receivedQty: 446,
        qcPassedQty: 438,
        qcRejectedQty: 8,
        shortageQty: 4,
        sellableQty: 438,
        hppUnit: 112000,
        targetBin: 'B-01-02',
        status: 'QC Selesai',
        inspector: 'Budi Santoso',
        defects: [
          { category: 'Noda Kapur Jahit Membandel', qty: 8, disposition: 'Perbaikan Internal', note: 'Perlu spot-cleaning sebelum putaway', photoTag: 'IMG_QC_042A.jpg' }
        ],
        shortageNote: 'Kurang 4 pcs masuk credit note PO berikutnya.'
      }
    ],

    inboundTrend: [
      { month: 'JUL', po: 2600, passed: 2440 },
      { month: 'AGU', po: 3100, passed: 2950 },
      { month: 'SEP', po: 2850, passed: 2680 },
      { month: 'OKT', po: 3450, passed: 3290 },
      { month: 'NOV', po: 3900, passed: 3710 },
      { month: 'DES', po: 3350, passed: 3145 }
    ],

    // =====================================================================
    // MODULE B: MULTI-WAREHOUSE MANAGEMENT (7 Locations + Event Stock + Transfers)
    // =====================================================================
    warehouses: [
      {
        id: 'WH-MAIN',
        name: 'Main Warehouse',
        category: 'Pusat',
        fungsi: 'Gudang pusat utama & fulfillment online',
        address: 'Kawasan Gudang Kopo, Bandung',
        totalPcs: 8420,
        capacity: 12000,
        skuCount: 312,
        pic: 'Hendra Wijaya',
        sellable: true,
        status: 'Aktif'
      },
      {
        id: 'WH-STR-BDG',
        name: 'Store Bandung',
        category: 'Retail Store',
        fungsi: 'Stok penjualan toko flagship Bandung',
        address: 'Jl. Cendana No. 10, Bandung Wetan',
        totalPcs: 1640,
        capacity: 2200,
        skuCount: 148,
        pic: 'Nadia Putri',
        sellable: true,
        status: 'Aktif'
      },
      {
        id: 'WH-STR-OTH',
        name: 'Store Lainnya',
        category: 'Cabang',
        fungsi: 'Stok cabang retail Jakarta & Surabaya',
        address: 'FX Sudirman & Tunjungan',
        totalPcs: 1120,
        capacity: 1800,
        skuCount: 116,
        pic: 'Arif Rahman',
        sellable: true,
        status: 'Aktif'
      },
      {
        id: 'WH-EVENT',
        name: 'Event Warehouse',
        category: 'Event & Bazar',
        fungsi: 'Stok pameran dan bazar aktif',
        address: 'Trans Luxury Convention Center (7 Hari)',
        totalPcs: 635,
        capacity: 2500,
        skuCount: 64,
        pic: 'Raka Pratama',
        sellable: true,
        status: 'Rekonsiliasi (-5)'
      },
      {
        id: 'WH-RET',
        name: 'Return Area',
        category: 'Karantina',
        fungsi: 'Barang retur / penukaran dalam pemeriksaan',
        address: 'Main WH — Zona Karantina R1',
        totalPcs: 84,
        capacity: 400,
        skuCount: 29,
        pic: 'Dina Rahmawati',
        sellable: false,
        status: 'Inspeksi'
      },
      {
        id: 'WH-REJ',
        name: 'Reject Area',
        category: 'Karantina',
        fungsi: 'Barang cacat QC inbound & rusak event',
        address: 'Main WH — Zona Karantina R2',
        totalPcs: 141,
        capacity: 500,
        skuCount: 19,
        pic: 'Budi Santoso',
        sellable: false,
        status: 'Siap Retur Vendor'
      },
      {
        id: 'WH-TRN',
        name: 'Transit',
        category: 'In-Flight',
        fungsi: 'Barang dalam perpindahan antar-gudang',
        address: 'Kurir Internal / Ekspedisi Antar-Cabang',
        totalPcs: 240,
        capacity: 1000,
        skuCount: 14,
        pic: 'Sistem Otomatis',
        sellable: false,
        status: '2 Pengiriman'
      }
    ],

    // EXACT PROMPT EVENT SIMULATION (7-day exhibition)
    activeEvent: {
      id: 'EVT-2026-BMFW',
      name: 'Bandung Modest Fashion Week 2026',
      duration: '7 Hari (23 – 29 Des 2026)',
      location: 'Trans Convention Center, Bandung',
      pic: 'Raka Pratama (Event Lead)',
      transferRef: 'TRF-2026-081',
      returnTransferRef: 'TRF-2026-090',
      sentQty: 2000,
      soldQty: 1350,
      damagedQty: 10,
      actualReturnQty: 635,
      // Computed: expectedReturn = 2000 - 1350 - 10 = 640; variance = 640 - 635 = 5
      missingBreakdown: [
        { sku: 'AZT-BLK-SM', product: 'Aziza Tunik Black SM', missingQty: 2, hpp: 145000, lastLog: 'Shift Sore Hari ke-6 · Booth A2', pic: 'Raka Pratama' },
        { sku: 'SCF-CRM-ALL', product: 'Voal Daily Scarf Cream', missingQty: 2, hpp: 42000, lastLog: 'Bongkar Muat Penutupan · Karton #04', pic: 'Bagas (Crew Event)' },
        { sku: 'RMT-MCH-SM', product: 'Ruma Tunik Mocha SM', missingQty: 1, hpp: 112000, lastLog: 'Display Manekin · Hari ke-7', pic: 'Laras (SPG Booth)' }
      ],
      movementHistory: [
        { time: '22 Des 19:30', action: 'Dispatch dari Main Warehouse ke Event Warehouse', ref: 'TRF-2026-081', delta: '+2.000 pcs', actor: 'Hendra Wijaya → Raka Pratama', type: 'in' },
        { time: '23–29 Des', action: 'Akumulasi Transaksi POS Selama Pameran (7 Hari)', ref: 'POS-EVT-7D', delta: '-1.350 pcs', actor: 'Tim Kasir Event (4 Shift)', type: 'sale' },
        { time: '29 Des 21:15', action: 'Pencatatan Barang Rusak / Cacat Display ke Reject Area', ref: 'QC-EVT-010', delta: '-10 pcs', actor: 'Raka Pratama (Disetujui QC)', type: 'damage' },
        { time: '30 Des 09:40', action: 'Penerimaan Fisik Kembali di Main Warehouse', ref: 'TRF-2026-090', delta: '635 / 640 pcs', actor: 'Dina Rahmawati (Penerima Gudang)', type: 'return' },
        { time: '30 Des 10:05', action: 'Sistem Mendeteksi Selisih Stok Event & Membuka Tiket Audit', ref: 'AUD-EVT-005', delta: '-5 pcs SELISIH', actor: 'Auto-Reconciliation Engine', type: 'variance' }
      ]
    },

    transfers: [
      {
        id: 'TRF-2026-092',
        date: '30 Des 2026 · 11:20',
        fromWh: 'WH-MAIN',
        fromName: 'Main Warehouse',
        toWh: 'WH-STR-BDG',
        toName: 'Store Bandung',
        sku: 'AZT-BLK-SM',
        product: 'Aziza Tunik Black SM',
        sentQty: 150,
        receivedQty: null,
        senderPic: 'Hendra Wijaya',
        receiverPic: 'Nadia Putri',
        status: 'In Transit',
        note: 'Restock weekend Store Cendana'
      },
      {
        id: 'TRF-2026-091',
        date: '30 Des 2026 · 08:45',
        fromWh: 'WH-MAIN',
        fromName: 'Main Warehouse',
        toWh: 'WH-STR-OTH',
        toName: 'Store Lainnya',
        sku: 'ZKK-NVY-LXL',
        product: 'Zea Koko Navy LXL',
        sentQty: 90,
        receivedQty: null,
        senderPic: 'Hendra Wijaya',
        receiverPic: 'Arif Rahman',
        status: 'In Transit',
        note: 'Kirim via ekspedisi kargo cabang Jakarta'
      },
      {
        id: 'TRF-2026-090',
        date: '30 Des 2026 · 09:40',
        fromWh: 'WH-EVENT',
        fromName: 'Event Warehouse',
        toWh: 'WH-MAIN',
        toName: 'Main Warehouse',
        sku: 'MULTI-SKU (64)',
        product: 'Retur Sisa Pameran BMFW (7 Hari)',
        sentQty: 640,
        receivedQty: 635,
        senderPic: 'Raka Pratama',
        receiverPic: 'Dina Rahmawati',
        status: 'Diterima Selisih (-5)',
        note: 'Kurang 5 pcs saat bongkar di Main WH — masuk audit event'
      },
      {
        id: 'TRF-2026-088',
        date: '28 Des 2026 · 15:10',
        fromWh: 'WH-RET',
        fromName: 'Return Area',
        toWh: 'WH-MAIN',
        toName: 'Main Warehouse',
        sku: 'LND-SGE-SM',
        product: 'Lana Dress Sage SM',
        sentQty: 24,
        receivedQty: 24,
        senderPic: 'Dina Rahmawati',
        receiverPic: 'Hendra Wijaya',
        status: 'Diterima Lengkap',
        note: 'Lolos inspeksi ulang penukaran ukuran'
      },
      {
        id: 'TRF-2026-087',
        date: '27 Des 2026 · 13:05',
        fromWh: 'WH-MAIN',
        fromName: 'Main Warehouse',
        toWh: 'WH-REJ',
        toName: 'Reject Area',
        sku: 'AZT-BLK-SM',
        product: 'Aziza Tunik Black SM (QC Reject)',
        sentQty: 25,
        receivedQty: 25,
        senderPic: 'Dina Rahmawati',
        receiverPic: 'Budi Santoso',
        status: 'Diterima Lengkap',
        note: 'Pemisahan hasil QC PO-MV-2026-041'
      }
    ],

    // =====================================================================
    // MODULE C: WAREHOUSE LOCATION MANAGEMENT (ZONA - RAK - BIN & HANDHELD)
    // =====================================================================
    bins: [
      // EXACT PROMPT EXAMPLES FIRST
      { id: 'A-01-02', zone: 'A', rack: '01', bin: '02', sku: 'AZT-BLK-SM', product: 'Aziza Tunik', color: 'Black', colorHex: '#18181B', size: 'SM', qty: 120, capacity: 150, batch: 'BTH-2612-AZT-01', category: "Women's Wear" },
      { id: 'A-01-03', zone: 'A', rack: '01', bin: '03', sku: 'AZT-BLK-LXL', product: 'Aziza Tunik', color: 'Black', colorHex: '#18181B', size: 'LXL', qty: 90, capacity: 150, batch: 'BTH-2612-AZT-01', category: "Women's Wear" },
      { id: 'B-03-01', zone: 'B', rack: '03', bin: '01', sku: 'AZT-CRM-SM', product: 'Aziza Tunik', color: 'Cream', colorHex: '#E8DCCB', size: 'SM', qty: 75, capacity: 150, batch: 'BTH-2612-AZT-01', category: "Women's Wear" },

      // Additional Realistic Mistyvori Rack Matrix across Zones A, B, C
      { id: 'A-01-01', zone: 'A', rack: '01', bin: '01', sku: 'AZT-BLK-XXL', product: 'Aziza Tunik', color: 'Black', colorHex: '#18181B', size: 'XXL', qty: 65, capacity: 150, batch: 'BTH-2612-AZT-01', category: "Women's Wear" },
      { id: 'A-01-04', zone: 'A', rack: '01', bin: '04', sku: 'AZT-CRM-LXL', product: 'Aziza Tunik', color: 'Cream', colorHex: '#E8DCCB', size: 'LXL', qty: 138, capacity: 150, batch: 'BTH-2612-AZT-01', category: "Women's Wear" },
      { id: 'A-02-01', zone: 'A', rack: '02', bin: '01', sku: 'LND-SGE-SM', product: 'Lana Dress', color: 'Sage', colorHex: '#9CAF9C', size: 'SM', qty: 142, capacity: 150, batch: 'BTH-2612-LND-02', category: "Women's Wear" },
      { id: 'A-02-02', zone: 'A', rack: '02', bin: '02', sku: 'LND-SGE-LXL', product: 'Lana Dress', color: 'Sage', colorHex: '#9CAF9C', size: 'LXL', qty: 84, capacity: 150, batch: 'BTH-2612-LND-02', category: "Women's Wear" },
      { id: 'A-02-03', zone: 'A', rack: '02', bin: '03', sku: 'LND-MCH-SM', product: 'Lana Dress', color: 'Mocha', colorHex: '#9C7B63', size: 'SM', qty: 48, capacity: 150, batch: 'BTH-2612-LND-02', category: "Women's Wear" },
      { id: 'A-02-04', zone: 'A', rack: '02', bin: '04', sku: null, product: 'Bin Kosong — Siap Putaway', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-', category: 'Tersedia' },

      { id: 'B-01-01', zone: 'B', rack: '01', bin: '01', sku: 'RMT-MCH-SM', product: 'Ruma Tunik', color: 'Mocha', colorHex: '#9C7B63', size: 'SM', qty: 110, capacity: 150, batch: 'BTH-2612-RMT-03', category: "Women's Wear" },
      { id: 'B-01-02', zone: 'B', rack: '01', bin: '02', sku: 'RMT-MCH-LXL', product: 'Ruma Tunik', color: 'Mocha', colorHex: '#9C7B63', size: 'LXL', qty: 132, capacity: 150, batch: 'BTH-2612-RMT-03', category: "Women's Wear" },
      { id: 'B-02-01', zone: 'B', rack: '02', bin: '01', sku: 'ZKK-NVY-LXL', product: 'Zea Koko', color: 'Navy', colorHex: '#1E3A5F', size: 'LXL', qty: 128, capacity: 150, batch: 'BTH-2612-ZKK-04', category: "Men's Wear" },
      { id: 'B-02-02', zone: 'B', rack: '02', bin: '02', sku: 'FRK-WHT-SM', product: 'Fara Koko', color: 'Broken White', colorHex: '#F3F1EA', size: 'SM', qty: 58, capacity: 150, batch: 'BTH-2612-FRK-01', category: "Men's Wear" },
      { id: 'B-03-02', zone: 'B', rack: '03', bin: '02', sku: 'ZEA-OLV-SM', product: 'Zea Tunik', color: 'Olive', colorHex: '#6B705C', size: 'SM', qty: 96, capacity: 150, batch: 'BTH-2612-ZEA-02', category: "Women's Wear" },
      { id: 'B-03-03', zone: 'B', rack: '03', bin: '03', sku: null, product: 'Bin Kosong — Siap Putaway', color: '-', colorHex: '#E4E4E7', size: '-', qty: 0, capacity: 150, batch: '-', category: 'Tersedia' },

      { id: 'C-01-01', zone: 'C', rack: '01', bin: '01', sku: 'SCF-CRM-ALL', product: 'Voal Daily Scarf', color: 'Cream', colorHex: '#E8DCCB', size: 'ALL', qty: 240, capacity: 300, batch: 'BTH-2612-SCF-09', category: 'Muslim Essentials' },
      { id: 'C-01-02', zone: 'C', rack: '01', bin: '02', sku: 'PRY-SGE-ALL', product: 'Safiya Praying Set', color: 'Sage', colorHex: '#9CAF9C', size: 'ALL', qty: 105, capacity: 150, batch: 'BTH-2612-PRY-02', category: 'Muslim Essentials' },
      { id: 'C-02-01', zone: 'C', rack: '02', bin: '01', sku: 'KDS-DRS-06', product: 'Aira Dress Kids', color: 'Dusty Pink', colorHex: '#D8A7B1', size: '6Y', qty: 62, capacity: 150, batch: 'BTH-2612-KDS-01', category: 'Kids Wear' },
      { id: 'C-02-02', zone: 'C', rack: '02', bin: '02', sku: 'OUT-VST-LXL', product: 'Kala Knit Vest', color: 'Charcoal', colorHex: '#3F3F46', size: 'LXL', qty: 34, capacity: 120, batch: 'BTH-2612-OUT-04', category: 'Outerwear' }
    ],

    // Handheld Scanner Picking Queue (connected directly to exact bins!)
    pickingTasks: [
      {
        id: 'PCK-001',
        orderId: 'MV001',
        channel: 'Shopee',
        customer: 'Siti Nurhaliza',
        sku: 'AZT-BLK-SM',
        product: 'Aziza Tunik',
        variant: 'Black · SM',
        qty: 2,
        zone: 'A',
        rack: '01',
        bin: '02',
        locationCode: 'A-01-02',
        status: 'Menunggu Scan'
      },
      {
        id: 'PCK-002',
        orderId: 'MV002',
        channel: 'TikTok Shop',
        customer: 'Rani Kusuma',
        sku: 'AZT-BLK-LXL',
        product: 'Aziza Tunik',
        variant: 'Black · LXL',
        qty: 1,
        zone: 'A',
        rack: '01',
        bin: '03',
        locationCode: 'A-01-03',
        status: 'Menunggu Scan'
      },
      {
        id: 'PCK-003',
        orderId: 'MV003',
        channel: 'Website',
        customer: 'Aulia Putri',
        sku: 'AZT-CRM-SM',
        product: 'Aziza Tunik',
        variant: 'Cream · SM',
        qty: 3,
        zone: 'B',
        rack: '03',
        bin: '01',
        locationCode: 'B-03-01',
        status: 'Menunggu Scan'
      },
      {
        id: 'PCK-004',
        orderId: 'MV004',
        channel: 'WhatsApp',
        customer: 'Fajar Nugroho',
        sku: 'ZKK-NVY-LXL',
        product: 'Zea Koko',
        variant: 'Navy · LXL',
        qty: 1,
        zone: 'B',
        rack: '02',
        bin: '01',
        locationCode: 'B-02-01',
        status: 'Menunggu Scan'
      }
    ]
  };

  // Deep clone helper so Reset Demo always works cleanly
  function getClone() {
    return JSON.parse(JSON.stringify(initialData));
  }

  return { getInitialState: getClone };
})();
