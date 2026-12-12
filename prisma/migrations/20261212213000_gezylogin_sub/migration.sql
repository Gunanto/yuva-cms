-- SSO GezyLogin: tautan akun lokal ke pengguna pusat (sub).
-- Aditif dan aman untuk MariaDB: kolom baru nullable + indeks unik
-- (NULL tidak saling bertabrakan di indeks unik MariaDB), tanpa
-- mengubah data yang sudah ada.
ALTER TABLE `User` ADD COLUMN `gezylogin_sub` VARCHAR(191) NULL;
CREATE UNIQUE INDEX `User_gezylogin_sub_key` ON `User`(`gezylogin_sub`);
