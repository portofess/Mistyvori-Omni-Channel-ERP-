# Panduan Prosedural Penggunaan Sistem Mistyvori Retail

Dokumen ini adalah **panduan langkah demi langkah (SOP)** untuk membantu seluruh tim Mistyvori — mulai dari **Owner**, **Tim Penjualan**, **Tim Gudang**, hingga **Tim Event** — memahami fungsi setiap menu, tampilan layar, dan alur kerja harian dengan mudah tanpa istilah teknis yang membingungkan.

> **Cara Membaca Panduan Ini:**
> Setiap gambar dilengkapi **kotak garis oranye** dan **lingkaran angka (`1`, `2`, `3`, ...)**. Cukup cocokkan angka pada gambar dengan penjelasan bernomor tepat di bawah gambar tersebut, lalu ikuti langkah kerjanya.

---

## Daftar Isi

1. [Alur Kerja Besar (Dari Konveksi sampai Pelanggan)](#1-alur-kerja-besar-dari-konveksi-sampai-pelanggan)
2. [Pembagian Menu Berdasarkan Peran / Divisi](#2-pembagian-menu-berdasarkan-peran--divisi)
3. [Mengenal Tampilan Utama, Navigasi & Ganti Peran](#3-mengenal-tampilan-utama-navigasi--ganti-peran)
4. [Menu Dashboard (Ringkasan & Analitik Jual)](#4-menu-dashboard-ringkasan--analitik-jual)
5. [Menu Pesanan (Penjualan Semua Kanal)](#5-menu-pesanan-penjualan-semua-kanal)
6. [Menu Produk & Stok (Katalog, Sinkron Stok & 9 Kanal)](#6-menu-produk--stok-katalog-sinkron-stok--9-kanal)
7. [Menu Kasir (POS — Toko Bandung & Pameran)](#7-menu-kasir-pos--toko-bandung--pameran)
8. [Menu Barang Masuk (PO, Terima, Cek Kualitas, Barcode & Vendor)](#8-menu-barang-masuk-po-terima-cek-kualitas-barcode--vendor)
9. [Menu Gudang & Event (Transfer, Pameran 7 Hari, 7 Lokasi & Opname)](#9-menu-gudang--event-transfer-pameran-7-hari-7-lokasi--opname)
10. [Menu Lokasi Rak (Atur & Peta Zona–Rak–Kotak)](#10-menu-lokasi-rak-atur--peta-zonarakkotak)
11. [Menu Kemas & Kirim (Ambil Scanner, Cek Ulang, Ekspedisi & Staf)](#11-menu-kemas--kirim-ambil-scanner-cek-ulang-ekspedisi--staf)
12. [Menu Retur & Tukar (Penukaran Ukuran, Warna & Model)](#12-menu-retur--tukar-penukaran-ukuran-warna--model)
13. [Menu Analisis Stok (Modal Tertahan, 8 Indikator & Rencana Aksi)](#13-menu-analisis-stok-modal-tertahan-8-indikator--rencana-aksi)
14. [Menu Keuangan & Fitur Asisten Tanya AI](#14-menu-keuangan--fitur-asisten-tanya-ai)
15. [Catatan Kesiapan Data Sebelum Penggunaan Operasional Penuh (Go-Live)](#15-catatan-kesiapan-data-sebelum-penggunaan-operasional-penuh-go-live)

---

## 1. Alur Kerja Besar (Dari Konveksi sampai Pelanggan)

Agar tidak ada stok yang hilang atau selisih, setiap bagian menjalankan proses secara berurutan seperti bagan berikut:

```mermaid
flowchart TD
  A["1. Barang Masuk<br/>(Buat PO → Terima → Cek Kualitas → Cetak Barcode)"] --> B["2. Lokasi Rak<br/>(Simpan ke Zona – Rak – Kotak)"]
  B --> C["3. Produk & Stok<br/>(Stok Bersama Tersinkron ke 9 Kanal)"]
  C --> D1["4A. Pesanan Online<br/>(Shopee, TikTok, Web, WA)"]
  C --> D2["4B. Kasir / POS<br/>(Toko Bandung & Pameran 7 Hari)"]
  B --> E["4C. Gudang & Event<br/>(Transfer via Transit & Hitung Pameran)"]
  D1 --> F["5. Kemas & Kirim<br/>(Scan Ambil → Cek Ulang Kemas → Serah Ekspedisi)"]
  F --> G["6. Retur & Tukar<br/>(Cek Batas 2 Hari → Biaya Layanan → Kirim Ulang)"]
  A --> H["7. Analisis Stok & Dashboard<br/>(Pantau Modal Tertahan, Vendor Cacat & Omzet)"]
  D2 --> H
  E --> H
  G --> H
```

---

## 2. Pembagian Menu Berdasarkan Peran / Divisi

Agar layar setiap staf tetap ringkas dan tidak membingungkan, sistem sudah memisahkan menu berdasarkan **Peran Divisi** (bisa diganti lewat tombol di kanan atas layar):

| Peran Divisi | Kode | Menu yang Muncul | Tugas Utama Harian |
| :--- | :---: | :--- | :--- |
| **Owner** | `OW` | Dashboard, Produk & Stok, Gudang & Event, Analisis Stok, Keuangan | Memantau omzet, modal tertahan, selisih pameran/opname, dan kualitas vendor. |
| **Penjualan** | `PN` | Pesanan, Produk & Stok, Kasir (POS), Retur & Tukar, Lokasi Rak | Menarik pesanan marketplace, cetak resi massal, melayani kasir toko, dan memproses tukar barang. |
| **Gudang** | `GD` | Produk & Stok, Barang Masuk, Gudang & Event, Lokasi Rak, Kemas & Kirim | Menerima barang konveksi, cek kualitas, menata rak, transfer antar-gudang, opname, serta ambil–kemas–kirim paket. |
| **Tim Event** | `EV` | Kasir (POS), Gudang & Event, Lokasi Rak | Mencatat penjualan di booth pameran/bazar dan menghitung pengembalian stok pameran 7 hari. |
| **Semua Akses** | `SM` | Seluruh 11 menu | Khusus admin utama atau saat presentasi/pelatihan seluruh modul. |

---

## 3. Mengenal Tampilan Utama, Navigasi & Ganti Peran

Halaman mana pun yang Anda buka memiliki kerangka navigasi yang sama seperti gambar berikut:

![Navigasi Utama dan Ganti Peran](./screenshots/01-navigasi-dan-peran.png)

**Penjelasan Penomoran di Gambar:**
1. **Logo & Tombol Lipat Menu (`<<`):** Menampilkan logo Mistyvori, peran yang sedang aktif, dan tombol `<<` untuk mengecilkan menu samping agar area kerja lebih luas (klik lagi `>>` untuk memperluas).
2. **Daftar Menu Samping:** Dikelompokkan menjadi 3 bagian yang rapi — **Utama** (Dashboard, Pesanan, Produk & Stok, Keuangan), **Kasir** (Kasir POS), dan **Gudang** (Barang Masuk, Gudang & Event, Lokasi Rak, Kemas & Kirim, Retur & Tukar, Analisis Stok). Angka kecil di samping nama menu adalah pengingat jumlah tugas yang perlu ditangani (contoh: `3` pesanan baru, `-5` selisih event).
3. **Kotak Pencarian Cepat (`⌘ K`):** Ketik nomor pesanan, kode produk (SKU), nama produk, atau nama konveksi untuk langsung menyaring data di halaman yang sedang dibuka.
4. **Tombol Ganti Peran Divisi (`OW · PN · GD`):** Klik untuk memilih peran (**Owner**, **Penjualan**, **Gudang**, **Tim Event**, atau **Semua Akses**). Daftar menu di sebelah kiri otomatis menyesuaikan divisi yang dipilih.
5. **Notifikasi (Lonceng) & Export:** Ikon lonceng menampilkan peringatan penting (pesanan mendekati batas kirim, selisih pameran, konveksi cacat tinggi). Tombol oranye **Export** mengunduh data halaman aktif dalam bentuk file tabel Excel/CSV.
6. **Tombol `Tanya AI`:** Membuka asisten pintar untuk menanyakan ringkasan bisnis kapan saja tanpa harus membuka banyak menu.

**Catatan Penting Tentang Tombol `+ Input`:**
Di setiap halaman kerja, formulir pengisian data sengaja **dilipat secara bawaan** agar layar tabel terlihat lega. Cukup klik tombol hitam **`+ Input`** untuk membuka formulir, lalu klik **`Tutup`** setelah selesai mengisi.

---

## 4. Menu Dashboard (Ringkasan & Analitik Jual)

**Siapa yang memakai:** Owner / Pimpinan.
**Fungsi:** Memantau kesehatan bisnis secara cepat lewat angka ringkas dan grafik, terpisah dari layar input harian staf.

### 4A. Tab Ringkasan

![Dashboard Ringkasan](./screenshots/02-dashboard-ringkasan.png)

**Penjelasan Penomoran di Gambar:**
1. **Pemilih Tab Dashboard:** Berpindah antara tampilan **Ringkasan** (kesehatan stok & gudang) dan **Analitik Jual** (performa penjualan).
2. **4 Kartu Angka Utama:**
   - *Kartu Oranye:* **Modal Tertahan di Stok** (contoh: Rp247.000.000 dari 1.900 potong).
   - *Kartu 2:* **Pesanan Penjualan Aktif** beserta jumlah pesanan yang mendesak dikirim.
   - *Kartu 3:* **Stok Lolos Cek Kualitas (QC)** beserta persentase lolos, jumlah cacat, dan kurang kirim.
   - *Kartu 4:* **Selisih Stok Pameran 7 Hari** (menyala merah jika ada selisih yang perlu diperiksa).
3. **2 Grafik Pemantauan:**
   - *Kiri:* Grafik **Konveksi/Vendor Cacat & Kurang Kirim Tertinggi** (batang oranye = cacat, batang hitam = kurang kirim).
   - *Kanan:* Grafik **Tren Barang Masuk vs Lolos Cek Kualitas 6 Bulan Terakhir**.
4. **Kualitas Barang Masuk & Menu Cepat:** Lengkungan indikator persentase lolos QC dan 6 tombol pintas menuju halaman operasional yang sedang memiliki antrean.

### 4B. Tab Analitik Jual

![Dashboard Analitik Jual](./screenshots/03-dashboard-analitik.png)

**Penjelasan Penomoran di Gambar:**
1. **Tab `Analitik Jual`:** Klik tab ini untuk melihat rincian penjualan lintas kanal.
2. **4 Indikator Penjualan:** Rata-rata nilai belanja per pesanan (**AOV**), kanal penyumbang omzet terbesar, **Tingkat Pembatalan (%)**, dan **Tingkat Retur (%)**.
3. **Omzet per Kanal & Warna/Ukuran Terlaris:** Membandingkan kontribusi Shopee, TikTok Shop, Toko & Event, dan Website, serta memperlihatkan warna (Hitam, Cream, Sage, Mocha) dan ukuran (`SM`, `LXL`, `XXL`) yang paling banyak dibeli untuk bahan keputusan produksi berikutnya.
4. **Tabel Performa Koleksi:** Menampilkan jumlah potong terjual, total omzet, dan sisa stok untuk setiap koleksi Mistyvori (*Raya Collections*, *Menyapa Kembali*, *Hajj & Umrah*, *Meraih*, *Somewhere*).

---

## 5. Menu Pesanan (Penjualan Semua Kanal)

**Siapa yang memakai:** Tim Penjualan / Admin Marketplace.
**Fungsi:** Menarik pesanan otomatis dari marketplace, mencatat pesanan WhatsApp/Instagram/Toko, memproses & mencetak resi secara massal, memantau batas waktu pengiriman, hingga mencatat pembatalan & pengembalian dana (refund).

![Pesanan Proses dan Resi](./screenshots/04-pesanan-proses-resi.png)

**Penjelasan Penomoran di Gambar:**
1. **3 Tab Pesanan:**
   - **Proses & Resi:** Menarik pesanan baru, input manual, proses massal, dan cetak resi massal.
   - **Pengiriman:** Memantau pesanan yang mendekati batas waktu kirim (SLA) dan melacak status kurir.
   - **Batal & Refund:** Melihat daftar pesanan yang dibatalkan, alasan batal, serta status pengembalian dana dan pengembalian stok.
2. **Panel Input Pesanan & Tarik Otomatis:**
   - Klik tombol oranye **`Tarik Otomatis`** untuk menarik pesanan masuk terbaru dari Shopee/TikTok/Website secara otomatis.
   - Klik **`+ Input`** untuk membuka formulir input pesanan manual (dari WhatsApp, Instagram, atau Toko), lalu isi Kanal, Nama Pembeli, Produk, Jumlah & Kurir, lalu klik **`+ Simpan Pesanan`**. Stok langsung direservasi agar tidak terjual ganda.
3. **Bar Aksi Massal (Hitam):**
   - Klik **`Pilih Baru`** untuk mencentang semua pesanan berstatus *Pesanan Baru* sekaligus.
   - Klik **`Proses Massal`** agar pesanan terpilih langsung berpindah ke antrean tim gudang (menu *Kemas & Kirim*).
   - Klik **`Cetak Resi`** untuk menerbitkan nomor resi dan membuka tampilan siap cetak sekaligus.
4. **Tabel Daftar Pesanan:** Menampilkan nomor pesanan, kanal & pembeli, kode produk (SKU), total belanja, sisa waktu batas kirim (merah jika mendesak), kurir/resi, serta status.

**Langkah Kerja Harian Tim Penjualan:**
1. Buka menu **Pesanan** → klik **`Tarik Otomatis`** setiap pagi dan siang (atau gunakan **`+ Input`** untuk pesanan WhatsApp).
2. Klik **`Pilih Baru`** → klik **`Proses Massal`** → klik **`Cetak Resi`**.
3. Pindah ke tab **`Pengiriman`** untuk memastikan pesanan yang berlabel merah (*sisa ≤ 4 jam*) segera diserahkan ke ekspedisi.
4. Jika pembeli membatalkan pesanan, masuk ke tab **`Batal & Refund`** untuk mencatat alasan batal sehingga stok kembali otomatis ke sistem.

---

## 6. Menu Produk & Stok (Katalog, Sinkron Stok & 9 Kanal)

**Siapa yang memakai:** Tim Penjualan, Tim Gudang, dan Owner.
**Fungsi:** Membuat kode produk & varian (SKU) otomatis, mengatur harga per kanal, melihat kartu riwayat keluar-masuk stok, serta menyinkronkan satu stok bersama ke seluruh 9 kanal penjualan agar tidak pernah terjadi pesanan ganda (overselling).

### 6A. Tab Katalog SKU

![Produk Katalog SKU](./screenshots/05-produk-katalog-sku.png)

**Penjelasan Penomoran di Gambar:**
1. **3 Tab Produk & Stok:** **Katalog SKU**, **Sinkron Stok**, dan **Kanal Jual** (9 kanal aktif).
2. **Bar `+ Input` Buat Produk & Varian SKU:** Klik **`+ Input`** untuk menambah produk baru. Cukup isi Nama Produk, Kategori, Koleksi, Modal (HPP), Harga Jual, daftar Warna (pisahkan koma), dan Ukuran (pisahkan koma) → klik **`Generate SKU`**. Sistem langsung membuat semua kombinasi kode SKU secara otomatis.
3. **Filter Kategori & Koleksi:** Menyaring daftar produk berdasarkan kategori (misal *Women's Wear*, *Men's Wear*) atau koleksi (*Raya Collections*, *Somewhere*, dll.).
4. **Tabel Katalog SKU:** Menampilkan kode SKU, foto produk, varian warna/ukuran, jumlah stok, harga Shopee & Website, serta lokasi rak.
   - Klik **`Riwayat`** untuk melihat riwayat keluar-masuk barang (kartu stok) produk tersebut.
   - Klik **`Harga`** untuk mengatur perbedaan harga jual di Shopee, TikTok, Website, dan Toko Offline.

### 6B. Tab Sinkron Stok & Tab Kanal Jual

![Produk Sinkron Stok](./screenshots/06-produk-sinkron-stok.png)

**Penjelasan Penomoran di Gambar:**
1. **Tombol Simulasi Potong Stok Lintas Kanal:** Bisa dicoba klik `-1 Shopee`, `-1 TikTok`, `-1 Web`, `-1 Toko`, atau `+1 Batal` untuk melihat bagaimana satu sumber stok langsung berkurang/bertambah serentak di semua kanal.
2. **Ringkasan Stok Bersama Real-Time:** Memperlihatkan Stok Awal, jumlah terjual di tiap kanal, sisa **Tersedia**, serta **Stok Jual Online** (setelah dikurangi Stok Aman / *Safety Stock*).
3. **Atur Stok Aman & Kuota (`+ Input`):** Klik **`+ Input`** untuk menentukan berapa potong yang ditahan sebagai cadangan aman agar marketplace tidak kehabisan stok saat ada pembeli di toko offline.
4. **Log Sinkronisasi:** Mencatat status pembaruan stok ke tiap marketplace. Jika ada baris berstatus merah **`Gagal`** (misal karena batas koneksi Shopee), cukup klik tombol oranye **`Sinkron Ulang`**.

*Catatan untuk Tab **`Kanal Jual`**:* Menampilkan daftar 9 kanal penjualan Mistyvori (Shopee, TikTok Shop, Tokopedia, Lazada, Website, WhatsApp, Instagram, Toko Bandung, Pameran/Bazar) beserta status koneksi dan tombol **`Sinkron`** per kanal.

---

## 7. Menu Kasir (POS — Toko Bandung & Pameran)

**Siapa yang memakai:** Staf Kasir Toko Bandung & Tim Event Pameran.
**Fungsi:** Mencatat penjualan tatap muka (offline) dengan tampilan katalog bergambar, menambahkan produk baru ke katalog beserta fotonya, dan langsung memotong stok toko atau stok pameran.

![Kasir POS](./screenshots/07-kasir-pos.png)

**Penjelasan Penomoran di Gambar:**
1. **Panel `+ Input` Tambah Produk Katalog:** Klik **`+ Input`** jika ingin menambahkan produk baru beserta fotonya (bisa pilih foto studio bawaan atau *Upload Foto Sendiri* dari komputer/HP). Produk yang ditambahkan langsung tampil di katalog kasir dan katalog SKU.
2. **Pilihan Lokasi Kasir:** Pilih **`Toko Bandung`** jika sedang berjaga di toko Jl. Cendana, atau pilih **`Pameran 7 Hari`** jika sedang melayani pengunjung di booth pameran. Pilihan ini memastikan stok yang terpotong berasal dari lokasi yang benar.
3. **Katalog Visual Produk:** Menampilkan foto produk pakaian, warna, ukuran, harga, dan sisa stok di pojok kanan atas foto. **Klik kartu produk mana saja** untuk langsung memasukkannya ke keranjang belanja.
4. **Keranjang Belanja & Pembayaran:**
   - Gunakan tombol **`-`** dan **`+`** untuk mengubah jumlah barang, atau **`Kosongkan`** untuk membatalkan.
   - Pilih metode pembayaran: **`QRIS`**, **`Tunai`**, atau **`Kartu / Transfer`**.
   - Klik tombol oranye **`Bayar & Potong Stok`** untuk menyelesaikan transaksi. Riwayat struk langsung tercatat di tabel *Transaksi Kasir (POS) Hari Ini* di bawahnya.

---

## 8. Menu Barang Masuk (PO, Terima, Cek Kualitas, Barcode & Vendor)

**Siapa yang memakai:** Tim Gudang & Bagian Produksi.
**Fungsi:** Mengelola seluruh proses kedatangan barang dari konveksi/vendor mulai dari membuat Pesanan Pembelian (PO), menghitung barang datang, memeriksa kualitas (QC), mencatat barang cacat & kurang kirim, mencetak stiker barcode batch, hingga menilai performa konveksi.

![Barang Masuk dan QC](./screenshots/08-barang-masuk-qc.png)

**Penjelasan Penomoran di Gambar:**
1. **4 Tab Barang Masuk:**
   - **Terima & QC:** Menerima barang datang, mencocokkan dengan PO, mencatat cacat & kurang kirim.
   - **Buat PO:** Menerbitkan Pesanan Pembelian baru ke konveksi (nomor PO dan kode batch dibuat otomatis).
   - **Barcode:** Memilih gelombang produksi (batch) dan mencetak stiker barcode siap tempel.
   - **Vendor:** Melihat peringkat konveksi dengan tingkat barang cacat dan kurang kirim tertinggi.
2. **Formulir Penerimaan & Cek Kualitas (`+ Input`):**
   - Pilih Konveksi, Produk, Kotak Rak tujuan, dan isi Nama Pemeriksa.
   - Masukkan **Jumlah Pesanan (PO)** (misal `1.000`), **Jumlah Barang Datang** (misal `990`), dan **Jumlah Barang Cacat** (misal `25`).
   - Sistem langsung menghitung otomatis: **Stok Siap Dijual (`965 pcs`)**, **Kurang Kirim (`10 pcs`)**, dan **Persentase Cacat (`2,5%`)**.
   - Pilih Jenis Cacat, tulis catatan bukti foto, lalu klik **`Simpan Penerimaan & Masukkan Stok Siap Jual`**.
3. **Strip Simulasi Penerimaan Aktif:** Menampilkan ringkasan cepat penerimaan terakhir agar pemeriksa langsung melihat perbandingan PO, Datang, Lolos QC, Cacat, Kurang, dan Siap Dijual.
4. **Daftar Penerimaan Barang & Batch:** Tabel riwayat seluruh PO dan kode batch.
   - Klik **`Bukti Cacat`** untuk melihat dokumentasi rincian cacat dan klaim ke konveksi.
   - Klik **`Barcode`** untuk langsung melihat dan mencetak label barcode batch tersebut.

---

## 9. Menu Gudang & Event (Transfer, Pameran 7 Hari, 7 Lokasi & Opname)

**Siapa yang memakai:** Tim Gudang, Tim Event, dan Owner.
**Fungsi:** Mengatur 7 lokasi penyimpanan resmi, mewajibkan dokumen surat jalan setiap perpindahan barang, menghitung stok pameran 7 hari beserta audit selisihnya, serta melakukan hitung fisik berkala (Stock Opname).

### 9A. Tab Transfer Antar-Gudang

![Gudang Transfer](./screenshots/09-gudang-transfer.png)

**Penjelasan Penomoran di Gambar:**
1. **4 Tab Gudang & Event:** **Transfer**, **Event**, **7 Lokasi**, dan **Opname**.
2. **Formulir Kirim Barang (`+ Input`):** Pilih Lokasi Asal (misal *Gudang Pusat*), Lokasi Tujuan (misal *Toko Bandung*), Produk, Jumlah Kirim, serta Nama Pengirim & Penerima → klik **`Terbitkan Surat Jalan & Kirim ke Transit`**. Barang otomatis masuk status **Transit (Dalam Perjalanan)** agar stok tidak tercatat ganda di dua tempat.
3. **Daftar Surat Jalan Transfer:**
   - Saat barang tiba di lokasi tujuan, penerima wajib mengklik tombol oranye **`Konfirmasi Terima`** lalu mengisi jumlah fisik yang benar-benar diterima. Jika kurang dari jumlah kirim, sistem otomatis menandai status merah *Selisih*.

### 9B. Tab Event (Pameran / Bazar 7 Hari)

![Gudang Event 7 Hari](./screenshots/10-gudang-event-7hari.png)

**Penjelasan Penomoran di Gambar:**
1. **Bar `+ Input` Hitung Stok Pameran:** Klik **`+ Input`** untuk memperbarui angka *Stok Dikirim*, *Terjual Selama Pameran*, *Barang Rusak*, dan *Aktual Kembali di Gudang*.
2. **6 Kartu Rekonsiliasi Otomatis:** Menampilkan rumus otomatis pameran 7 hari (contoh: Dikirim `2.000` − Terjual `1.350` − Rusak `10` = Seharusnya Kembali `640`; karena Aktual Kembali `635`, kotak merah langsung menampilkan **Selisih Stok `5 pcs`**).
3. **Kotak Audit Produk Selisih & PIC:** Memperlihatkan daftar produk apa saja yang berselisih, total nilai modalnya (Rp494.000), catatan kejadian terakhir, dan **nama Penanggung Jawab (PIC)** masing-masing.
4. **Garis Waktu Pergerakan Barang:** Riwayat kronologis dari barang dikirim, terjual, rusak, dibongkar, hingga terdeteksi selisih beserta nama staf di tiap tahap.

### 9C. Tab Opname (Hitung Fisik Stok) & Tab 7 Lokasi

![Gudang Stock Opname](./screenshots/11-gudang-stock-opname.png)

**Penjelasan Penomoran di Gambar:**
1. **Bar `+ Input` Sesi Opname Baru:** Klik **`+ Input`** untuk membuka sesi hitung fisik baru dengan memilih Lokasi Gudang dan Tanggal.
2. **Tabel Input Hitung Fisik:** Ketik langsung jumlah baju yang dihitung secara fisik di kolom **Fisik**. Kolom **Selisih** langsung menghitung perbedaannya (`0` hijau = sesuai, `-3` merah = kurang, `+2` biru = lebih).
3. **Tombol `Ajukan Koreksi Selisih`:** Klik setelah semua barang selesai dihitung agar usulan penyesuaian stok terkirim untuk persetujuan Owner.

*Catatan untuk Tab **`7 Lokasi`**:* Menampilkan kapasitas dan isi stok di 7 lokasi penyimpanan Mistyvori: **Gudang Pusat**, **Toko Bandung**, **Toko Cabang Lainnya**, **Gudang Pameran (Event)**, **Area Barang Retur**, **Area Barang Cacat (Reject)**, dan **Barang Dalam Perjalanan (Transit)**.

---

## 10. Menu Lokasi Rak (Atur & Peta Zona–Rak–Kotak)

**Siapa yang memakai:** Tim Gudang (dan bisa dilihat Tim Penjualan/Event untuk cek posisi barang).
**Fungsi:** Memberikan alamat simpan spesifik **Zona – Rak – Kotak (Bin)** untuk setiap kode produk (contoh: `AZT-BLK-SM` di `A-01-02`), sehingga staf gudang tidak perlu mencari barang secara manual.

![Lokasi Rak Peta](./screenshots/12-lokasi-rak-peta.png)

**Penjelasan Penomoran di Gambar:**
1. **2 Tab Lokasi Rak:**
   - **Atur Rak:** Formulir untuk menaruh barang baru hasil QC ke kotak rak tertentu, memindahkan rak, atau mengosongkan kotak (isi jumlah `0`), dilengkapi tabel daftar alamat seluruh SKU.
   - **Peta Rak:** Tampilan denah visual gudang berdasarkan Zona A, Zona B, dan Zona C.
2. **Peta Visual Zona – Rak – Kotak:** Warna kotak yang makin pekat menandakan kotak hampir penuh; kotak abu-abu bertuliskan `KOSONG` berarti siap diisi barang baru. Klik kotak mana saja untuk memeriksanya.
3. **Panel Detail Kotak Terpilih:** Menampilkan kode koordinat besar (contoh `A-01-02`), nama produk, varian warna & ukuran, isi saat ini dibanding kapasitas kotak, kode batch produksi, serta tombol **`Atur / Pindah Stok`**.

---

## 11. Menu Kemas & Kirim (Ambil Scanner, Cek Ulang, Ekspedisi & Staf)

**Siapa yang memakai:** Tim Gudang (Picker / Pengambil Barang, Packer / Pengemas, dan Staf Serah Ekspedisi).
**Fungsi:** Menjalankan alur 9 langkah pemenuhan pesanan dengan validasi scan barcode ganda agar **mustahil salah kirim warna, ukuran, atau jumlah**.

![Kemas dan Kirim Scanner](./screenshots/13-kemas-kirim-scanner.png)

**Penjelasan Penomoran di Gambar:**
1. **4 Tab Tahapan & Indikator Alur 9 Langkah:**
   - **Ambil:** Pengambilan barang dari rak oleh Picker (Langkah 1–4).
   - **Kemas:** Pengecekan ulang barcode & cetak resi oleh Packer (Langkah 5–7).
   - **Ekspedisi:** Penyerahan paket ke kurir ekspedisi & pengurangan stok fisik (Langkah 8–9).
   - **Staf:** Tabel produktivitas harian masing-masing Picker & Packer (jumlah paket, rata-rata menit, akurasi scan, dan jumlah salah kirim yang berhasil dicegah).
2. **Layar HP / Scanner (Koordinat Besar):** Menampilkan alamat rak super jelas (**ZONA A · RAK 01 · KOTAK 02**), nama produk, warna, ukuran, dan jumlah yang harus diambil.
3. **Kolom Scan Barcode & Validasi:** Arahkan scanner ke barcode baju (atau ketik kode SKU) lalu klik **`Scan & Ambil`**. Jika warna/ukuran tidak cocok, sistem **menolak otomatis** dengan peringatan merah.
4. **Daftar Antrean Ambil Barang:** Menampilkan semua pesanan yang sudah diproses dari menu *Pesanan* dan sedang menunggu diambil.

**Alur Kerja Lengkap 9 Langkah:**
1. Di tab **`Ambil`**, Picker mengambil barang sesuai koordinat di layar lalu scan barcode hingga cocok.
2. Paket otomatis pindah ke tab **`Kemas`**. Packer melakukan **scan ulang barcode & cek jumlah fisik**. Sistem akan menolak konfirmasi jika warna, ukuran, atau jumlah salah; jika cocok, resi langsung dicetak.
3. Paket pindah ke tab **`Ekspedisi`**. Saat kurir datang menjemput, klik **`Serahkan ke Ekspedisi`**. Stok fisik langsung berkurang dan status pesanan berubah menjadi *Sedang Dikirim*.

---

## 12. Menu Retur & Tukar (Penukaran Ukuran, Warna & Model)

**Siapa yang memakai:** Tim Penjualan / Layanan Pelanggan (CS) & Tim Area Retur.
**Fungsi:** Mendigitalisasi kebijakan penukaran Mistyvori secara otomatis — memvalidasi batas waktu maksimal **2 hari** sejak barang diterima, mewajibkan bukti **video unboxing & foto hangtag**, menghitung **biaya layanan** (`Rp25.000` tukar ukuran, `Rp30.000` tukar warna, `Rp35.000` tukar model) + **selisih harga**, dan langsung mereservasi produk pengganti.

![Retur dan Penukaran Produk](./screenshots/14-retur-tukar-produk.png)

**Penjelasan Penomoran di Gambar:**
1. **3 Tab Retur & Tukar:**
   - **Pengajuan:** Membuat tiket penukaran baru & melihat kalkulator biaya otomatis.
   - **Cek & Kirim:** Memeriksa fisik barang yang dikembalikan pembeli, lalu klik *Lolos Pemeriksaan Retur* → *Kirim Ulang & Catat ke Pembukuan*.
   - **Aturan:** Melihat kebijakan penukaran yang fleksibel per kanal (Website, WhatsApp, Shopee, TikTok, Toko Bandung).
2. **Formulir Pengajuan & Kalkulator Otomatis (`+ Input`):**
   - Pilih Kanal Penjualan, Nama Pembeli, Tanggal Barang Diterima, dan Tanggal Pengajuan → kotak hijau/merah langsung memvalidasi apakah masih dalam batas maksimal 2 hari.
   - Pilih Jenis Penukaran (Ukuran / Warna / Model), Produk Asal, Produk Pengganti, dan Jumlah → sistem langsung menghitung **Biaya Pelayanan**, **Selisih Harga Produk**, dan **Total Dibayar Pembeli**.
   - Lampirkan bukti video unboxing & foto hangtag, lalu klik **`Simpan Pengajuan & Reservasi Pengganti`**.
3. **Daftar Pengajuan Penukaran Terbaru:** Menampilkan semua pengajuan aktif, status reservasi produk pengganti, dan tombol cepat menuju tab **`Cek & Kirim`**.

---

## 13. Menu Analisis Stok (Modal Tertahan, 8 Indikator & Rencana Aksi)

**Siapa yang memakai:** Owner / Pengambil Keputusan.
**Fungsi:** Melihat berapa ratus juta modal kerja yang sedang tertahan di stok gudang berdasarkan umur persediaan, sehingga Owner dapat cepat memutuskan strategi cuci gudang, bundling promo, redistribusi ke pameran, atau produksi ulang.

![Analisis Stok dan Modal](./screenshots/15-analisis-stok-modal.png)

**Penjelasan Penomoran di Gambar:**
1. **3 Tab Analisis Stok:**
   - **Modal Stok:** Tabel nilai modal tertahan (`Stok × HPP`) berdasarkan umur stok.
   - **Indikator:** Penjelasan awam dan angka untuk 8 indikator kesehatan stok (*Fast Moving*, *Slow Moving*, *Dead Stock*, *Stock Aging*, *Sell-Through Rate*, *Days of Inventory*, *Reorder Point*, *Inventory Value*).
   - **Rencana:** Formulir untuk mencatat keputusan tindak lanjut (misal: *Cuci Gudang Diskon 35%*, *Paket Bundling*, *Pindah ke Pameran*, atau *Pesan Ulang Produksi*) beserta target jumlah dan PIC-nya.
2. **3 Kartu Ringkasan Modal:** Menampilkan Total Modal Tertahan (`Rp247.000.000`), porsi modal yang menumpuk di stok berumur **≥ 90 hari** (`Rp172.000.000` — prioritas dicairkan), serta jumlah strategi aksi yang sedang berjalan.
3. **Tabel Umur Stok & Saran Tindakan:** Memperlihatkan rincian tiap produk (misal Aziza Tunik umur 30 hari = *Cepat Laku*, Ruma Tunik umur 90 hari = *Lambat Terjual*, Lana Dress umur 180 hari = *Stok Tidak Bergerak*) lengkap dengan saran tindakan praktis.

---

## 14. Menu Keuangan & Fitur Asisten Tanya AI

### 14A. Menu Keuangan (`Soon`)
Menu **Keuangan** saat ini disiapkan sebagai halaman penampung khusus (*placeholder*) karena modul akuntansi dan pembukuan sedang dikerjakan secara terpisah dan nantinya akan disambungkan langsung ke menu ini.

### 14B. Fitur Asisten `Tanya AI`

![Tanya AI Asisten](./screenshots/16-tanya-ai-asisten.png)

**Penjelasan Penomoran di Gambar:**
1. **Ikon Kunci (Pengaturan Gemini API Key):**
   - Tanpa API Key, asisten otomatis bekerja dalam **Mode Demo Lokal** (langsung menjawab dari data aktual sistem tanpa biaya).
   - Jika ingin jawaban analisis bebas menggunakan kecerdasan buatan **Google Gemini**, klik ikon kunci ini, masukkan Gemini API Key Anda, lalu klik **Simpan**. Kunci hanya tersimpan di browser Anda sendiri.
2. **4 Tombol Pertanyaan Cepat:** Klik langsung salah satu tombol (*Modal ≥ 90 hari?*, *Vendor cacat?*, *Selisih event?*, atau *Perlu restock?*) untuk mendapatkan jawaban instan.
3. **Kolom Ketik Pertanyaan & Kirim:** Ketik pertanyaan bisnis apa saja dalam bahasa Indonesia sehari-hari lalu klik tombol kirim oranye.

---

## 15. Catatan Kesiapan Data Sebelum Penggunaan Operasional Penuh (Go-Live)

Untuk tahap **uji alur kerja, pelatihan tim, dan presentasi**, seluruh alur inti Mistyvori sudah terhubung lengkap. Namun sebelum sistem digunakan untuk operasional harian sungguhan secara serentak di banyak perangkat, ada **4 hal penting** yang perlu dilengkapi pada tahap pengembangan berikutnya agar tidak ada kekurangan data:

1. **Halaman Master Data Konveksi/Vendor & Ekspedisi:** Saat ini daftar 5 konveksi dan kurir sudah tersedia otomatis. Untuk penggunaan jangka panjang, perlu form tambah/edit profil konveksi (nomor rekening, kontak PIC, tempo pembayaran) serta manajemen daftar kurir.
2. **Penerimaan Barang Susulan (*Partial Receiving*):** Jika konveksi mengirim 990 pcs dari PO 1.000 pcs lalu menyusul mengirim 10 pcs sisanya minggu depan, perlu tombol **Terima Susulan** pada nomor PO yang sama agar staf tidak perlu membuat nomor PO baru.
3. **Halaman Persetujuan Owner (*Approval*) & Riwayat Perubahan (*Audit Log*):** Saat ini selisih Stock Opname dan selisih Pameran 7 Hari sudah memberi tanda *Menunggu ACC Owner*. Pada tahap berikutnya (Gelombang 2), perlu halaman khusus bagi Owner untuk klik **Setujui / Tolak** serta catatan permanen siapa mengubah angka apa dan jam berapa.
4. **Database Terpusat & Integrasi Modul Keuangan:** Saat ini data simulasi tersimpan di browser masing-masing komputer (`localStorage`). Agar admin kantor, staf gudang, kasir Toko Jl. Cendana, dan tim booth pameran melihat data yang sama secara real-time sekaligus menyambungkan data HPP, biaya penukaran, dan pencairan marketplace ke modul Keuangan, sistem perlu dihubungkan ke server database terpusat dan API marketplace resmi.
