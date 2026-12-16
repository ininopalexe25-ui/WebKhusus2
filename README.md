# A Little Note — for Nanda

Website surat digital personal yang dibuat khusus untuk **Nanda** — menyampaikan permintaan maaf, ucapan terima kasih, apresiasi kepribadian dan kemampuan, galeri foto kenangan, surat *Open When*, jeda napas singkat, surat balasan, penutup kaligrafi interaktif, serta musik latar instrumental *Felt Piano & Warm Strings*.

Dibangun dengan HTML, CSS, dan JavaScript murni tanpa *build step* frontend, dilengkapi **Vercel Serverless API** dan integrasi **Neon Serverless Postgres** agar *Surat Balasan* dan interaksi Nanda tersimpan otomatis saat dipublikasikan.

## Struktur Folder

- `index.html` — Struktur halaman, layar pembuka amplop, 8 bagian surat untuk Nanda, penutup kaligrafi, dan pemutar musik latar
- `assets/css/style.css` — Gaya editorial berlapis, 4 mode tampilan (*Atelier*, *Malam*, *Senja*, *Botanical*), animasi masuk, dan tata letak responsif
- `assets/js/config.js` — Konfigurasi musik, kartu ucapan terima kasih, kepribadian, *talents & skills*, *superpower*, kutipan, 6 surat *Open When*, 5 ungkapan penutup, serta pengaturan WhatsApp & backend
- `assets/js/music.js` — Mesin musik latar 3 lagu instrumental (Web Audio API, plus opsi file MP3 kustom)
- `assets/js/icons.js` — Koleksi ikon garis minimalis (*inline SVG*)
- `assets/js/main.js` — Interaksi pembuka amplop, latar hidup `<canvas>`, kartu terima kasih, *Open When*, *Jeda Sejenak*, *Surat Balasan*, dan panggung kaligrafi akhir
- `assets/images/nanda/` — 13 foto Nanda yang sudah dioptimasi untuk web dan dibersihkan seluruh metadata EXIF/lokasinya
- `api/` — Endpoint **Vercel Serverless Functions** (`/api/replies`, `/api/activity`, `/api/health`) dengan driver resmi `@neondatabase/serverless`
- `db/` — Skema database **Neon Postgres** (`db/schema.sql`) dan skrip inisialisasi (`db/init.js`)
- `vercel.json` — Konfigurasi *clean URLs* dan *security/cache headers* untuk Vercel
- `favicon.svg` — Ikon tab browser bermonogram **N**

## Menjalankan Secara Lokal

1. **Mode statis cepat (tanpa database):**
   ```bash
   python3 -m http.server 8080
   ```
   Buka `http://localhost:8080`. (*Surat Balasan* tetap tersimpan di `localStorage` dan bisa dikirim via WhatsApp/salin teks.)
2. **Mode penuh dengan Neon + Vercel Functions lokal:**
   Salin `.env.example` menjadi `.env.local`, isi `DATABASE_URL` dari Neon, lalu jalankan:
   ```bash
   npm install
   npm run db:init
   npm run dev
   ```

## Panduan Hosting (Neon Postgres + GitHub + Vercel)

1. **Neon Postgres (Database):**
   - Buat proyek baru di [console.neon.tech](https://console.neon.tech) (pilih region terdekat seperti **Singapore / ap-southeast-1**).
   - Salin **Connection String** (*Pooled connection*, format `postgresql://...sslmode=require`).
   - *(Opsional)* Jalankan isi `db/schema.sql` di **Neon SQL Editor** — atau biarkan saja, karena endpoint API otomatis membuat tabel `replies` dan `interactions` saat pertama kali diakses.
2. **GitHub (Repositori):**
   - Buat repositori baru di GitHub (disarankan **Private** karena berisi foto personal).
   - Hubungkan repo lokal ini lalu *push*:
     ```bash
     git remote add origin https://github.com/USERNAME/NAMA-REPO.git
     git push -u origin main
     ```
   - File sensitif (`Foto/` mentah, `Perintah 1.docx`, `.env*`, `node_modules/`) sudah otomatis dikecualikan melalui `.gitignore`.
3. **Vercel (Hosting + API):**
   - Buka [vercel.com/new](https://vercel.com/new), klik **Import** pada repositori GitHub tersebut (Framework Preset: **Other**, tanpa *Build Command*).
   - Di menu **Environment Variables**, tambahkan:
     - `DATABASE_URL` = *Connection String* dari Neon.
     - `ADMIN_SECRET` = kata rahasia acak pilihanmu *(opsional, untuk membaca balasan lewat `GET /api/replies?secret=...`)*.
   - Klik **Deploy**. Setelah live, uji koneksi lewat `https://DOMAIN-KAMU.vercel.app/api/health` (harus tampil `{"ok":true,"database":"connected"}`).
   - Semua balasan Nanda bisa dibaca langsung dari **Neon Console → Tables → `replies`**, dan jejak interaksi di tabel `interactions`.
