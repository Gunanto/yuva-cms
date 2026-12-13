-- Nama sekolah + footer panel dari pusat GezyLogin (0.4.0): cache
-- persisten di SiteSettings. Aditif dan aman untuk MariaDB: tiga
-- kolom baru nullable, tanpa mengubah data yang sudah ada.
-- deploy.sh menerapkan skema lewat `prisma db push`; berkas ini untuk
-- jalur `prisma migrate deploy`.
ALTER TABLE `SiteSettings` ADD COLUMN `central_school_name` VARCHAR(191) NULL;
ALTER TABLE `SiteSettings` ADD COLUMN `central_footer_text` TEXT NULL;
ALTER TABLE `SiteSettings` ADD COLUMN `central_school_synced_at` DATETIME(3) NULL;
