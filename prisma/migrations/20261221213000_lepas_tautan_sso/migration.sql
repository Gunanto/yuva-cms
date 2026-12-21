-- Lepas tautan SSO (0.7.2): versi sesi untuk mencabut sesi JWT
-- pengguna yang tautan GezyLogin-nya dilepas admin. Aditif dan aman
-- untuk MariaDB: kolom baru berdefault 0, tanpa mengubah data yang
-- sudah ada; sesi yang sedang berjalan tetap berlaku (token lama
-- tanpa angka versi dianggap 0) sampai tautannya dilepas.
ALTER TABLE `User` ADD COLUMN `session_version` INTEGER NOT NULL DEFAULT 0;
