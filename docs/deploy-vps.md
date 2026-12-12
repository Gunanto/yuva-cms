# Deploy Yuva CMS ke VPS dengan Bun dan MariaDB

Skrip `deploy.sh` di root repo menyiapkan Yuva CMS di VPS Debian/Ubuntu:

- memasang MariaDB dan membuat database `yuva_cms` (charset `utf8mb4`);
- memasang Bun untuk pengguna sistem `yuva`;
- membuat `.env` dengan password database dan `AUTH_SECRET` acak;
- memasang dependensi dengan `bun install --frozen-lockfile`;
- menjalankan Prisma generate dan `prisma db push` (termasuk kolom
  aditif `User.gezylogin_sub` untuk SSO GezyLogin sejak 0.2.0);
- menambahkan kunci `GEZYLOGIN_*` ke `.env` yang belum punya (nilai
  lama tidak ditimpa) untuk SSO GezyLogin guru/admin/superadmin;
- membangun aplikasi dengan runtime Bun;
- membuat data awal dan akun admin pada instalasi pertama;
- menjalankan aplikasi sebagai layanan systemd `yuva-cms` di port 3000;
- bila `DOMAIN` diisi, memasang Nginx sebagai reverse proxy;
- bila HTTPS diaktifkan, meminta sertifikat Let's Encrypt melalui Certbot.

## Instalasi pertama

Arahkan record DNS `A` domain ke IP VPS terlebih dahulu, lalu jalankan:

```bash
git clone https://github.com/Gunanto/yuva-cms.git
cd yuva-cms
sudo DOMAIN=site.smpn1punggur.web.id ENABLE_HTTPS=1 CERTBOT_EMAIL=gunanto1010@gmail.com ./deploy.sh
```

Perintah di atas memakai domain dan email produksi SMPN 1 Punggur.
Di akhir proses, skrip menampilkan email dan password admin awal. Simpan
password tersebut, lalu ganti setelah login pertama.

Tanpa domain, aplikasi hanya berjalan lokal di port 3000:

```bash
sudo ./deploy.sh
```

Mode ini cocok bila reverse proxy atau tunnel sudah diatur sendiri.

## Update

Jalankan skrip yang sama lagi dari direktori aplikasi:

```bash
cd /var/www/yuva-cms   # atau direktori clone yang dipakai
sudo DOMAIN=site.smpn1punggur.web.id ENABLE_HTTPS=1 CERTBOT_EMAIL=gunanto1010@gmail.com ./deploy.sh
```

Skrip akan mengambil commit terbaru dari branch `main`, memasang dependensi,
menerapkan skema database, membangun ulang aplikasi, dan me-restart layanan.
File `.env` yang sudah ada tidak ditimpa, dan seed tidak berjalan lagi secara
otomatis.

## Variabel yang dapat diatur

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `APP_DIR` | direktori repo / `/var/www/yuva-cms` | Lokasi aplikasi |
| `APP_USER` | `yuva` | Pengguna sistem yang menjalankan aplikasi |
| `PORT` | `3000` | Port lokal Next.js |
| `DOMAIN` | kosong | Domain untuk Nginx |
| `DB_NAME` | `yuva_cms` | Nama database MariaDB |
| `DB_USER` | `yuva` | Pengguna database MariaDB |
| `DB_PASSWORD` | acak | Password database pada instalasi pertama |
| `ADMIN_EMAIL` | `admin@example.com` | Email admin awal |
| `ADMIN_PASSWORD` | acak | Password admin awal bila seed berjalan |
| `RUN_SEED` | `auto` | `auto`, `1`, atau `0` |
| `ENABLE_HTTPS` | `0` | Isi `1` untuk Let's Encrypt |
| `CERTBOT_EMAIL` | kosong | Wajib bila HTTPS diaktifkan |
| `GEZYLOGIN_BASE_URL` | `https://sso.pakgun.web.id` | URL GezyLogin |
| `GEZYLOGIN_CLIENT_ID` | `gezyweb` | Client ID GezyLogin |
| `GEZYLOGIN_CLIENT_SECRET` | kosong | Secret klien confidential; kosong = klien public (PKCE) |
| `GEZYLOGIN_REDIRECT_URI` | `<situs>/auth/callback` | Harus sama persis dengan redirect URI terdaftar di GezyLogin |

Contoh menentukan email admin sendiri:

```bash
sudo DOMAIN=site.smpn1punggur.web.id ADMIN_EMAIL=gunanto1010@gmail.com ./deploy.sh
```

## Pemeriksaan dan log

```bash
systemctl status yuva-cms
journalctl -u yuva-cms -f
curl -I http://127.0.0.1:3000/
```

## Catatan

- Skrip ditujukan untuk Debian/Ubuntu dengan systemd dan MariaDB lokal.
- Bila `DATABASE_URL` di `.env` menunjuk ke server database eksternal,
  pembuatan database lokal dilewati.
- Port 80 dan 443 perlu terbuka di firewall VPS/cloud bila memakai domain
  dan HTTPS. Port 3000 tidak perlu dibuka ke publik.
- Backup database dan file `.env` secara berkala; `.env` berisi password
  database dan `AUTH_SECRET`.

## SSO GezyLogin (sejak 0.2.0)

Login panel admin bisa lewat GezyLogin untuk guru/admin/superadmin
saja; login email lama tetap jalan. Urutan deploy update:

1. Di Panel Admin GezyLogin pastikan klien `gezyweb` aktif,
   `allowed_roles` guru/admin/superadmin, redirect URI
   `https://site.smpn1punggur.web.id/auth/callback`, SSO ditandai siap.
2. Jalankan ulang `deploy.sh` seperti pada bagian Update di atas.
   Skrip menambahkan kunci `GEZYLOGIN_*` yang belum ada ke `.env`,
   menerapkan kolom `gezylogin_sub` lewat `prisma db push`, membangun
   ulang, dan me-restart layanan. Bila klien confidential dan secret
   belum ada di `.env`, awali perintah dengan
   `GEZYLOGIN_CLIENT_SECRET=...`.
3. Periksa `.env`: `GEZYLOGIN_REDIRECT_URI` persis
   `https://site.smpn1punggur.web.id/auth/callback`.
4. Uji login GezyLogin sebagai guru (mendarat di dasbor, peran
   `EDITOR`, footer sidebar versi 0.2.0), penolakan akun murid, dan
   login email lama.
