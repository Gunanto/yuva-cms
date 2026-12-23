-- Foto pengguna pusat (0.7.8, kontrak GezyLogin §7i). Gezy-Web
-- tanpa sinkronisasi Directory: salinan foto ditarik saat login
-- SSO dari klaim picture (bukan tautan publik) dan disajikan ke
-- pemilik sesi lewat /api/admin/foto-saya. Aditif: kolom baru
-- nullable/default, baris lama tampil inisial nama.
ALTER TABLE `User` ADD COLUMN `central_picture_url` VARCHAR(1024) NULL;
ALTER TABLE `User` ADD COLUMN `foto_pusat` MEDIUMBLOB NULL;
ALTER TABLE `User` ADD COLUMN `foto_pusat_tipe` VARCHAR(64) NULL;
ALTER TABLE `User` ADD COLUMN `foto_pusat_updated_at` VARCHAR(64) NULL;
ALTER TABLE `User` ADD COLUMN `foto_pusat_ada` BOOLEAN NOT NULL DEFAULT false;
