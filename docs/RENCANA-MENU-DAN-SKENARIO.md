# Rencana Struktur Menu Ramah Pengguna & Skenario Operasional
# Sistem Manajemen Retail Terpadu Mistyvori

| Informasi | Detail |
| :--- | :--- |
| **Dokumen Pendamping** | [PRD-Mistyvori-IRS.md](./PRD-Mistyvori-IRS.md) |
| **Tujuan Dokumen** | Menjelaskan fungsi setiap menu dengan **bahasa Indonesia sehari-hari** (tanpa singkatan membingungkan), memisahkan **Dashboard Grafik** dari **Halaman Input Kerja**, serta menyediakan **8 skenario operasional langkah demi langkah**. |
| **Prinsip UX Utama** | 1) **Input di Atas, Grafik Terpisah** — staf langsung melihat formulir input & daftar kerja tanpa perlu scroll jauh ke bawah.<br>2) **Satu Bagian = Satu Menu Utama** dengan sub-menu sesuai fiturnya.<br>3) **Bahasa Awam + Kepanjangan** — setiap istilah industri disertai artinya. |

---

## 1. Kamus Istilah Singkat (Untuk Orang Awam)

| Istilah Industri | Bahasa Sehari-hari yang Dipakai di Aplikasi | Artinya Secara Sederhana |
| :--- | :--- | :--- |
| **Omnichannel** | **Semua Kanal Penjualan** | Menggabungkan pesanan dari Shopee, TikTok Shop, Tokopedia, Lazada, Website, WhatsApp, Toko Fisik, dan Pameran ke satu layar. |
| **PO (Purchase Order)** | **Pesanan Pembelian ke Konveksi / Vendor** | Surat pesanan produksi atau pembelian barang ke konveksi/pemasok. |
| **QC (Quality Control)** | **Pemeriksaan Kualitas** | Proses mengecek baju yang datang satu per satu untuk memisahkan yang bagus (layak jual) dan yang cacat. |
| **Reject** | **Barang Cacat / Tidak Lolos Cek** | Barang yang jahitannya lepas, bernoda, kancing hilang, atau ukurannya salah sehingga tidak boleh dijual normal. |
| **SKU (Stock Keeping Unit)** | **Kode Varian Produk** | Kode unik untuk membedakan 1 model, 1 warna, dan 1 ukuran (contoh: `AZT-BLK-SM` = Aziza Tunik, Hitam, ukuran SM). |
| **Batch Produksi** | **Kode Gelombang Produksi** | Nomor rombongan jahitan/pengiriman agar kalau ada cacat massal, gampang dilacak dari konveksi mana dan tanggal berapa. |
| **Zona – Rak – Bin** | **Alamat Penyimpanan (Zona – Rak – Kotak)** | Alamat tepat posisi baju di gudang (misalnya Zona A, Rak 01, Kotak 02) supaya staf tidak muter-muter mencari barang. |
| **Picking** | **Pengambilan Barang di Rak** | Staf gudang mengambil barang pesanan dari rak sambil scan barcode di HP/scanner. |
| **Packing** | **Cek Ulang & Pengemasan Paket** | Staf kedua memindai ulang barang sebelum dibungkus plastik/kardus agar tidak salah kirim warna atau ukuran. |
| **HPP** | **Harga Pokok Produksi (Modal per Potong)** | Total biaya modal membuat/membeli 1 potong baju. |
| **Fast / Slow / Dead Stock** | **Cepat Laku / Lambat Terjual / Stok Mati** | Pengelompokan baju berdasarkan kecepatan lakunya agar pemilik tahu stok mana yang menahan uang modal. |
| **SLA Batas Kirim** | **Batas Waktu Pengiriman** | Tenggat jam/hari dari marketplace sebelum pesanan otomatis dibatalkan atau kena penalti keterlambatan. |

---

## 2. Peta Lengkap 8 Menu Utama & Sub-Menunya

Agar tidak membingungkan antara melihat laporan grafik dan bekerja menginput data harian, sistem dibagi menjadi **1 Menu Khusus Grafik** dan **7 Menu Kerja Operasional**:

| No | Menu Utama (Sidebar Kiri) | Dipakai Oleh | Sub-Menu di Dalamnya (Tab Kerja) | Letak Input Data |
| :-: | :--- | :--- | :--- | :--- |
| **0** | **Ringkasan & Grafik Utama** *(Dashboard)* | Pemilik (Mas Eko) & Manajer | 1. Ringkasan Eksekutif & Grafik<br>2. Peringatan Operasional Penting | Khusus pantauan angka & grafik (tanpa mengganggu layar input staf). |
| **1** | **Pesanan Penjualan** *(Semua Kanal / Omnichannel)* | Admin Penjualan | 1. **Sinkronisasi, Input & Proses Massal** (tarik pesanan otomatis, centang banyak & proses serentak, cetak resi massal, input pesanan WhatsApp/Toko)<br>2. **Pantau Pengiriman & Batas Waktu** (lacak kurir & hitung mundur batas kirim)<br>3. **Pembatalan & Pengembalian Dana (Refund)** | Form input pesanan manual & tombol aksi massal langsung di **bagian paling atas**. |
| **2** | **A. Barang Masuk & Cek Kualitas** *(Inbound Management)* | Admin Pembelian & Tim Cek Kualitas | 1. **Buat Pesanan Pembelian (PO)**<br>2. **Terima Barang & Cek Kualitas (QC)** (cocokkan PO vs datang, catat kurang kirim, catat barang cacat + foto)<br>3. **Cetak Label Barcode & Lacak Batch**<br>4. **Evaluasi Kualitas Vendor** (vendor cacat & kurang kirim tertinggi) | Formulir Buat PO dan Formulir Terima & Cek Kualitas langsung di **bagian atas** tiap sub-menu. |
| **3** | **B. Banyak Gudang & Pameran** *(Multi-Warehouse)* | Kepala Gudang, Staf Toko & PIC Pameran | 1. **Kirim Antar-Gudang & Konfirmasi Terima** (form buat surat jalan wajib via Transit + konfirmasi penerimaan)<br>2. **Stok Pameran / Bazar (Event 7 Hari)** (form hitung kirim, terjual, rusak, kembali & audit selisih + riwayat PIC)<br>3. **Daftar 7 Lokasi Penyimpanan** | Formulir Surat Jalan Transfer & Rekonsiliasi Event langsung di **bagian atas**. |
| **4** | **C. Lokasi Rak & Kotak** *(Warehouse Location)* | Staf Gudang (Putaway) | 1. **Simpan & Atur Lokasi Produk (Input Rak)** (masukkan SKU ke Zona–Rak–Kotak)<br>2. **Peta Visual Rak Gudang** (klik kotak untuk lihat isi & pindah rak) | Formulir Simpan/Pindah Lokasi Rak langsung di **bagian atas**. |
| **5** | **D. Ambil, Kemas & Kirim** *(Picking, Packing & Shipping)* | Picker, Packer & Admin Kirim | 1. **Ambil Barang via HP / Scanner (Picking)**<br>2. **Cek Ulang & Kemas Paket (Packing)** (tolak otomatis jika salah warna/ukuran/jumlah + cetak resi)<br>3. **Serah Terima Ekspedisi**<br>4. **Produktivitas Staf Gudang** | Layar scan & verifikasi langsung di **bagian atas** sesuai urutan langkah kerja 1–9. |
| **6** | **E. Retur & Penukaran Produk** *(Return & Exchange)* | Customer Service & Tim Cek Retur | 1. **Ajukan Penukaran / Retur Baru** (upload bukti & video unboxing, validasi batas 2 hari, hitung otomatis tarif Rp25rb/30rb/35rb + selisih harga)<br>2. **Cek Barang Kembali, Kirim Ulang & Catat Pembukuan**<br>3. **Aturan Penukaran per Kanal Penjualan** | Formulir Pengajuan Penukaran + kalkulator biaya otomatis langsung di **bagian atas**. |
| **7** | **F. Analisis Stok & Modal** *(Inventory Intelligence)* | Pemilik (Mas Eko) & Tim Produksi | 1. **Modal Tertahan & Umur Stok (Stock Aging)**<br>2. **Kecepatan Jual (Cepat / Lambat / Stok Mati)**<br>3. **Rencana Aksi (Cuci Gudang / Bundling / Pesan Ulang)** | Tabel modal tertahan + form catat rencana aksi (cuci gudang/bundling/reorder) langsung jelas. |

---

## 3. Skenario Operasional Langkah demi Langkah (8 Skenario Nyata)

### Skenario 1 — Pesanan Penjualan Semua Kanal (Omnichannel)
**Tujuan:** Admin mengelola pesanan dari Shopee, TikTok Shop, Website, WhatsApp, dan Toko dalam satu layar tanpa membuka banyak aplikasi.
1. Admin membuka menu **Pesanan Penjualan → Sinkronisasi, Input & Proses Massal**.
2. Admin menekan tombol **"Tarik Pesanan Otomatis Sekarang"** (*Automatic Order Synchronization*) → pesanan baru dari Shopee, TikTok Shop, dan Website masuk otomatis ke daftar, dan stok otomatis dipesan (*reserved*).
3. Untuk pembeli lewat WhatsApp, admin langsung mengisi formulir **"Catat Pesanan Manual"** di bagian atas (pilih kanal, nama pembeli, produk/SKU, jumlah) lalu simpan.
4. Admin mencentang beberapa pesanan sekaligus lalu menekan **"Proses Pesanan Massal"** (*Bulk Processing*) dan **"Cetak Resi Massal"** → semua nomor resi terbit serentak dan status berubah ke *Siap Diambil Gudang*.
5. Di sub-menu **Pantau Pengiriman & Batas Waktu**, sistem memberi tanda merah/kuning pada pesanan yang mendekati batas waktu kirim (*SLA < 4 jam*) agar diprioritaskan duluan.
6. Jika pembeli membatalkan pesanan atau meminta uang kembali, admin membuka sub-menu **Pembatalan & Pengembalian Dana (Refund)**, mengisi alasan pembatalan → stok otomatis dikembalikan ke stok siap jual dan catatan pengembalian dana dikirim ke bagian Keuangan.

### Skenario 2 — A. Barang Masuk & Pemeriksaan Kualitas (Inbound Management)
**Tujuan:** Memastikan barang dari konveksi dicocokkan dengan pesanan, barang cacat dipisahkan dengan bukti foto, dan konveksi yang sering bermasalah terdeteksi.
1. Bagian Pembelian membuka **A. Barang Masuk & Cek Kualitas → Buat Pesanan Pembelian (PO)** dan membuat `PO-MV-2026-041` ke *Konveksi Berkah Textile* sebanyak **1.000 pcs** *Aziza Tunik Hitam SM* (`AZT-BLK-SM`).
2. Saat barang datang ke gudang, staf membuka sub-menu **Terima Barang & Cek Kualitas (QC)** dan mengisi angka fisik langsung di formulir atas:
   - Jumlah Pesanan (PO): **`1.000 pcs`**
   - Jumlah Barang Datang: **`990 pcs`** → sistem otomatis menghitung **Kekurangan Pengiriman = `10 pcs`**.
   - Jumlah Barang Cacat (Reject): **`25 pcs`** → sistem otomatis menghitung **Lolos QC / Stok Siap Dijual = `965 pcs`**.
3. Staf memilih jenis cacat (*Jahitan Lepas 11 pcs*, *Noda Kain 8 pcs*, *Kancing Hilang 6 pcs*), melampirkan nama/file bukti foto, dan menyimpan → **965 pcs** masuk ke *Gudang Pusat*, sedangkan **25 pcs** otomatis dipisahkan ke *Area Barang Cacat*.
4. Di sub-menu **Cetak Label Barcode & Lacak Batch**, staf langsung mencetak stiker barcode yang memuat kode varian (`AZT-BLK-SM`), gelombang produksi (`BTH-2612-AZT-01`), dan rekomendasi kotak rak (`A-01-02`).
5. Di sub-menu **Evaluasi Kualitas Vendor**, manajer melihat peringkat konveksi dari yang paling tinggi tingkat cacat dan kurang kirimnya (*CV Rapi Jahit Modest* & *Sentra Scarf Nusantara*) untuk bahan evaluasi atau klaim potongan tagihan.

### Skenario 3 — B. Banyak Gudang & Rekonsiliasi Pameran 7 Hari (Multi-Warehouse)
**Tujuan:** Tidak ada barang hilang saat pindah ke toko cabang atau dibawa ke pameran 7 hari.
1. Kepala gudang membuka **B. Banyak Gudang & Pameran → Kirim Antar-Gudang & Konfirmasi Terima**.
2. Di formulir bagian atas, kepala gudang membuat dokumen transfer (misalnya `Gudang Pusat → Toko Bandung` sebanyak 150 pcs). Saat dikirim, stok berkurang dari *Gudang Pusat* dan otomatis masuk ke status **Dalam Perjalanan (Transit)** — belum bertambah di *Toko Bandung*.
3. Saat paket tiba di *Toko Bandung*, staf toko menekan tombol **"Konfirmasi Terima"** dan menginput jumlah fisik yang datang. Jika kurang dari jumlah kirim, sistem otomatis menandai **Diterima Selisih**.
4. Khusus pameran, staf membuka sub-menu **Stok Pameran / Bazar (Event 7 Hari)** untuk *Bandung Modest Fashion Week*:
   - Stok dikirim ke pameran: **`2.000 pcs`**
   - Terjual selama 7 hari: **`1.350 pcs`**
   - Barang rusak di lokasi: **`10 pcs`** (masuk *Area Barang Cacat*)
   - Sistem otomatis menghitung **Seharusnya Kembali = `640 pcs`**
   - Staf gudang menghitung fisik barang pulang: **Aktual Kembali = `635 pcs`**
   - Sistem langsung memunculkan peringatan merah **Selisih Stok = `5 pcs`** beserta daftar produk yang kurang, catatan riwayat pergerakan barang dari hari pertama hingga penutupan, dan nama penanggung jawab (PIC) di tiap tahap.

### Skenario 4 — C. Lokasi Rak & Kotak Penyimpanan (Warehouse Location)
**Tujuan:** Setiap variasi warna & ukuran punya alamat pasti sehingga staf baru pun bisa langsung menemukan barang dalam hitungan detik.
1. Setelah 965 pcs *Aziza Tunik* lolos cek kualitas, staf membuka **C. Lokasi Rak & Kotak → Simpan & Atur Lokasi Produk**.
2. Melalui formulir di bagian atas, staf menempatkan produk ke alamat pasti:
   - `AZT-BLK-SM` (Aziza Tunik Hitam SM) → **Zona `A` · Rak `01` · Kotak `02` · `120 pcs`**
   - `AZT-BLK-LXL` (Aziza Tunik Hitam LXL) → **Zona `A` · Rak `01` · Kotak `03` · `90 pcs`**
   - `AZT-CRM-SM` (Aziza Tunik Cream SM) → **Zona `B` · Rak `03` · Kotak `01` · `75 pcs`**
3. Di sub-menu **Peta Visual Rak Gudang**, staf dapat melihat kepadatan setiap kotak rak secara visual dan memindahkan stok antar-kotak jika rak sudah penuh.

### Skenario 5 — D. Ambil Barang, Cek Ulang Kemas & Serah Ekspedisi (9 Langkah Penuh)
**Tujuan:** Nol kesalahan kirim warna/ukuran (zero wrong-size/wrong-color) dan kinerja staf gudang terukur objektif.
1. Pesanan masuk dari Omnichannel (misal `MV001` Shopee — 2 pcs *Aziza Tunik Hitam SM*) dan stok otomatis direservasi.
2. **Langkah Pengambilan (Picking):** Staf pengambil (*Picker*) membuka sub-menu **1. Ambil Barang via HP / Scanner**, melihat instruksi besar **`ZONA A · RAK 01 · KOTAK 02`**, lalu melakukan scan barcode produk. Jika scan salah kode, sistem langsung menolak.
3. **Langkah Cek Ulang & Kemas (Packing):** Paket berpindah ke sub-menu **2. Cek Ulang & Kemas Paket**. Staf pengemas (*Packer*) memindai ulang barcode dan memverifikasi jumlah barang. Jika warna, ukuran, atau jumlah salah → **sistem menolak konfirmasi dengan peringatan merah**. Jika benar → tombol **"Cetak Resi & Tandai Siap Kirim"** aktif.
4. **Langkah Serah Ekspedisi:** Di sub-menu **3. Serah Terima Ekspedisi**, staf memilih kurir (JNE/J&T/SPX), menekan **"Serahkan ke Ekspedisi"** → stok fisik resmi berkurang dan status pesanan di kanal jual otomatis berubah menjadi **Sedang Dikirim**.
5. Di sub-menu **4. Produktivitas Staf Gudang**, manajer langsung melihat jumlah pesanan yang diselesaikan masing-masing Picker & Packer, kecepatan rata-rata per paket, dan tingkat akurasi.

### Skenario 6 — E. Retur & Penukaran Produk Mistyvori (Digitalisasi Aturan Khusus)
**Tujuan:** Mengubah proses penukaran manual Mistyvori menjadi cepat, transparan, dan terhubung otomatis ke stok & pembukuan.
1. Customer Service membuka **E. Retur & Penukaran Produk → Ajukan Penukaran / Retur Baru** (formulir langsung di atas).
2. CS memilih nomor pesanan, tanggal barang diterima pembeli, dan tanggal pengajuan → sistem otomatis memvalidasi **batas maksimal 2 hari** (bisa diatur fleksibel per kanal di sub-menu 3). Jika lewat 2 hari, sistem memberi peringatan *Melewati Batas Waktu*.
3. CS mengunggah bukti foto & tautan/file **video unboxing**, memilih jenis penukaran:
   - **Tukar Ukuran** → otomatis terhitung biaya layanan **Rp25.000/pcs**
   - **Tukar Warna** → otomatis terhitung biaya layanan **Rp30.000/pcs**
   - **Tukar Model** → otomatis terhitung biaya layanan **Rp35.000/pcs**
4. CS memilih produk pengganti → sistem otomatis menghitung **Selisih Harga Produk** (`Harga Pengganti − Harga Awal`) + **Biaya Layanan** = **Total yang Harus Dibayar/Dikembalikan**, lalu langsung **mereservasi stok produk pengganti** agar tidak terjual ke orang lain.
5. Di sub-menu **Cek Barang Kembali, Kirim Ulang & Pembukuan**, tim gudang menerima barang lama di *Area Retur*, memeriksa kondisinya, memproses pengiriman ulang produk pengganti, dan mencatat jurnal biaya layanan & selisih harga ke modul Pembukuan (Accounting).

### Skenario 7 — F. Analisis Kesehatan Stok & Modal Tertahan (Inventory Intelligence)
**Tujuan:** Pemilik (Mas Eko) langsung melihat berapa ratus juta modal yang tertahan di baju yang kurang laku untuk mengambil keputusan cepat.
1. Pemilik membuka **F. Analisis Stok & Modal → Modal Tertahan & Umur Stok**.
2. Layar langsung menampilkan perhitungan persis modal kerja tertahan:
   - **Aziza Tunik:** `500 pcs` × Modal `Rp150.000` = **`Rp75.000.000`** (Umur stok `30 hari` — Sehat / Cepat Laku)
   - **Ruma Tunik:** `800 pcs` × Modal `Rp110.000` = **`Rp88.000.000`** (Umur stok `90 hari` — Lambat Terjual / Perlu Bundling)
   - **Lana Dress:** `600 pcs` × Modal `Rp140.000` = **`Rp84.000.000`** (Umur stok `180 hari` — Stok Mati / Perlu Cuci Gudang)
   - **Total Modal Tertahan:** **`1.900 pcs` senilai `Rp247.000.000`**
3. Di sub-menu **Kecepatan Jual**, pemilik melihat seluruh 8 indikator lengkap dalam bahasa mudah: *Cepat Laku (Fast Moving)*, *Lambat Terjual (Slow Moving)*, *Stok Mati (Dead Stock)*, *Umur Persediaan (Stock Aging)*, *Persentase Terjual (Sell-Through Rate)*, *Ketahanan Stok (Days of Inventory)*, *Batas Pesan Ulang (Reorder Point)*, dan *Nilai Modal Stok (Inventory Value)*.
4. Di sub-menu **Rencana Aksi Stok**, pemilik langsung membuat keputusan aksi (*Cuci Gudang / Diskon*, *Paket Bundling*, *Pindah ke Toko/Event*, atau *Pesan Ulang Produksi*) yang tersimpan sebagai tindak lanjut tim.

### Skenario 8 — Ringkasan & Grafik Utama (Khusus Pantauan Pemilik)
**Tujuan:** Pemilik dan manajer memiliki satu halaman bersih khusus grafik & angka total lintas seluruh modul (pesanan, kualitas vendor, selisih pameran, produktivitas gudang, dan modal tertahan) tanpa bercampur dengan form input harian staf.
