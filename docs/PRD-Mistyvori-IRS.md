# Product Requirements Document (PRD)
# MISTYVORI INTEGRATED RETAIL SYSTEM (IRS)

| Field | Detail |
| :--- | :--- |
| **Document ID** | `PRD-MV-IRS-001` |
| **Version** | `1.0 — Master Baseline` |
| **Date** | `30 Desember 2026` |
| **Product Name** | **Mistyvori Integrated Retail System (IRS)** — *One Platform. All Channels. Full Control.* |
| **Client / Brand** | **Mistyvori** (Modest Fashion Retail — Bandung, Jawa Barat) |
| **Stakeholders** | Mas Eko (Owner/CEO Mistyvori), A Amris (Project Initiator / Operational Lead), Val (Product & System Architect — VLINT / AOS) |
| **Design System** | `coral-obsidian-bento-dashboard` (Shell A — Classic Left Sidebar & Soft Bento Grid, 100% Lokal Tanpa CDN) |
| **UX Architecture** | **Input-First & Plain Indonesian Language** — Pemisahan tegas antara **Dashboard Grafik** (Menu 0) dan **7 Menu Kerja Operasional** (Input di bagian atas, tanpa singkatan tanpa kepanjangan). Lihat detail lengkap di [RENCANA-MENU-DAN-SKENARIO.md](./RENCANA-MENU-DAN-SKENARIO.md). |
| **Architecture Strategy** | **Hybrid ERP System** (Custom Omnichannel + Custom WMS + Custom Analytics/Reconciliation + Integrated Accounting Engine) |
| **Execution Scope** | **Full Interactive Prototype:** Dashboard Grafik + Modul 01 (Pesanan Omnichannel 8 Fitur) + Modul 02 Lengkap (WMS Sub-Modul A, B, C, D, E, F) |

---

## 1. Executive Summary & Product Vision

**Mistyvori Integrated Retail System (IRS)** adalah platform web terintegrasi (*Fashion Retail ERP*) yang menyatukan tiga pilar operasional utama Mistyvori dalam satu *Single Source of Truth*:
1. **Module 01 — Omnichannel:** Pusat pengelolaan pesanan, katalog SKU lintas varian, sinkronisasi stok real-time, dan analitik penjualan dari seluruh kanal online & offline.
2. **Module 02 — Warehouse Management System (WMS):** Pengendalian perjalanan fisik barang dari konveksi/vendor, Quality Control, penyimpanan berbasis alamat rak (Zona–Rak–Bin), manajemen multi-gudang termasuk stok event/pameran, fulfillment berbasis barcode, hingga manajemen retur & penukaran.
3. **Module 03 — Accounting & Financial Integration:** Pencatatan HPP fashion terperinci, rekonsiliasi pencairan dana marketplace (*settlement*), jurnal otomatis, profitabilitas per SKU/koleksi/channel, dan laporan keuangan.

### Strategi Arsitektur (Hybrid System — Rekomendasi Tahap 1)
Mempertimbangkan efisiensi modal kerja dan preferensi anggaran awal di bawah **Rp200.000.000**, pendekatan **Hybrid System** dipilih:
- **Dibangun Custom (Aset Inti VLINT):** Centralized Dashboard, Omnichannel Order & SKU Hub, Warehouse Management System (WMS), Inventory Intelligence, Marketplace Settlement Reconciliation, Business Analytics, dan pondasi VLINT AOS (AI Business Assistant).
- **Integrasi Software Matang (Opsional sesuai Discovery):** Engine pembukuan penuh (misal Accurate / Jurnal) melalui API atau ekspor jurnal terstruktur jika Mistyvori sudah memiliki sistem accounting yang berjalan.

---

## 2. Konteks Bisnis & Domain Modest Fashion (Mistyvori)

### 2.1 Profil Brand
- **Identitas:** Brand modest fashion asal Bandung (*daily essentials* — nyaman, simpel, stylish). Lokasi toko fisik: Jl. Cendana No. 10, Bandung Wetan, Kota Bandung.
- **8 Kategori Produk:** Women's Wear (Blouse, Tunik, Dress, Skirt), Men's Wear (Koko, Shirt), Kids Wear (Dress Kids, Koko Kids), Family Series, Outerwear (Jacket, Vest, Sweater), Activewear, Muslim Essentials (Scarf, Praying Set), Accessories.
- **Pola Peluncuran:** Berbasis koleksi musiman (*Raya Collections*, *Menyapa Kembali*, *Somewhere*, *Meraih*, *Hajj & Umrah*).
- **9 Kanal Penjualan:** Website Mistyvori, Shopee, TikTok Shop, Tokopedia, Lazada, WhatsApp (Direct & CS), Instagram, Offline Store (POS), Exhibition & Event (Bazar/Pameran).

### 2.2 Tantangan Khusus Industri Fashion (SKU Explosion & Operational Pain Points)
- **Kompleksitas SKU:** 1 model produk (mis. *Aziza Tunik*) × 4 warna × 3 ukuran = **12 SKU**. Untuk 200 model, sistem harus secara presisi mengelola **≥ 2.400 SKU aktif** beserta batch produksinya.
- **Aturan Penukaran Khusus Mistyvori:** Pengajuan maksimal **2 hari** setelah diterima, dengan biaya layanan berjenjang:
  - Penukaran Size: **Rp25.000/pcs**
  - Penukaran Warna: **Rp30.000/pcs**
  - Penukaran Model: **Rp35.000/pcs**

| # | Masalah Operasional | Dampak Bisnis | Solusi Sistem |
| :-: | :--- | :--- | :--- |
| 1 | Stok antar-marketplace tidak sinkron | Overselling & pembatalan pesanan | Real-time Stock Sync + Auto-Reservation |
| 2 | Banyak variasi warna & ukuran | Salah ambil barang (picking error) | Barcode SKU + Zona–Rak–Bin + Dual Scan |
| 3 | Penjualan tersebar di 9 kanal | Sulit memantau performa & omzet | Centralized Order & Sales Analytics |
| 4 | Pencairan dana marketplace berbeda-beda | Cash flow & piutang sulit dilacak | Marketplace Settlement Reconciliation |
| 5 | Biaya admin, affiliate, promo tiap kanal berbeda | Margin aktual tidak terlihat | Contribution Margin & Channel Profitability |
| 6 | Stok koleksi lama menumpuk | Ratusan juta modal kerja tertahan | Stock Aging & Dead Stock Intelligence |
| 7 | Penukaran ukuran/warna manual | Selisih stok & kebocoran pencatatan | Digital Return & Exchange Workflow |
| 8 | Distribusi ke toko & pameran/event | Selisih barang tanpa akuntabilitas | Multi-Warehouse Transfer + Event Reconciliation |
| 9 | Laporan keuangan masih manual | Keputusan produksi & clearance terlambat | Auto-Journal & Executive Dashboard |

---

## 3. Arsitektur Sistem & Alur Terintegrasi

### 3.1 High-Level Architecture
```mermaid
flowchart TD
    A["MISTYVORI Integrated Retail System"] --> B["Module 01: Omnichannel"]
    A --> C["Module 02: Warehouse Management (WMS)"]
    A --> D["Module 03: Accounting & Finance"]
    B --> E["Sales, SKU & Order Engine"]
    C --> F["Inbound, Multi-WH, Bin & Fulfillment"]
    D --> G["HPP, Settlement & Auto-Journal"]
    E --> H[("Central Transactional Database")]
    F --> H
    G --> H
    H --> I["Executive Management Dashboard"]
    I --> J["Business Intelligence"]
    I --> K["VLINT AOS AI Assistant (Phase 6)"]
```

### 3.2 End-to-End Transaction Flow (Order-to-Cash)
1. Customer checkout *Aziza Tunik* (`AZT-BLK-SM`) di Shopee → **Omnichannel** menarik pesanan.
2. Sistem melakukan **Reservasi Stok** pada SKU terkait → update stok tersedia ke TikTok, Tokopedia, Website, dan POS.
3. **WMS** menerbitkan *Picking List* beserta alamat rak (`Zona A · Rak 01 · Bin 02`) ke perangkat staf gudang.
4. Picker scan barcode produk → Packer verifikasi ulang (sistem menolak jika warna/size/qty salah) → cetak resi → serahkan ekspedisi.
5. Stok fisik berkurang otomatis → **Accounting** mencatat pengurangan persediaan, HPP, dan piutang marketplace.
6. Saat dana marketplace cair → modul **Marketplace Settlement** mencocokkan potongan admin/affiliate/ongkir dengan mutasi bank → margin aktual terbarui di **Executive Dashboard**.

---

## 4. Spesifikasi Modul 01 — Omnichannel (Centralized Sales & Order Management)

### 4.1 Ruang Lingkup Fitur
| Sub-Modul | Kebutuhan Fungsional Utama |
| :--- | :--- |
| **1A. Channel Integration** | Konektor API resmi Shopee, TikTok Shop, Tokopedia, Lazada, Website, POS Store/Event, serta input manual terstruktur untuk WhatsApp & Instagram. |
| **1B. Centralized Order Hub** | Inbox pesanan terpusat (`Order ID`, `Channel`, `SKU`, `Total`, `SLA Batas Kirim`, `Status`), bulk processing, cetak resi massal, tracking resi, pembatalan, refund/retur. |
| **1C. Master Product & SKU Matrix** | Generator matriks varian (Model × Warna × Ukuran → kode SKU standar mis. `AZT-BLK-SM`), foto, barcode, kategori, koleksi, batch produksi, HPP, harga per channel, lokasi bin default. |
| **1D. Stock Synchronization** | Update real-time ke semua kanal terhubung; *auto-reservation* saat order masuk; *safety stock* per SKU; alokasi kuota khusus flash sale/live; pelepasan stok otomatis jika batal; monitoring sync error & pencegahan double-order. |
| **1E. Unified CS *(Add-on Terpisah)*** | Unified inbox chat lintas kanal, profil & riwayat pembelian pelanggan, tiket komplain/retur, distribusi CS, opsi AI CS VLINT. |
| **1F. Sales Analytics** | Omzet per channel, produk/warna/ukuran terlaris, performa koleksi, AOV, cancel rate, return rate, margin per channel, evaluasi campaign. |

---

## 5. Spesifikasi Modul 02 — Warehouse Management System (WMS)

> **FOKUS EKSEKUSI TAHAP PERTAMA:** Sub-modul **2A (Inbound Management)**, **2B (Multi-Warehouse & Event Management)**, dan **2C (Warehouse Location Management)** menjadi prioritas implementasi utama pada fase ini.

### 5.1 Alur Fisik Barang (Procure-to-Fulfillment)
```mermaid
flowchart TD
    V["Vendor / Konveksi"] --> R["2A. Receiving (PO vs Aktual)"]
    R --> QC["2A. Quality Control"]
    QC -- "Lolos QC" --> BP["2A. Barcode Gen & 2C. Putaway ke Zona-Rak-Bin"]
    QC -- "Gagal QC" --> RJ["2B. Reject Area / Retur Vendor"]
    BP --> WI["2B. Multi-Warehouse Inventory"]
    WI -- "Transfer Order" --> EV["Store / Event Warehouse / Transit"]
    WI --> PK["2D. Picking via Handheld (Zona-Rak-Bin)"]
    PK --> PV["2D. Packing & Dual Verification"]
    PV --> SH["2D. Shipping"]
    SH --> CU["Customer"]
    CU -- "Retur / Tukar" --> RI["2B. Return Area & 2E. Inspection"]
    RI --> QC
```

---

### 5.2 Sub-Modul 2A — Inbound Management *(PRIORITAS EKSEKUSI)*

**Tujuan:** Mengelola seluruh barang masuk dari vendor, konveksi, supplier, maupun transfer antar-gudang dengan akurasi tinggi, jejak batch produksi, serta penilaian kualitas vendor.

#### Fitur Wajib
1. **Purchase Order (PO) Management:**
   - Pembuatan PO produksi/pembelian ke vendor/konveksi dengan detail: Nomor PO (`PO-MV-YYYY-XXX`), Vendor, Koleksi, Tanggal PO, Estimasi Datang (ETA), daftar SKU, Qty PO, dan HPP/unit.
   - Status PO: `Draft`, `Issued`, `Partially Received`, `QC In Progress`, `Completed`, `Discrepancy Flagged`.
2. **Penerimaan Barang (Goods Receiving) & Pencocokan PO vs Aktual:**
   - Staf gudang mencatat jumlah fisik barang datang per SKU terhadap PO.
   - Sistem menghitung otomatis **Kekurangan Pengiriman (`shortage_qty = po_qty - received_qty`)** dan menolak input tidak valid (`received_qty < 0`) atau memberi peringatan jika melebihi PO (*over-delivery*).
3. **Quality Control (QC) Inspection:**
   - Setiap penerimaan wajib melewati verifikasi QC dengan pemisahan:
     - `qc_passed_qty` → masuk ke **Stok Siap Dijual** (siap *putaway* ke `Main Warehouse`).
     - `qc_rejected_qty` → otomatis dialokasikan ke **`Reject Area`** (tidak boleh masuk stok jual omnichannel).
   - Validasi integritas matematis: `qc_passed_qty + qc_rejected_qty === received_qty`.
4. **Dokumentasi Barang Cacat (Defect Documentation):**
   - Wajib mencatat kode/kategori cacat (*Jahitan Lepas*, *Noda Kain*, *Ukuran Tidak Sesuai*, *Kancing/Resleting Rusak*, *Warna Belang*), jumlah per kategori, catatan inspektor, dan lampiran bukti foto.
   - Opsi tindak lanjut: *Retur ke Vendor*, *Perbaikan Konveksi*, atau *Write-off / Diskon Reject*.
5. **Pencatatan Barang Kurang (Shortage Log):**
   - Mencatat selisih pengiriman sebagai *Backorder / Klaim Vendor* yang memengaruhi pembayaran AP di modul Accounting.
6. **Barcode Generation:**
   - Generasi otomatis label barcode unik (format Code-128 / QR) per SKU & Batch produksi yang memuat: Nama Produk, SKU (`AZT-BLK-SM`), Warna/Ukuran, Kode Batch (`BTH-2612-AZT`), serta rekomendasi lokasi Bin tujuan. Mendukung cetak label satuan maupun massal.
7. **Pelacakan Batch Produksi (Production Batch Tracking):**
   - Setiap penerimaan terikat pada `batch_code` (contoh: `BTH-2612-AZT-01`) sehingga jika ditemukan cacat massal di kemudian hari, seluruh stok dari batch & vendor tersebut dapat ditelusuri cepat.
8. **Vendor Quality & Reliability Scorecard:**
   - Dashboard analitik otomatis menampilkan ranking vendor berdasarkan **Defect Rate (%) = `(Total Reject / Total Diterima) × 100%`** dan **Shortage Rate (%) = `(Total Kurang / Total PO) × 100%`**, untuk mengidentifikasi vendor dengan tingkat kecacatan atau kekurangan pengiriman tertinggi.

#### Skenario Simulasi Acuan (Baseline Acceptance Data)
| Keterangan | Jumlah | Formula / Aturan Sistem |
| :--- | :---: | :--- |
| **PO Produksi** | `1.000 pcs` | Input awal PO ke vendor/konveksi |
| **Barang Diterima** | `990 pcs` | Hasil hitung fisik saat receiving |
| **Lolos QC** | `965 pcs` | Diverifikasi layak jual oleh tim QC |
| **Reject** | `25 pcs` | Masuk `Reject Area` + wajib dokumentasi cacat (`Defect Rate = 2,53%`) |
| **Kekurangan Pengiriman** | `10 pcs` | Otomatis: `1.000 - 990` (`Shortage Rate = 1,00%`) |
| **Stok Siap Dijual** | `965 pcs` | Otomatis masuk stok sellable & sinkron ke omnichannel |

---

### 5.3 Sub-Modul 2B — Multi-Warehouse Management & Event Stock *(PRIORITAS EKSEKUSI)*

**Tujuan:** Memisahkan dan mengendalikan persediaan di berbagai lokasi fisik maupun virtual secara real-time, dengan tata kelola perpindahan berbasis dokumen dan rekonsiliasi ketat khusus pameran/bazar.

#### 7 Struktur Lokasi Penyimpanan Standar
| Kode Lokasi | Nama Lokasi | Kategori | Fungsi Operasional | Sellable Online? |
| :--- | :--- | :--- | :--- | :---: |
| `WH-MAIN` | **Main Warehouse** | Pusat | Gudang pusat utama penyimpanan & fulfillment online | Ya |
| `WH-STR-BDG` | **Store Bandung** | Retail Store | Stok penjualan toko fisik utama (Jl. Cendana No. 10) | POS / Opsional |
| `WH-STR-OTH` | **Store Lainnya** | Retail Branch | Stok cabang toko fisik lainnya | POS / Opsional |
| `WH-EVENT` | **Event Warehouse** | Temporary Event | Stok alokasi khusus pameran, pop-up & bazar | POS Event |
| `WH-RET` | **Return Area** | Quarantine | Barang retur/penukaran yang sedang diperiksa QC | Tidak |
| `WH-REJ` | **Reject Area** | Quarantine | Barang cacat hasil QC inbound/retur/event | Tidak |
| `WH-TRN` | **Transit** | Virtual In-Flight | Barang dalam perjalanan perpindahan antar-gudang | Tidak |

#### Fitur Wajib
1. **Warehouse Registry & Stock Overview:** Monitoring total stok (pcs), jumlah SKU unik, nilai inventori, dan tingkat okupansi setiap lokasi secara real-time.
2. **Mandatory Transfer Order (Dokumen Perpindahan Antar-Gudang):**
   - Setiap perpindahan antar lokasi **wajib** membuat dokumen `Transfer Order` (`TRF-YYYY-XXX`) yang memuat: Gudang Asal, Gudang Tujuan, Daftar SKU & Qty, PIC Pengirim, Tanggal Kirim, dan Catatan.
   - **Mekanisme 2-Tahap Anti-Kehilangan:**
     - Saat dikirim (*Dispatch*): stok otomatis dikurangi dari Gudang Asal dan dipindahkan ke lokasi **`Transit`**.
     - Saat tiba (*Receiving Confirmation*): PIC Gudang Tujuan wajib menekan **Konfirmasi Penerimaan** dan memasukkan qty aktual. Jika `qty_aktual < qty_kirim`, sistem otomatis menandai status **`Diterima dengan Selisih`** dan mencatat log investigasi.
3. **Fitur Khusus — Pengelolaan & Rekonsiliasi Stok Event (Pameran / Bazar):**
   - Setiap event dibuat sebagai sesi terikat (*Event ID*, Nama Pameran, Durasi/Tanggal, Lokasi, **PIC Penanggung Jawab**).
   - Melacak siklus hidup stok event secara penuh:
     1. Alokasi & Pengiriman Stok ke Event (`sent_qty`) via Transfer Order.
     2. Penjualan Selama Event (`sold_qty`).
     3. Pencatatan Barang Rusak/Cacat Event (`damaged_qty`) → dialihkan ke `Reject Area`.
     4. Kalkulasi otomatis **Seharusnya Kembali (`expected_return = sent_qty - sold_qty - damaged_qty`)**.
     5. Pencatatan **Aktual Kembali (`actual_return`)** saat barang dibongkar di `Main Warehouse`.
     6. Deteksi otomatis **Selisih Stok (`variance = expected_return - actual_return`)** lengkap dengan **riwayat pergerakan barang (movement ledger)**, daftar SKU selisih, dan **PIC penanggung jawab**.

#### Skenario Simulasi Acuan Event (Pameran 7 Hari)
| Aktivitas | Qty | Keterangan / Formula |
| :--- | :---: | :--- |
| **Stok dikirim ke event** | `2.000 pcs` | Transfer `WH-MAIN → WH-EVENT` |
| **Terjual selama event** | `1.350 pcs` | Tercatat dari transaksi POS event (Sell-through `67,5%`) |
| **Barang rusak** | `10 pcs` | Dipindahkan ke `WH-REJ` saat penutupan event |
| **Seharusnya kembali** | `640 pcs` | Otomatis: `2.000 - 1.350 - 10` |
| **Aktual kembali** | `635 pcs` | Hasil hitung fisik saat penerimaan balik di gudang |
| **Selisih stok** | `5 pcs` | Alert selisih (`-5 pcs`) beserta audit trail pergerakan & PIC |

---

### 5.4 Sub-Modul 2C — Warehouse Location Management (Zona–Rak–Bin) *(PRIORITAS EKSEKUSI)*

**Tujuan:** Menghilangkan waktu pencarian barang dan kesalahan pengambilan warna/ukuran dengan memetakan setiap SKU ke koordinat penyimpanan fisik yang spesifik.

#### Struktur Koordinat Lokasi
Format alamat terstandarisasi: **`[ZONA]-[RAK]-[BIN]`** (contoh: `A-01-02` = Zona A, Rak 01, Bin 02).

#### Contoh Data Pemetaan Acuan
| SKU | Produk & Varian | Zona | Rak | Bin | Qty |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `AZT-BLK-SM` | Aziza Tunik — Black / SM | `A` | `01` | `02` | `120` |
| `AZT-BLK-LXL` | Aziza Tunik — Black / LXL | `A` | `01` | `03` | `90` |
| `AZT-CRM-SM` | Aziza Tunik — Cream / SM | `B` | `03` | `01` | `75` |

#### Fitur Wajib
1. **Visual Zone–Rack–Bin Map:** Peta rak interaktif per zona yang menampilkan okupansi setiap bin (kosong, terisi sebagian, hampir penuh, penuh) dengan indikator visual intensitas.
2. **Putaway & Bin Assignment:** Memetakan stok hasil lolos QC dari Inbound (2A) ke bin tujuan secara langsung, termasuk fitur *Bin-to-Bin Relocation* (pindah rak internal) dengan audit log.
3. **SKU Location Lookup:** Pencarian instan berdasarkan SKU, nama produk, warna, ukuran, atau kode bin untuk langsung melihat lokasi tepat dan sisa stok.
4. **Instruksi Pengambilan (Smartphone / Handheld Scanner Picking Guide):**
   - Saat pesanan masuk, sistem menerbitkan instruksi pengambilan berurutan berdasarkan rute zona/rak terpendek.
   - Tampilan ramah layar genggam (smartphone / handheld scanner) menampilkan koordinat besar (`ZONA A · RAK 01 · BIN 02`), foto/swatch warna, ukuran, qty yang harus diambil, dan **input scan barcode**.
   - **Validasi Real-Time:** Jika barcode yang di-scan sesuai SKU target → terverifikasi hijau & lanjut ke item berikutnya. Jika barcode tidak cocok (salah warna/ukuran) → sistem menolak konfirmasi dengan peringatan merah tegas.

---

### 5.5 Sub-Modul 2D, 2E & 2F (Fase Lanjutan WMS)
- **2D. Picking, Packing & Shipping:** Reservasi stok otomatis, dual-scan verification (picker & packer), cetak resi massal, serah terima ekspedisi, dan tracking produktivitas staf gudang.
- **2E. Return & Exchange Management:** Portal pengajuan penukaran/retur, upload foto & video unboxing, validasi batas waktu 2 hari, perhitungan otomatis biaya layanan Mistyvori (Rp25k size / Rp30k warna / Rp35k model) + selisih harga, reservasi produk pengganti, inspeksi QC return, pengiriman ulang, dan pencatatan ke accounting.
- **2F. Inventory Intelligence:** Klasifikasi Fast Moving / Slow Moving / Dead Stock, Stock Aging (30/90/180 hari), Sell-Through Rate, Days of Inventory (DOI), Reorder Point, dan kalkulasi nilai modal tertahan (*Inventory Value*).

---

## 6. Spesifikasi Modul 03 — Accounting & Financial Integration

| Sub-Modul | Kebutuhan Fungsional Utama |
| :--- | :--- |
| **3A. Core Financial** | Chart of Accounts (CoA), General Ledger, Automatic Journal dari transaksi operasional, AP (utang vendor/konveksi), AR (piutang marketplace), Cash & Bank, Expense Management, Budgeting per divisi, Fixed Assets, Bank Reconciliation, Period Closing & Lock. |
| **3B. Marketplace Settlement** | Rekonsiliasi per pesanan antara Harga Jual, Diskon Seller, Biaya Admin, Komisi Affiliate, Subsidi Ongkir, Dana Cair, HPP, Packaging, hingga **Margin Kontribusi**. Melacak saldo dana tertahan di Shopee/TikTok/Tokopedia/Lazada dan mencocokkan dengan mutasi bank. *(Simulasi acuan: Harga Rp400k − Diskon Rp20k − Admin Rp32k − Affiliate Rp20k − Ongkir Rp8k = Dana Cair Rp320k − HPP Rp150k − Packaging Rp5k = Margin Kontribusi Rp165k).* |
| **3C. HPP & Fashion Costing** | Perhitungan HPP berbasis komponen produksi (Kain, Jasa Jahit, Kancing & Aksesori, Label, Finishing, Overhead Produksi, Transportasi Bahan — simulasi Rp145.000/pcs) maupun metode harga beli barang jadi vendor (FIFO / Moving Average sesuai kesepakatan accounting). |
| **3D. Profitability Analysis** | Analitik margin kontribusi & profitabilitas per Produk, SKU, Koleksi, Marketplace, Offline Store, Event, dan Campaign. |
| **3E. Financial Reporting** | Laba Rugi, Neraca, Arus Kas, Perubahan Ekuitas, Buku Besar, Neraca Saldo, Laporan AP/AR, Nilai Persediaan, Pengeluaran per Divisi, Budget vs Actual, Profitabilitas per Koleksi. |

---

## 7. Executive Dashboard, Navigasi & Hak Akses (RBAC)

### 7.1 Struktur 12 Menu Utama Web App
`Overview` · `Omnichannel` · `Customers` · `Warehouse` (Inbound, Multi-WH & Event, Locations/Bin, Picking/Packing) · `Inventory` · `Purchasing` · `Accounting` · `Finance` · `Analytics` · `Reports` · `Settings` · `AI Assistant`.

### 7.2 10 KPI Utama Executive Dashboard
Total Revenue · Total Orders · Gross Profit · Net Profit · Cash Available · Inventory Value · Pending Marketplace Settlement · Dead Stock Value · Pending Shipment · Return Rate.

### 7.3 Matrix Role Pengguna (13 Role)
`Owner/CEO`, `Operational Manager`, `Sales Admin`, `Customer Service`, `Warehouse Manager`, `Picker`, `Packer`, `Purchasing`, `Finance`, `Accounting`, `Store Staff`, `Event Staff`, `IT Administrator` — dengan pengamanan **RBAC**, **Approval Bertingkat** (koreksi stok, penghapusan selisih event, pembayaran vendor), **Audit Trail immutable**, **Lock Period Accounting**, **Auto-Backup**, dan **2FA**.

---

## 8. Model Data Inti (Core Database Entities)

```mermaid
erDiagram
    VENDORS ||--o{ PURCHASE_ORDERS : supplies
    PURCHASE_ORDERS ||--o{ INBOUND_RECEIPTS : receives
    INBOUND_RECEIPTS ||--o{ QC_INSPECTIONS : verified_by
    QC_INSPECTIONS ||--o{ DEFECT_LOGS : records
    PRODUCTS ||--o{ SKUS : has_variants
    SKUS ||--o{ PRODUCTION_BATCHES : tracked_in
    WAREHOUSES ||--o{ WAREHOUSE_BINS : contains
    WAREHOUSE_BINS ||--o{ INVENTORY_BALANCES : holds
    SKUS ||--o{ INVENTORY_BALANCES : stocked_as
    WAREHOUSES ||--o{ STOCK_TRANSFERS : origin_dest
    STOCK_TRANSFERS ||--o{ STOCK_TRANSFER_ITEMS : moves
    EVENTS ||--o{ EVENT_RECONCILIATIONS : audits
    SKUS ||--o{ STOCK_MOVEMENTS : ledger
```

| Tabel Inti | Kolom Kunci |
| :--- | :--- |
| `skus` | `id`, `sku_code` (unique), `product_id`, `color`, `size`, `barcode`, `collection_name`, `hpp`, `status` |
| `vendors` | `id`, `name`, `type` (konveksi/supplier), `contact`, `defect_rate_cached`, `shortage_rate_cached` |
| `purchase_orders` | `id`, `po_number`, `vendor_id`, `order_date`, `eta_date`, `total_po_qty`, `status` |
| `inbound_receipts` | `id`, `receipt_number`, `po_id`, `batch_code`, `received_by`, `received_at`, `received_qty`, `shortage_qty` |
| `qc_inspections` | `id`, `receipt_id`, `sku_id`, `passed_qty`, `rejected_qty`, `inspector_id`, `inspected_at`, `notes` |
| `defect_logs` | `id`, `qc_inspection_id`, `defect_category`, `qty`, `photo_url`, `disposition` (retur/perbaikan/reject) |
| `warehouses` | `id`, `code`, `name`, `type` (main/store/event/return/reject/transit), `address`, `capacity_pcs` |
| `warehouse_bins` | `id`, `warehouse_id`, `zone`, `rack`, `bin`, `location_code` (`A-01-02`), `max_capacity` |
| `inventory_balances` | `id`, `warehouse_id`, `bin_id`, `sku_id`, `batch_code`, `qty_on_hand`, `qty_reserved` |
| `stock_transfers` | `id`, `transfer_number`, `from_wh_id`, `to_wh_id`, `sender_pic`, `receiver_pic`, `status`, `dispatched_at`, `received_at` |
| `event_reconciliations` | `id`, `event_name`, `warehouse_id`, `pic_name`, `start_date`, `end_date`, `sent_qty`, `sold_qty`, `damaged_qty`, `expected_return`, `actual_return`, `variance_qty` |
| `stock_movements` | `id`, `ref_type`, `ref_id`, `sku_id`, `from_location`, `to_location`, `qty_delta`, `actor_id`, `created_at` (append-only ledger) |

---

## 9. Roadmap Pengembangan & Validasi

### 9.1 Tahapan Implementasi
| Phase | Fokus Deliverable | Estimasi |
| :--- | :--- | :---: |
| **Phase 0** | Business process mapping, audit data SKU, audit existing software & API | 2–3 minggu |
| **Phase 1** | Core architecture, Master SKU, User & RBAC, **WMS Foundation (2A, 2B, 2C)** | 3–4 minggu |
| **Phase 2** | Omnichannel (integrasi 2 channel utama dulu) & Centralized Order Management | 6–10 minggu |
| **Phase 3** | WMS Lanjutan (2D Picking/Packing, 2E Return/Exchange, 2F Inventory Intelligence) | 5–8 minggu |
| **Phase 4** | Accounting, HPP Costing & Marketplace Settlement Reconciliation | 8–12 minggu |
| **Phase 5** | Data migration, UAT (10 skenario kritis), training tim & Go-Live | 4–6 minggu |
| **Phase 6** | **VLINT AOS AI Business Assistant** (6 AI Agent via Dashboard & WhatsApp) | Opsional |

### 9.2 Skenario Pengujian Kritis (UAT Baseline — 10 Kasus)
1. **Inbound Short & Reject:** PO 1.000 → terima 990 → lulus QC 965, reject 25 → stok sellable tepat 965, `Reject Area` +25, kekurangan tercatat 10, vendor scorecard terbarui.
2. **Event Reconciliation Variance:** Kirim 2.000 ke Event → terjual 1.350 → rusak 10 → kembali aktual 635 → sistem otomatis menandai selisih `-5 pcs` dan mengaitkannya ke PIC & log pergerakan.
3. **Transfer 2-Tahap Transit:** Transfer `Main Warehouse → Store Bandung` 100 pcs → stok pindah ke `Transit` terlebih dahulu sampai dikonfirmasi penerima.
4. **Salah Scan Barcode Picker:** Picker scan `AZT-BLK-LXL` untuk pesanan `AZT-BLK-SM` → sistem menolak konfirmasi secara instan.
5. **Simultaneous Flash Sale Order:** 2 pesanan masuk bersamaan di Shopee & WhatsApp untuk stok sisa 1 pcs → reservasi atomik mencegah overselling.
6. **Pembatalan Pesanan:** Pesanan batal sebelum kirim → stok reservasi otomatis kembali ke `qty_available` seluruh channel.
7. **Penukaran Produk ≤ 2 Hari:** Pengajuan tukar warna → validasi tanggal lolos, biaya layanan Rp30.000/pcs terhitung otomatis, barang lama masuk `Return Area`.
8. **Marketplace Settlement Selisih:** Nominal cair bank berbeda dari estimasi potongan marketplace → sistem menandai anomali rekonsiliasi.
9. **Double Order Webhook:** Webhook duplikat dari marketplace → idempotency key mencegah pembuatan order ganda.
10. **Lock Period Accounting:** Upaya ubah transaksi pada bulan yang sudah *closed* → ditolak otomatis kecuali melalui jurnal penyesuaian berotorisasi Owner/Accounting Manager.

### 9.3 Open Discovery Checklist (Wajib Divalidasi ke A Amris)
- [ ] Daftar software eksisting di tiap divisi (POS, Marketplace aggregator, Excel, Accurate/Jurnal).
- [ ] Jumlah kanal & akun toko aktif + rata-rata order harian & puncak Ramadan.
- [ ] Jumlah gudang fisik, jumlah toko cabang, jumlah SKU aktif saat ini, dan ketersediaan perangkat barcode scanner.
- [ ] Apakah proses produksi bahan baku/konveksi (BOM kain/jahit) masuk ke Phase 1 atau mulai dari penerimaan barang jadi (PO Vendor).
- [ ] Metode penilaian persediaan (FIFO vs Average) & apakah accounting dibangun penuh atau integrasi ke software eksisting.
- [ ] Konfirmasi ulang pagu anggaran & prioritas MVP bersama Mas Eko.
