# Next.js CMS Boilerplate

**Bahasa Indonesia** | [English](#english)

> Dokumen ini dwibahasa: Bahasa Indonesia dulu, lalu English di bawah.
> This document is bilingual: Bahasa Indonesia first, then English below.

---

## Bahasa Indonesia

Starter website yang dibangun dengan Next.js App Router, dilengkapi panel
admin siap pakai, manajemen konten, autentikasi, dan infrastruktur SEO.
Cocok sebagai fondasi untuk website perusahaan, personal brand, dan proyek
berbasis konten — termasuk website sekolah.

## Fitur

- Website publik yang responsif dan panel admin yang terlindungi
- Manajemen pengguna berbasis peran (`SUPER_ADMIN`, `ADMIN`, `EDITOR`)
- Manajemen posting blog, halaman, halaman bersarang, dan FAQ
- Pengaturan navigasi dan urutan FAQ dengan drag-and-drop
- Editor teks kaya berbasis Tiptap
- Pengaturan bagian beranda, branding, kontak, dan media sosial
- Galeri foto hero (0.6.0): unggah banyak foto di Pengaturan > Beranda >
  Hero, server mengubahnya menjadi WebP (maks 1600px), slideshow
  crossfade dengan jeda 2–30 detik, palet garis tepi foto (warna,
  tebal 0–24px, radius) diatur admin; daftar kosong memakai gambar
  hero tunggal lama
- Pengiriman formulir kontak dan pembatasan laju (rate limiting)
- Metadata dinamis, Open Graph, JSON-LD, sitemap, dan robots.txt
- Lapisan data PostgreSQL yang didukung Prisma
- Pengaturan warna brand dan logo yang dinamis

## Teknologi

- Next.js 16 dan React 19
- TypeScript
- Tailwind CSS 4
- Prisma ORM dan PostgreSQL (rencana: MariaDB — lihat
  [Rencana Migrasi Database ke MariaDB](#rencana-migrasi-database-ke-mariadb))
- Auth.js / NextAuth.js
- React Hook Form dan Zod
- Tiptap
- dnd-kit

## Persyaratan

- Node.js 20.9 atau lebih baru
- npm
- Database PostgreSQL (saat ini; MariaDB direncanakan — lihat rencana migrasi
  di bawah)

## Instalasi

Pasang dependensi:

```bash
npm install
```

Buat file `.env` di root proyek:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
AUTH_SECRET="a-strong-random-value"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

Anda dapat membuat nilai acak untuk `AUTH_SECRET` dengan:

```bash
openssl rand -base64 32
```

Terapkan skema database dan buat data awal:

```bash
npm run db:push
npm run db:seed
```

Jalankan server pengembangan:

```bash
npm run dev
```

Website akan tersedia di
[http://localhost:3000](http://localhost:3000), dan login admin di
[http://localhost:3000/login](http://localhost:3000/login).

## Akun Admin Default

Perintah seed membuat akun berikut untuk pengembangan:

```text
Email:    admin@example.com
Password: admin123
```

Ubah kredensial ini sebelum deploy ke produksi. Sebaiknya ganti nilai
default di `prisma/seed.ts` dengan nilai yang aman dan spesifik untuk proyek.

## Skrip yang Tersedia

| Perintah | Deskripsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Membuat Prisma Client dan build produksi (tanpa pemeriksaan TypeScript sejak 0.7.4 supaya ringan di VPS) |
| `npm run start` | Menjalankan server produksi |
| `npm run lint` | Menjalankan pemeriksaan ESLint |
| `bun run typecheck` | Pemeriksaan TypeScript — **wajib lolos sebelum push** (build VPS tidak memeriksanya lagi sejak 0.7.4) |
| `npm run db:generate` | Membuat Prisma Client |
| `npm run db:push` | Menerapkan skema ke database |
| `npm run db:migrate` | Membuat dan menerapkan migrasi pengembangan |
| `npm run db:seed` | Membuat data awal |
| `npm run db:studio` | Membuka Prisma Studio |

## Rute Utama

| Rute | Deskripsi |
| --- | --- |
| `/` | Beranda publik |
| `/blog` | Daftar posting blog |
| `/iletisim` | Halaman kontak |
| `/login` | Login admin |
| `/admin/dashboard` | Dasbor admin |
| `/admin/posts` | Manajemen posting blog |
| `/admin/pages` | Manajemen halaman |
| `/admin/faqs` | Manajemen FAQ |
| `/admin/contact` | Pengiriman kontak |
| `/admin/settings` | Pengaturan website dan beranda |

## Struktur Proyek

```text
src/
├── app/
│   ├── (auth)/       # Layar autentikasi
│   ├── (public)/     # Halaman publik
│   ├── admin/        # Panel admin
│   └── api/          # Route handler
├── components/
│   ├── admin/        # Antarmuka admin
│   ├── public/       # Komponen website publik
│   ├── seo/          # Komponen data terstruktur
│   └── ui/           # Komponen UI yang dapat dipakai ulang
├── lib/              # Auth, Prisma, validasi, dan utilitas
└── types/            # Tipe TypeScript
prisma/
├── schema.prisma     # Skema database
└── seed.ts           # Data awal
```

## Menyesuaikan Boilerplate

1. Perbarui teks website dan akun admin di `prisma/seed.ts`.
2. Ganti metadata default di `src/app/layout.tsx`.
3. Atur logo, warna, detail kontak, tautan sosial, dan bagian beranda dari
   panel admin.
4. Atur `NEXT_PUBLIC_SITE_URL` ke domain produksi.
5. Batasi aturan gambar jarak jauh di `next.config.ts` ke sumber yang
   digunakan proyek bila perlu.


## SSO GezyLogin (guru penuh, pengawas hanya lihat)

Sejak versi 0.2.0 panel admin bisa dimasuki lewat SSO GezyLogin
(https://sso.pakgun.web.id) selain login email lama, yang tetap
berjalan berdampingan. Peran **guru, admin, dan superadmin**
masuk penuh; **pengawas/kepala sekolah murni** masuk hanya lihat
(peran lokal `VIEWER`, 0.7.6 — melihat panel, semua mutasi ditolak
di server, tombol tulis disembunyikan); murid dan orang tua murni
ditolak (di GezyLogin lewat `allowed_roles` klien, dan sekali lagi
di aplikasi ini).

- Tombol **Masuk dengan GezyLogin** di `/login` memulai alur lewat
  rute seragam `GET /auth/sso/start` (provider OAuth Auth.js,
  Authorization Code + PKCE S256 + state).
- Redirect URI terdaftar di GezyLogin adalah
  `https://site.smpn1punggur.web.id/auth/callback`. Rute
  `/auth/callback` meneruskan `code`/`state` ke handler Auth.js
  (`/api/auth/callback/gezylogin`).
- Pemetaan peran: `guru` → `EDITOR`, `admin` → `ADMIN`,
  `superadmin` → `SUPER_ADMIN`, `pengawas`/`kepala_sekolah` murni →
  `VIEWER` (hanya lihat; guru merangkap pengawas/kepsek tetap
  `EDITOR`). Peran lokal mengikuti pusat pada setiap login
  (termasuk turun `EDITOR` → `VIEWER`), kecuali `SUPER_ADMIN` lokal
  tidak pernah diturunkan dan `ADMIN` lokal tidak diturunkan jadi
  `VIEWER` oleh login SSO. Nilai enum `VIEWER` ditambah migrasi
  aditif `prisma/migrations/20261223133000_viewer_hanya_lihat`
  (deploy `prisma db push` menerapkannya). Agar pengawas bisa
  masuk, `allowed_roles` klien `gezyweb` di GezyLogin juga harus
  mencentang pengawas/kepala sekolah.
- Akun lokal dibuat otomatis (JIT) pada login SSO pertama, atau
  ditautkan ke akun lama yang emailnya cocok dengan email pusat.
  Userinfo GezyLogin saat ini tidak memuat email, jadi akun JIT
  memakai email penanda lokal unik dari username
  (`<username>@sso.gezyweb.invalid`) dan kata sandi acak tak terpakai
  — akun itu hanya bisa masuk lewat SSO sampai admin mengatur kata
  sandi lokal. Tautan disimpan di kolom `User.gezylogin_sub`
  (migrasi aditif `prisma/migrations/20261212213000_gezylogin_sub`).
  Akun lokal yang sudah dihapus (`deletedAt`) ditolak.
- `AUTH_URL` wajib origin publik https di produksi
  (`https://site.smpn1punggur.web.id`); `deploy.sh` menambahkannya
  ke `.env` lama yang belum punya. Tanpa itu, callback di belakang
  nginx terbaca `http://localhost:3002`, cookie state `__Secure-*`
  dari signin tidak ditemukan callback (`InvalidCheck: state value
  could not be parsed`), dan galat mengalihkan ke localhost.
- Konfigurasi env SSO (semua opsional, bawaan sudah produksi):
  `GEZYLOGIN_BASE_URL` (bawaan `https://sso.pakgun.web.id`),
  `GEZYLOGIN_CLIENT_ID` (bawaan `gezyweb`),
  `GEZYLOGIN_CLIENT_SECRET` (klien `gezyweb` confidential; kosong =
  SSO public PKCE saja, Directory API tidak bisa dipakai),
  `GEZYLOGIN_REDIRECT_URI` (bawaan `<NEXT_PUBLIC_SITE_URL>/auth/callback`,
  harus sama persis dengan yang terdaftar).

- Nama sekolah + footer panel dari pusat (0.4.0): server mengambil
  `GET /api/directory/school` (`{name, footer_text}`, token
  client_credentials scope `directory:read`, secret yang sama)
  dan menyimpannya sebagai cache persisten di kolom `central_*`
  `SiteSettings` (migrasi aditif
  `prisma/migrations/20261213183600_sekolah_pusat`; `deploy.sh`
  menerapkannya lewat `prisma db push`). Disegarkan berkala tiap
  1 jam (stale-while-revalidate); pusat mati memakai cache
  terakhir, belum pernah berhasil memakai bawaan
  `SMPN 1 Punggur` / `© 2026 GezyTech App · Dikembangkan oleh
  PakGun`. `footer_text` menyusul di GezyLogin 1.37.0 — sebelum
  itu footer panel memakai bawaan. Nama pusat tampil di header
  sidebar/bilah atas panel admin, footer panel (diikuti baris
  `Versi x.x.x`), serta header/footer situs publik. Konten yang
  ditulis admin (halaman, deskripsi, kontak, nama situs di
  Pengaturan Umum) tidak diubah; baris hak cipta footer publik
  sekolah yang ada dipertahankan — `footer_text` pusat adalah
  footer panel aplikasi, bukan pengganti footer publik sekolah.

- Tema gelap/terang (0.5.0): tombol bulan/matahari di header
  situs publik, sidebar/bilah atas panel admin, dan halaman
  login. Pilihan tersimpan di localStorage (`gezyweb-tema`),
  bawaan mengikuti `prefers-color-scheme`, skrip anti-flash di
  layout akar memasang kelas `.dark` sebelum render pertama.
  Warna merek admin tidak diubah; permukaan/teks/border dipetakan
  ulang di `globals.css`. Responsif laptop/tablet/HP diaudit pada
  lebar 1366/820/390. Perbaikan 0.5.1: tombol terang di atas
  kartu warna merek (CTA "Hubungi Kami") memakai kelas
  `.btn-di-merek` agar latar putihnya tidak ikut dibalik menjadi
  permukaan gelap; teks warna merek di permukaan gelap
  diterangkan, knob switch tetap terang. Perbaikan 0.6.1: teks
  gradien nama sekolah di hero (`.gradient-text`) dan garis
  bawah dekoratifnya diterangkan khusus tema gelap
  (`color-mix` aksen/secondary + putih, hue tetap), tema terang
  tidak berubah; hover grup/secondary dan teks aksen beralpha
  ikut terpetakan. Judul hero (0.7.0): nama sekolah pada judul
  beranda berasal dari Pengaturan > Beranda > Hero (Judul + Kata
  yang Disorot) bila terisi — pilihan lokal yang menang dan tidak
  ditimpa perubahan nama di pusat; kosongkan keduanya untuk
  mengikuti nama sekolah pusat GezyLogin seperti navbar/footer.

### Urutan deploy SSO

Deploy memakai `deploy.sh` seperti biasa (lihat
[docs/deploy-vps.md](docs/deploy-vps.md)); skrip itu sudah
menambahkan kunci `GEZYLOGIN_*` ke `.env` yang belum punya dan
menerapkan skema lewat `prisma db push` (kolom `gezylogin_sub`
terbuat otomatis, aditif). Urutannya:

1. Pastikan di Panel Admin GezyLogin klien `gezyweb` aktif,
   `allowed_roles` guru/admin/superadmin + pengawas/kepala sekolah
   (hanya lihat), redirect URI
   `https://site.smpn1punggur.web.id/auth/callback`, dan SSO ditandai
   siap. Bila klien confidential, siapkan secret-nya.
2. Di VPS: `git pull` lalu jalankan ulang
   `sudo DOMAIN=site.smpn1punggur.web.id ENABLE_HTTPS=1 CERTBOT_EMAIL=gunanto1010@gmail.com ./deploy.sh`
   (tambahkan `GEZYLOGIN_CLIENT_SECRET=...` di depan perintah hanya
   bila klien confidential dan kunci itu belum ada di `.env`).
3. Periksa `.env`: `AUTH_URL` harus
   `https://site.smpn1punggur.web.id` dan `GEZYLOGIN_REDIRECT_URI`
   persis `https://site.smpn1punggur.web.id/auth/callback`. Hapus
   cookie situs lama di browser sebelum uji ulang (cookie state
   lama bisa tertinggal).
4. Uji: buka `/login`, klik **Masuk dengan GezyLogin**, masuk sebagai
   guru — harus mendarat di `/admin/dashboard` sebagai `EDITOR`
   (footer sidebar menampilkan versi). Akun murid harus ditolak.
   Login email lama juga diuji sekali.

## Rencana Migrasi Database ke MariaDB

**Status: rencana — kode belum diubah.** Bagian ini hanya mendokumentasikan
rencana. Saat ini proyek masih memakai PostgreSQL.

### Tujuan

Mengganti database dari PostgreSQL ke MariaDB agar sesuai dengan hosting /
infrastruktur yang sudah memakai MariaDB, tanpa mengubah fitur aplikasi.

### Kenapa migrasi ini dinilai ringan

Skema di `prisma/schema.prisma` sudah diperiksa: seluruh akses data memakai
Prisma Client biasa, tanpa SQL mentah (`$queryRaw` / `$executeRaw`) dan tanpa
fungsi khusus PostgreSQL. Yang dipakai skema ini dan didukung MariaDB lewat
provider `mysql` di Prisma:

- ID string `cuid()`
- Enum `Role`, `NavItemType`, dan `ContactSubmissionStatus`
- Kolom `@db.Text` (konten posting/halaman, jawaban FAQ, pesan kontak)
- Kolom `Json` (`workingHours` di `SiteSettings`)

### Perubahan yang direncanakan

1. Di `prisma/schema.prisma`, ganti datasource:
   ```prisma
   datasource db {
     provider = "mysql"
     url      = env("DATABASE_URL")
   }
   ```
   Hapus baris `directUrl` — itu khusus PostgreSQL.
2. Di `.env`, ganti `DATABASE_URL` (dan hapus `DIRECT_URL`):
   ```dotenv
   DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DATABASE"
   ```
3. Buat database MariaDB dengan charset `utf8mb4`.
4. Jalankan ulang Prisma dan data awal:
   ```bash
   npx prisma generate
   npm run db:push
   npm run db:seed
   ```
   Untuk lingkungan yang memakai file migrasi, gunakan
   `npm run db:migrate` sebagai gantinya, lalu `npx prisma migrate deploy`
   saat produksi.

### Persyaratan MariaDB

- MariaDB **10.6 atau lebih baru**, disarankan **10.11 LTS**, supaya tipe
  `Json` dan enum stabil.
- Prisma memperlakukan MariaDB lewat provider `mysql`.

### Pengujian setelah migrasi

- Login admin (`admin@example.com` / `admin123` di lingkungan pengembangan).
- CRUD posting, halaman, FAQ, dan pengiriman kontak.
- Simpan dan tampilkan pengaturan situs, termasuk jam kerja (`workingHours`).
- Periksa peran pengguna (`SUPER_ADMIN`, `ADMIN`, `EDITOR`).

## Produksi

Tentukan semua environment variable di lingkungan produksi dan terapkan
skema database. Jika proyek memakai file migrasi, jalankan
`npx prisma migrate deploy` saat deployment. Lalu jalankan:

```bash
npm run build
npm run start
```

Untuk deployment Vercel, perintah build sudah membuat Prisma Client.

---

## English

<a id="english"></a>

A website starter built with the Next.js App Router, featuring a ready-to-use
admin panel, content management, authentication, and SEO infrastructure. It can
serve as a foundation for corporate websites, personal brands, and
content-driven projects — including a school website.

## Features

- Responsive public website and protected admin panel
- Role-based user management (`SUPER_ADMIN`, `ADMIN`, `EDITOR`)
- Blog post, page, nested page, and FAQ management
- Drag-and-drop navigation and FAQ ordering
- Tiptap-powered rich text editor
- Homepage section, branding, contact, and social media settings
- Contact form submissions and request rate limiting
- Dynamic metadata, Open Graph, JSON-LD, sitemap, and robots.txt
- PostgreSQL data layer powered by Prisma
- Dynamic brand colors and logo settings

## Tech Stack

- Next.js 16 and React 19
- TypeScript
- Tailwind CSS 4
- Prisma ORM and PostgreSQL (planned: MariaDB — see
  [Database Migration Plan to MariaDB](#database-migration-plan-to-mariadb))
- Auth.js / NextAuth.js
- React Hook Form and Zod
- Tiptap
- dnd-kit

## Requirements

- Node.js 20.9 or later
- npm
- PostgreSQL database (current; MariaDB is planned — see the migration plan
  below)

## Installation

Install the dependencies:

```bash
npm install
```

Create a `.env` file in the project root:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
AUTH_SECRET="a-strong-random-value"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

You can generate a random value for `AUTH_SECRET` with:

```bash
openssl rand -base64 32
```

Apply the database schema and create the initial data:

```bash
npm run db:push
npm run db:seed
```

Start the development server:

```bash
npm run dev
```

The website will be available at
[http://localhost:3000](http://localhost:3000), and the admin login at
[http://localhost:3000/login](http://localhost:3000/login).

## Default Admin Account

The seed command creates the following account for development:

```text
Email:    admin@example.com
Password: admin123
```

Change these credentials before deploying to production. Preferably, replace
the defaults in `prisma/seed.ts` with secure, project-specific values.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Generates Prisma Client and creates a production build |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint checks |
| `npm run db:generate` | Generates Prisma Client |
| `npm run db:push` | Applies the schema to the database |
| `npm run db:migrate` | Creates and applies a development migration |
| `npm run db:seed` | Creates the initial data |
| `npm run db:studio` | Opens Prisma Studio |

## Main Routes

| Route | Description |
| --- | --- |
| `/` | Public homepage |
| `/blog` | Blog post listing |
| `/iletisim` | Contact page |
| `/login` | Admin login |
| `/admin/dashboard` | Admin dashboard |
| `/admin/posts` | Blog post management |
| `/admin/pages` | Page management |
| `/admin/faqs` | FAQ management |
| `/admin/contact` | Contact submissions |
| `/admin/settings` | Website and homepage settings |

## Project Structure

```text
src/
├── app/
│   ├── (auth)/       # Authentication screens
│   ├── (public)/     # Public pages
│   ├── admin/        # Admin panel
│   └── api/          # Route handlers
├── components/
│   ├── admin/        # Admin interface
│   ├── public/       # Public website components
│   ├── seo/          # Structured data components
│   └── ui/           # Reusable UI components
├── lib/              # Auth, Prisma, validation, and utilities
└── types/            # TypeScript types
prisma/
├── schema.prisma     # Database schema
└── seed.ts           # Initial data
```

## Adapting the Boilerplate

1. Update the website copy and admin account in `prisma/seed.ts`.
2. Replace the default metadata in `src/app/layout.tsx`.
3. Configure the logo, colors, contact details, social links, and homepage
   sections from the admin panel.
4. Set `NEXT_PUBLIC_SITE_URL` to the production domain.
5. Restrict the remote image rules in `next.config.ts` to the sources used by
   the project when appropriate.

## Database Migration Plan to MariaDB

**Status: planned — no code has been changed yet.** This section only
documents the plan. The project currently still uses PostgreSQL.

### Goal

Replace the database from PostgreSQL with MariaDB to match hosting /
infrastructure that already uses MariaDB, without changing any application
features.

### Why this migration is considered light

The schema in `prisma/schema.prisma` was checked: all data access goes through
the regular Prisma Client, with no raw SQL (`$queryRaw` / `$executeRaw`) and no
PostgreSQL-specific functions. Everything this schema uses is supported by
MariaDB through Prisma's `mysql` provider:

- String `cuid()` IDs
- Enums `Role`, `NavItemType`, and `ContactSubmissionStatus`
- `@db.Text` columns (post/page content, FAQ answers, contact messages)
- A `Json` column (`workingHours` in `SiteSettings`)

### Planned changes

1. In `prisma/schema.prisma`, change the datasource:
   ```prisma
   datasource db {
     provider = "mysql"
     url      = env("DATABASE_URL")
   }
   ```
   Remove the `directUrl` line — it is PostgreSQL-specific.
2. In `.env`, replace `DATABASE_URL` (and remove `DIRECT_URL`):
   ```dotenv
   DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DATABASE"
   ```
3. Create the MariaDB database with the `utf8mb4` charset.
4. Re-run Prisma and the initial data:
   ```bash
   npx prisma generate
   npm run db:push
   npm run db:seed
   ```
   For environments using migration files, use `npm run db:migrate` instead,
   then `npx prisma migrate deploy` in production.

### MariaDB requirements

- MariaDB **10.6 or newer**, preferably **10.11 LTS**, so the `Json` type
  and enums behave reliably.
- Prisma treats MariaDB through the `mysql` provider.

### Testing after the migration

- Admin login (`admin@example.com` / `admin123` in development).
- CRUD for posts, pages, FAQs, and contact submissions.
- Save and display site settings, including working hours (`workingHours`).
- Check user roles (`SUPER_ADMIN`, `ADMIN`, `EDITOR`).

## Production

Define all environment variables in the production environment and apply the
database schema. If the project uses migration files, run
`npx prisma migrate deploy` during deployment. Then run:

```bash
npm run build
npm run start
```

For Vercel deployments, the build command already generates Prisma Client.
