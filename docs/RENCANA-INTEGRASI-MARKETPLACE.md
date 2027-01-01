# Rencana & Riset Integrasi Marketplace Mistyvori Retail
**Cakupan Kanal:** Shopee · TikTok Shop & Tokopedia · Lazada · Website Mistyvori · Instagram · WhatsApp · Toko & Event

Dokumen ini disusun sebagai panduan teknis dan bisnis sebelum menghubungkan sistem **Mistyvori Retail** ke seluruh kanal penjualan secara nyata (*real-time*), lengkap dengan hasil riset API terbaru di Indonesia, mekanisme token & keamanan, perbandingan opsi integrasi, serta daftar hal yang wajib dipersiapkan.

---

## 1. Gambaran Besar Arsitektur Integrasi

Agar data dari Shopee, TikTok Shop, Tokopedia, Website, Instagram, dan Kasir Toko bisa **terdeteksi rinci per kanal** sekaligus **berbagi satu sumber stok**, sistem membutuhkan **1 Server Backend + Database Terpusat** di antara layar website Mistyvori Retail dan API masing-masing marketplace:

```mermaid
flowchart LR
  subgraph KANAL["Kanal Penjualan Mistyvori"]
    SHP["Shopee Seller<br/>(Open Platform v2)"]
    TKT["TikTok Shop & Tokopedia<br/>(1 API Terpadu TTSPC)"]
    WEB["Website Mistyvori<br/>(Webhook + UTM Instagram/Ads)"]
    IGWA["Instagram DM & WhatsApp<br/>(Input Admin / Payment Link)"]
    POS["Kasir (POS)<br/>(Toko Bandung & Event)"]
  end

  subgraph CORE["Server Backend Mistyvori Retail"]
    WH["Penerima Webhook &<br/>Penarik Data Otomatis"]
    TOK["Manajer Token OAuth<br/>(Auto-Refresh Token)"]
    SKU["Mesin Pemetaan SKU<br/>& Stok Bersama"]
    DB[("Database Terpusat<br/>(PostgreSQL)")]
  end

  UI["Aplikasi Mistyvori Retail<br/>(Dashboard, Pesanan, Inbound,<br/>Gudang, Kemas & Kirim, Retur)"]

  SHP <-->|API + Webhook| WH
  TKT <-->|API + Webhook| WH
  WEB <-->|Webhook / REST| WH
  IGWA -->|Input / Link Bayar| DB
  POS -->|Real-time| DB

  WH --> SKU
  TOK -.->|Jaga Koneksi Tetap Aktif| WH
  SKU <--> DB
  DB <--> UI
```

---

## 2. Data Apa Saja yang Bisa Diambil & Dikirim?

Setiap marketplace resmi menyediakan **komunikasi 2 arah** (tarik data masuk ke Mistyvori, dan dorong perubahan stok/resi balik ke marketplace):

| Kategori Data | Bisa Ditarik ke Mistyvori? | Bisa Didorong Balik ke Marketplace? | Manfaat di Sistem Mistyvori |
| :--- | :---: | :---: | :--- |
| **Daftar Produk & Varian (SKU, Warna, Ukuran, Harga)** | Ya | Ya (update harga & stok) | Menyamakan master katalog & mapping SKU antar-kanal. |
| **Pesanan Masuk (Order SN, Tanggal, Status, Item, Qty)** | Ya (Real-time via Webhook) | Ya (konfirmasi proses / atur pengiriman) | Langsung masuk menu **Pesanan** dengan label asal kanal (`Shopee`, `TikTok`, `Tokopedia`). |
| **Batas Waktu Kirim (SLA / Ship-by Date)** | Ya | — | Memunculkan peringatan merah jika sisa waktu kirim ≤ 4 jam. |
| **Kurir, Nomor Resi & Label Pengiriman (AWB PDF)** | Ya | Ya (request pickup / drop-off) | Bisa **Proses Massal & Cetak Resi Massal** langsung dari Mistyvori. |
| **Pembatalan, Refund & Retur Marketplace** | Ya | Ya (terima/tolak sesuai aturan platform) | Stok otomatis kembali jika batal; masuk menu **Retur & Tukar**. |
| **Stok Produk per Varian (SKU)** | Ya (tarik awal) | **Ya (Wajib dari Mistyvori ke semua kanal)** | Mencegah *overselling* (1 baju tidak bisa terjual ganda di Shopee & TikTok). |
| **Rincian Keuangan / Escrow (Harga, Diskon, Biaya Admin, Pencairan)** | Ya (Escrow / Settlement API) | — | Siap disambungkan ke modul **Keuangan & Akuntansi** (margin bersih per kanal). |

> **Catatan Penting Privasi Data Pembeli:**
> Marketplace (Shopee & TikTok/Tokopedia) menerapkan enkripsi/penyensoran (*data masking*) pada nama lengkap, nomor HP, dan alamat pembeli. Akses data tidak tersensor hanya diberikan untuk aplikasi yang lolos verifikasi kategori **In-House Seller / ERP / WMS** dan hanya selama pesanan masih dalam tahap pengiriman.

---

## 3. Kondisi & Cara Koneksi Tiap Kanal (Hasil Riset Terbaru)

### A. Shopee (`Shopee Open Platform v2`)
- **Cara Koneksi:** Menggunakan **Official REST API v2** + **Webhook (Push Mechanism)**.
- **Perlu Token?** **YA (OAuth 2.0 + Signature):**
  - Mendaftar akun developer di *Shopee Open Platform* sebagai **In-House App** (khusus toko sendiri, proses verifikasi jauh lebih mudah dibanding aplikasi publik).
  - Mendapat `partner_id` dan `partner_key`.
  - Pemilik toko klik tautan otorisasi (login Shopee Seller) → sistem mendapat `shop_id`, **`access_token`** (berlaku ±4 jam), dan **`refresh_token`** (berlaku **30 hari**, hanya bisa dipakai 1× setiap kali diperpanjang).
  - Setiap permintaan API wajib menyertakan tanda tangan keamanan **HMAC-SHA256** dengan waktu server yang akurat (toleransi maksimal 5 menit).
- **Wajib Ada di Backend:** *Cron job* otomatis yang memperbarui `access_token` setiap 3 jam sebelum kedaluwarsa agar koneksi tidak pernah putus.

### B. TikTok Shop & Tokopedia (`TikTok Shop Partner Center — TTSPC`)
- **Temuan Penting Riset:** Setelah penggabungan **Tokopedia & TikTok Shop Indonesia** menjadi satu portal (*Tokopedia & Shop Seller Center*), **API Tokopedia lama sudah digabungkan ke TikTok Shop Open API**.
  - **Keuntungan besar bagi Mistyvori:** Cukup **1 kali integrasi API** di *TikTok Shop Partner Center* (Custom App / In-House), sistem sudah otomatis terhubung ke **TikTok Shop sekaligus Tokopedia**!
  - Setiap pesanan yang masuk tetap membawa penanda asal platform, sehingga sistem Mistyvori bisa membedakan mana omzet dari **TikTok Shop** dan mana dari **Tokopedia**.
- **Perlu Token?** **YA (OAuth 2.0):**
  - Mendapat `app_key` dan `app_secret`.
  - Otorisasi toko menghasilkan `auth_code` → ditukar menjadi `access_token` (berlaku ±24 jam) dan `refresh_token` (berlaku lebih panjang, diperpanjang otomatis oleh server).

### C. Website Mistyvori (`mistyvori.com`)
- **Cara Koneksi:** Menggunakan **Webhook + REST API** dari platform website yang dipakai (misal Shopify, WooCommerce, atau backend custom).
- **Perlu Token?** **YA** (API Key / Webhook Secret dari admin website — jauh lebih sederhana karena milik sendiri).

### D. Instagram & WhatsApp (Penting Dipahami!)
- **Realita Teknis:** Berbeda dengan Shopee/Tokopedia, **Instagram di Indonesia tidak memiliki fitur keranjang checkout/resi otomatis**. Pesanan dari Instagram biasanya masuk lewat 2 jalur:
  1. **Link di Bio / Story → Website Mistyvori:** Pasang parameter **UTM** (contoh: `mistyvori.com/produk?utm_source=instagram&utm_campaign=raya`). Saat pembeli checkout di website, sistem Mistyvori otomatis mendeteksi pesanan tersebut berasal dari **Instagram** (bahkan tahu dari postingan/iklan mana).
  2. **Chat Instagram DM & WhatsApp:** Admin mencatat pesanan melalui menu **Pesanan → `+ Input`** (pilih kanal `Instagram` atau `WhatsApp`), atau membuat **Tautan Pembayaran (*Payment Link*)** yang otomatis tercatat sebagai pesanan `Instagram`/`WhatsApp` saat dibayar.
- *(Opsional Lanjutan)* Jika ingin memantau chat DM/WA langsung dari satu layar, bisa disambungkan ke **Meta Graph API / WhatsApp Business Platform** (memerlukan verifikasi Meta Business Manager + biaya percakapan resmi Meta).

### E. Toko Offline & Event (`Kasir POS`)
- **Cara Koneksi:** Sudah langsung menyatu di dalam sistem Mistyvori Retail (menu **Kasir POS**). Begitu kasir klik *Bayar*, database langsung memotong stok dan mendorong angka stok baru ke Shopee, TikTok, Tokopedia, dan Website dalam hitungan detik.

---

## 4. Pendapat & Perbandingan Opsi Terbaik: Direct API vs Hybrid Aggregator

Ada **2 jalur utama** untuk merealisasikan integrasi ini. Berikut perbandingan jujurnya:

| Aspek | Opsi 1: Direct API Langsung (Bangun Sendiri) | Opsi 2: Hybrid via Aggregator API (Misal Jubelio / Ginee / Desty → Sistem Mistyvori) |
| :--- | :--- | :--- |
| **Cara Kerja** | Server Mistyvori langsung terhubung ke API Shopee & TikTok/Tokopedia. | Aggregator menangani koneksi rumit ke semua marketplace, lalu server Mistyvori menarik/sinkron data bersih via 1 API Aggregator. |
| **Biaya Bulanan** | **Rp0** biaya langganan pihak ketiga (hanya biaya sewa server ±Rp300rb–Rp800rb/bulan). | Ada biaya langganan bulanan / per order ke penyedia aggregator. |
| **Waktu Pengerjaan** | 4–8 minggu (termasuk proses review & approval akun developer marketplace). | 1–2 minggu untuk mulai menarik data order & stok. |
| **Beban Perawatan** | **Tinggi** — jika Shopee/TikTok mengubah aturan API atau token, tim developer harus segera update kode. | **Rendah** — perubahan API marketplace ditangani oleh tim aggregator. |
| **Fleksibilitas Fitur Khusus** | **100% bebas** (cocok untuk alur khusus Mistyvori: Inbound QC Minor/Mayor, Event 7 Hari, Retur Rp25k/30k/35k). | Tetap 100% bebas di sistem Mistyvori, karena aggregator hanya dipakai sebagai "jembatan" ke marketplace. |

### Rekomendasi Saya untuk Mistyvori:
1. **Jika Mistyvori memiliki developer yang akan merawat sistem jangka panjang** dan jumlah kanal utama hanya **Shopee + TikTok Shop/Tokopedia + Website** (hanya **2 API marketplace** karena TikTok & Tokopedia sudah menyatu!):
   → **Opsi 1 (Direct API In-House)** sangat layak dan **paling hemat biaya bulanan**, karena sebenarnya Anda hanya perlu merawat 2 integrasi marketplace utama (Shopee v2 + TikTok/Tokopedia TTSPC).
2. **Jika ingin cepat jalan dalam hitungan hari tanpa repot urus approval developer Shopee/TikTok terlebih dahulu:**
   → Mulai dari **Opsi 2 (Hybrid)** atau **impor/ekspor sementara** sambil paralel mengurus approval *In-House App* Shopee & TikTok Shop.

---

## 5. Aturan Emas Agar Stok Tidak Pernah Kacau (*Single Source of Truth*)

Kesalahan paling sering saat integrasi marketplace adalah **kode SKU di Shopee, TikTok, dan Gudang berbeda-beda**. Sebelum menyambungkan API, terapkan 3 aturan wajib ini:

1. **Master SKU Harus Sama Persis di Semua Kanal:**
   Pastikan kode varian (Seller SKU) di Shopee, TikTok Shop, Tokopedia, Website, dan menu **Produk & Stok** Mistyvori sama persis (contoh: `AZT-BLK-SM`). Jika belum sama, buat tabel **Pemetaan SKU (*SKU Mapping*)** di backend.
2. **Mistyvori Retail = Pusat Kebenaran Stok (*Master Stock*):**
   - Perubahan stok masuk (**Inbound QC Finish Good**), keluar (**Pesanan / Kasir POS**), dan penyesuaian (**Opname**) hanya terjadi di database Mistyvori.
   - Jangan mengubah angka stok secara manual langsung di Seller Center Shopee/TikTok setelah integrasi aktif, karena akan ditimpa ulang oleh sistem pusat.
3. **Wajib Pakai Stok Aman (*Safety Stock*) & Webhook + Backup Polling:**
   - Gunakan **Webhook** untuk update instan (< 5 detik) saat ada pesanan masuk.
   - Tetap jalankan **Penarikan Cadangan (*Backup Polling*) setiap 10–15 menit** untuk berjaga-jaga jika ada notifikasi webhook yang gagal terkirim saat jaringan sibuk (misal tanggal kembar 11.11 / 12.12 / Lebaran).

---

## 6. Rencana Bertahap (Roadmap Implementasi)

| Fase | Fokus Pekerjaan | Estimasi | Hasil yang Dicapai |
| :--- | :--- | :---: | :--- |
| **Fase 1: Pondasi Backend & Database** | Bangun server API (Node.js / Laravel / Go) + Database PostgreSQL + Login user per peran (`Owner`, `Penjualan`, `Gudang`, `Event`). | 2–3 minggu | Data tidak lagi di `localStorage`; semua cabang & HP gudang melihat data yang sama real-time. |
| **Fase 2: Standarisasi SKU & Daftar Akun Developer** | Rapikan Seller SKU di Shopee & TikTok/Tokopedia + daftarkan *In-House App* di Shopee Open Platform & TikTok Shop Partner Center. | 1–2 minggu (paralel) | Mendapat `partner_id`/`partner_key` Shopee & `app_key`/`app_secret` TikTok/Tokopedia. |
| **Fase 3: Integrasi Shopee + TikTok/Tokopedia** | Buat modul OAuth + Auto-Refresh Token + Webhook Order + Cetak Resi + Sinkron Stok 2 arah. | 2–3 minggu | Pesanan Shopee, TikTok, Tokopedia otomatis masuk menu **Pesanan**; stok otomatis sinkron. |
| **Fase 4: Website, Attribution Instagram/WA & Keuangan** | Sambungkan Webhook Website (dengan tracking UTM `Instagram`) + sambungkan data Escrow/Pencairan ke modul **Keuangan**. | 1–2 minggu | Seluruh 9 kanal termonitor rinci di Dashboard & laporan margin bersih per kanal akurat. |

---

## 7. Daftar Persiapan yang Perlu Disiapkan Mistyvori Sekarang

Sebelum masuk ke tahap coding backend, ini hal-hal praktis yang bisa mulai Anda siapkan dari sekarang:

1. **Dokumen Legalitas Usaha:** NIB, NPWP perusahaan/pemilik, KTP penanggung jawab, dan email resmi domain perusahaan (misal `tech@mistyvori.com`) — wajib untuk verifikasi *Shopee Open Platform* dan *TikTok Shop Partner Center*.
2. **Domain & Server HTTPS (SSL):** Marketplace mewajibkan alamat *Callback URL* dan *Webhook URL* yang menggunakan **HTTPS aktif** (misal `https://api.mistyvori.com/webhooks/shopee`).
3. **Audit & Penyeragaman Kode SKU:** Ekspor daftar produk dari Shopee Seller Center dan Tokopedia & Shop Seller Center, lalu pastikan setiap warna & ukuran punya kode **Seller SKU** yang seragam dengan Mistyvori Retail.
4. **Akses Admin Utama Toko:** Akun pemilik utama (*Main Account*) Shopee & TikTok/Tokopedia untuk mengklik tombol **Otorisasi Aplikasi** saat menghubungkan token pertama kali.
5. **Keputusan Jalur Integrasi:** Menentukan apakah langsung **Direct API (Shopee + TikTok/Tokopedia)** atau menggunakan **Aggregator** sebagai jembatan awal.
