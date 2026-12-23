-- Peran VIEWER hanya lihat (0.7.6): pengawas/kepala sekolah murni
-- dari GezyLogin masuk panel sebagai VIEWER; semua mutasi ditolak
-- guard server (src/lib/hanya-lihat.ts). Aditif: nilai enum baru,
-- data dan default yang sudah ada tidak berubah.
ALTER TABLE `User` MODIFY `role` ENUM('SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER') NOT NULL DEFAULT 'EDITOR';
