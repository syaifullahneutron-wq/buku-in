PRODUCT REQUIREMENTS DOCUMENT (PRD)
BUKU-IN
Versi: 1.0
Status: In Progress - Fitur 1-5 (dashboard, transaksi & saldo, karyawan/absensi/penggajian, pengguna & notifikasi, keamanan/audit/backup) sudah terimplementasi; auth username/password dan scheduler sewa otomatis sudah ditambahkan
Platform: Responsive Web Application
Bahasa: Indonesia
Mata Uang: Rupiah (IDR)
________________________________________
1. Ringkasan Produk
1.1 Deskripsi Produk
BUKU-IN adalah aplikasi pencatatan dan pengelolaan keuangan berbasis web yang dirancang khusus untuk kebutuhan usaha fotokopi dan percetakan.
Aplikasi ini bertujuan menggantikan pencatatan keuangan manual menggunakan buku tulis dengan sistem digital yang terintegrasi, terstruktur, dan dapat diakses melalui komputer, laptop, tablet, maupun smartphone.
BUKU-IN mengelola pemasukan berdasarkan rekap dua shift kerja (Pagi dan Malam), pengeluaran operasional, saldo Cash dan Transfer, laporan keuangan, serta penggajian karyawan yang terintegrasi dengan data absensi mesin fingerprint.
Aplikasi memiliki dua jenis pengguna utama:
•	Owner: pemilik usaha dengan akses penuh terhadap seluruh fitur.
•	Admin: petugas yang bertanggung jawab mencatat pemasukan dan pengeluaran serta mengakses laporan keuangan sesuai batas kewenangannya.
1.2 Tujuan Produk
1.	Mendigitalisasi pencatatan pemasukan dan pengeluaran usaha.
2.	Mempermudah pemantauan saldo Cash dan Transfer secara real-time.
3.	Menghasilkan laporan keuangan yang akurat dan terstruktur.
4.	Mengotomatisasi pencatatan biaya rutin, khususnya biaya sewa toko.
5.	Mempermudah pengelolaan karyawan, absensi, dan penggajian.
6.	Menyediakan sistem pencatatan yang aman, transparan, dan memiliki riwayat aktivitas.
1.3 Platform
BUKU-IN dikembangkan sebagai responsive web application yang dapat digunakan melalui:
•	Desktop.
•	Laptop.
•	Tablet.
•	Smartphone.
Tidak termasuk aplikasi native Android atau iOS pada MVP.
________________________________________
2. Target User & Masalah
2.1 Target User
A. Owner
Pemilik usaha yang memiliki kendali penuh terhadap operasional dan keuangan.
Hak akses:
•	Melihat seluruh dashboard dan laporan keuangan.
•	Mengelola pemasukan dan pengeluaran.
•	Mengelola saldo Cash dan Transfer.
•	Mengelola kategori transaksi.
•	Mengelola Admin.
•	Mengelola karyawan.
•	Mengunggah dan mengelola data absensi.
•	Mengelola penggajian.
•	Mengatur biaya sewa otomatis.
•	Melihat audit log dan riwayat login.
•	Melakukan backup dan restore database.
•	Mengatur identitas usaha dan konfigurasi aplikasi.
B. Admin
Petugas yang bertanggung jawab melakukan pencatatan keuangan harian.
Hak akses:
•	Melihat dashboard.
•	Mencatat rekap pemasukan Shift Pagi dan Malam.
•	Mencatat pemasukan tambahan.
•	Mencatat pengeluaran.
•	Melihat saldo Cash dan Transfer.
•	Melihat laporan harian, mingguan, bulanan, dan periode khusus.
•	Mengekspor laporan PDF dan Excel.
•	Mengedit transaksi miliknya sendiri dalam batas waktu yang ditentukan.
Admin tidak memiliki akses ke penggajian, data absensi karyawan, pengaturan sistem, dan fitur khusus Owner lainnya.
Seluruh Admin memiliki peran dan hak akses yang sama. Owner dapat memiliki banyak akun Admin.
2.2 Masalah yang Ingin Diselesaikan
1.	Pencatatan keuangan masih dilakukan secara manual sehingga berisiko terjadi kesalahan.
2.	Pemantauan saldo Cash dan Transfer belum terintegrasi.
3.	Rekap pemasukan berdasarkan shift membutuhkan penghitungan manual.
4.	Pengeluaran operasional sulit dipantau secara menyeluruh.
5.	Laporan keuangan membutuhkan waktu untuk disusun.
6.	Pengelolaan gaji dan absensi karyawan belum terintegrasi.
7.	Riwayat perubahan transaksi dan aktivitas pengguna sulit ditelusuri.
2.3 Indikator Keberhasilan Produk
•	Seluruh pemasukan dan pengeluaran tercatat dalam satu sistem.
•	Saldo Cash dan Transfer diperbarui otomatis setelah transaksi.
•	Rekap Shift Pagi dan Malam dapat digabungkan menjadi laporan harian.
•	Laporan keuangan dapat dihasilkan berdasarkan periode yang dipilih.
•	Penghitungan gaji dapat menggunakan data absensi fingerprint.
•	Seluruh perubahan penting dapat ditelusuri melalui audit log.
•	Owner dapat memantau kondisi keuangan tanpa harus melakukan rekap manual.
________________________________________
3. Fitur MVP (Maksimal 5)
FITUR 1 — Dashboard, Laporan Keuangan, dan Mutasi Saldo
Deskripsi
Menyediakan pusat informasi keuangan yang menampilkan kondisi usaha secara ringkas dan menyeluruh.
A. Dashboard
Dashboard menampilkan:
1.	Total pemasukan hari ini.
2.	Total pengeluaran hari ini.
3.	Saldo Cash.
4.	Saldo Transfer.
5.	Grafik pemasukan dan pengeluaran.
6.	Ringkasan pemasukan Shift Pagi dan Malam.
7.	Transaksi terbaru.
8.	Ringkasan laporan sesuai hak akses pengguna.
Dashboard menyediakan filter:
•	Hari ini.
•	Kemarin.
•	7 hari terakhir.
•	Bulan berjalan.
•	Rentang tanggal khusus.
Grafik utama menggunakan line chart untuk memperlihatkan tren pemasukan dan pengeluaran.
B. Laporan Keuangan
Sistem menyediakan laporan:
•	Harian.
•	Mingguan.
•	Bulanan.
•	6 bulanan.
•	Tahunan.
•	Periode khusus berdasarkan tanggal awal dan akhir.
Batas akses:
•	Admin: harian, mingguan, bulanan, dan periode khusus.
•	Owner: seluruh periode, termasuk 6 bulanan dan tahunan.
Laporan menampilkan:
•	Total pemasukan.
•	Total pengeluaran.
•	Total pemasukan Shift Pagi.
•	Total pemasukan Shift Malam.
•	Total pengeluaran.
•	Biaya sewa.
•	Biaya gaji.
•	Laba/rugi operasional.
•	Rincian saldo Cash dan Transfer.
Laba/rugi dihitung dari total pemasukan dikurangi total pengeluaran. Saldo kas dan transfer tidak boleh disamakan dengan laba/rugi.
C. Mutasi Saldo
Menyediakan riwayat pergerakan saldo Cash dan Transfer.
Setiap mutasi memuat:
•	Tanggal.
•	Jenis transaksi.
•	Deskripsi.
•	Sumber dana.
•	Nominal masuk.
•	Nominal keluar.
•	Saldo sebelum transaksi.
•	Saldo sesudah transaksi.
Mutasi mencakup pemasukan, pengeluaran, sewa, pembayaran gaji, dan penyesuaian saldo.
D. Ekspor Laporan
Pengguna dapat mengekspor laporan dalam format:
•	PDF.
•	Excel.
Laporan menampilkan identitas usaha berupa nama toko, alamat, nomor telepon, dan logo.
Identitas usaha dapat diatur oleh Owner.

Catatan implementasi ekspor
- Excel dibuat di server (`exportReportXlsx` di `packages/api/src/modules/finance/export.ts`, memakai `exceljs`), memuat identitas usaha dan menghormati batas akses role.
- PDF laporan dan slip gaji memakai halaman cetak (`window.print()` di `/laporan` dan `/penggajian/slip` dengan CSS `@media print`), lalu pengguna memilih "Save as PDF". Belum ada file PDF yang dibuat di server karena workspace belum memakai dependency PDF; ini deviasi sadar dan perlu dependency baru bila nanti butuh unduhan PDF langsung.
Acceptance Criteria
•	Dashboard menampilkan data berdasarkan periode yang dipilih.
•	Saldo Cash dan Transfer diperbarui setelah transaksi berhasil disimpan.
•	Total pemasukan harian merupakan gabungan Shift Pagi, Shift Malam, dan pemasukan tambahan.
•	Laporan harian dapat menampilkan rincian masing-masing shift.
•	Laba/rugi menghitung seluruh pemasukan dan pengeluaran operasional.
•	Mutasi saldo menunjukkan perubahan saldo secara berurutan dan konsisten.
•	Admin tidak dapat mengakses laporan yang dikhususkan untuk Owner.
•	Ekspor PDF dan Excel menghasilkan data sesuai filter serta hak akses pengguna.
•	Identitas usaha muncul pada laporan yang diekspor.
________________________________________
FITUR 2 — Manajemen Transaksi dan Saldo
Deskripsi
Mengelola seluruh aktivitas pemasukan dan pengeluaran serta memperbarui saldo utama Cash dan Transfer secara otomatis.
A. Saldo Awal
Pada konfigurasi awal, Owner wajib memasukkan:
•	Saldo awal Cash.
•	Saldo awal Transfer.
Kedua saldo menjadi dasar perhitungan mutasi berikutnya.
B. Pemasukan Shift
Pemasukan dicatat berdasarkan dua shift:
•	Shift Pagi.
•	Shift Malam.
Setiap shift memiliki satu rekap pemasukan untuk satu tanggal.
Data yang diinput:
•	Tanggal.
•	Shift.
•	Total pemasukan Cash.
•	Total pemasukan Transfer.
Sistem menghitung total pemasukan shift secara otomatis.
Contoh:
Shift	Cash	Transfer	Total
Pagi	Rp300.000	Rp200.000	Rp500.000
Malam	Rp400.000	Rp300.000	Rp700.000
Total	Rp700.000	Rp500.000	Rp1.200.000
Tidak ada saldo terpisah untuk setiap shift. Semua pemasukan langsung menambah saldo utama Cash atau Transfer.
C. Pemasukan Tambahan
Sistem mendukung pemasukan di luar rekap shift.
Data:
•	Tanggal.
•	Kategori.
•	Deskripsi.
•	Nominal.
•	Sumber dana: Cash atau Transfer.
Owner dapat menambah, mengubah, menonaktifkan, dan mengatur urutan kategori pemasukan.
Admin hanya dapat memilih kategori yang telah tersedia.
Kategori yang sudah pernah digunakan tidak boleh dihapus permanen.
D. Pengeluaran
Pengeluaran memiliki tiga kelompok:
1.	Pengeluaran Shift Pagi.
2.	Pengeluaran Shift Malam.
3.	Pengeluaran Umum.
Pengeluaran shift dicatat sebagai transaksi individual. Sistem menghitung total pengeluaran masing-masing shift secara otomatis.
Setiap pengeluaran mencakup:
•	Tanggal.
•	Jenis pengeluaran.
•	Kategori.
•	Deskripsi.
•	Nominal.
•	Sumber dana: Cash atau Transfer.
•	Lampiran bukti opsional.
Kategori awal pengeluaran umum:
•	ATK.
•	Pengadaan Mesin.
•	Pemeliharaan Mesin.
•	Pemeliharaan Bangunan/Toko.
•	Peralatan.
•	Bahan Baku Kerja.
Owner dapat mengelola kategori pengeluaran dan urutan tampilannya.
E. Biaya Sewa Otomatis
Biaya sewa toko ditetapkan sebesar Rp200.000 per hari sebagai nilai awal.
Ketentuan:
•	Dicatat otomatis setiap hari pukul 00.00 sesuai zona waktu yang dikonfigurasi Owner.
•	Tetap dicatat meskipun toko libur atau tutup.
•	Sumber dana Cash atau Transfer dipilih Owner.
•	Mengurangi saldo sumber dana secara otomatis.
•	Jika saldo tidak mencukupi, saldo diperbolehkan menjadi negatif.
•	Owner dapat mengubah nominal dan sumber dana untuk pencatatan berikutnya.
•	Perubahan pengaturan tidak mengubah transaksi sewa historis.
•	Sistem melakukan pencatatan susulan jika otomatisasi sempat gagal atau sistem offline.
•	Sistem wajib mencegah pencatatan ganda untuk tanggal yang sama.
•	Catatan sewa otomatis tidak dapat diedit atau dihapus, termasuk oleh Owner.
Sistem menyimpan riwayat perubahan pengaturan sewa agar pencatatan susulan menggunakan nominal dan sumber dana yang berlaku pada tanggal yang terlewat.
F. Penyesuaian Saldo
Owner dapat melakukan penyesuaian saldo Cash atau Transfer secara manual.
Setiap penyesuaian wajib memiliki:
•	Jenis saldo.
•	Nominal penyesuaian.
•	Alasan.
Penyesuaian masuk ke mutasi saldo dan audit log.
G. Aturan Pengeditan Transaksi
Admin:
•	Hanya dapat mengedit transaksi miliknya sendiri.
•	Batas pengeditan adalah 24 jam sejak transaksi dibuat.
•	Setiap perubahan wajib disertai alasan.
•	Tidak dapat menghapus transaksi.
•	Setelah batas waktu berakhir, Admin harus meminta Owner melakukan koreksi.
Owner:
•	Dapat mengedit transaksi reguler kapan saja.
•	Dapat menghapus transaksi reguler.
•	Pengeditan wajib menyertakan alasan.
•	Penghapusan wajib menyertakan alasan dan konfirmasi.
Transaksi sewa otomatis merupakan pengecualian dan tidak dapat diedit atau dihapus.
H. Konfirmasi Transaksi
Sebelum pemasukan atau pengeluaran disimpan, sistem menampilkan pop-up konfirmasi agar pengguna dapat memeriksa kembali nominal, tanggal, kategori, dan sumber dana.
I. Lampiran Bukti
Pengguna dapat melampirkan foto bukti transaksi.
Format yang diperbolehkan:
•	JPG.
•	JPEG.
•	PNG.
Lampiran bersifat opsional dan dihapus otomatis setelah satu tahun. Data transaksi dan riwayat keuangan tetap disimpan.
J. Filter Transaksi
Filter MVP:
•	Rentang tanggal.
•	Kategori.
Pencarian berdasarkan kata kunci, Admin, shift, atau sumber dana tidak termasuk MVP.
Acceptance Criteria
- [x] Setiap tanggal hanya memiliki satu rekap pemasukan untuk masing-masing shift.
- [x] Sistem menolak duplikasi rekap shift pada tanggal yang sama.
- [x] Sistem menghitung total pemasukan dan pengeluaran secara otomatis.
- [x] Pemasukan menambah saldo berdasarkan sumber dananya.
- [x] Pengeluaran mengurangi saldo berdasarkan sumber dananya.
- [x] Saldo negatif diperbolehkan dan menghasilkan peringatan.
- [x] Biaya sewa tercatat otomatis tanpa duplikasi.
- [x] Sistem dapat mengejar pencatatan sewa yang terlewat.
- [x] Transaksi reguler dapat diedit atau dihapus sesuai hak akses.
- [x] Setiap perubahan dan penghapusan tercatat dalam audit log.
- [x] Jika terjadi pengeditan bersamaan, sistem menolak penyimpanan data lama dan meminta pengguna memuat ulang data terbaru.
- [x] Lampiran hanya menerima format gambar yang ditentukan.
- [x] Data transaksi yang dihapus tidak lagi masuk ke saldo dan laporan, tetapi jejak penghapusannya tetap tersimpan di audit log.

Catatan implementasi Fitur 2
- Tabel: `balance_account`, `balance_movement`, `shift_recap`, `income`, `expense`, `income_category`, `expense_category`, `balance_adjustment`, `rent_setting`, `rent_charge`, `audit_log`. Role aplikasi: `User.appRole` (`OWNER`/`ADMIN`).
- Edit/hapus transaksi: `PATCH /api/finance/transactions/:id` dan `DELETE /api/finance/transactions/:id`. Wajib menyertakan `reason` dan `expectedUpdatedAt` (optimistic lock dari `income.updatedAt`/`expense.updatedAt` yang dikirim di daftar mutasi). Owner bebas waktu; Admin hanya 24 jam dan tidak boleh hapus. Sewa (`RENT`) dan gaji (`SALARY`) ditolak (400). Setiap perubahan menulis `audit_log` di transaksi DB yang sama (`packages/api/src/lib/audit.ts`).
- Self-check: `pnpm --filter @repo/api check:tx` (saldo, audit log, stale lock, proteksi sewa, lampiran) dan `check:rent`.
- API: `packages/api/src/modules/finance/` (service, settings, router) di-mount di `/api/finance`.
- UI: `/pemasukan`, `/pengeluaran`, `/kategori`, `/pengaturan` di `apps/saas`.
- Lampiran bukti (PRD 2.I): format JPG/PNG divalidasi di klien (maks 2MB) dan disimpan sebagai data URL di kolom `attachment_url` pada `expense` **dan** `income`; tautan "Bukti" muncul di riwayat Pemasukan/Pengeluaran. `pruneOldAttachments()` mengosongkan lampiran yang lebih tua dari satu tahun (dipanggil cron), baris transaksinya tetap ada. Object storage belum dipakai.
- Self-check `check:tx` juga memastikan lampiran pemasukan tersimpan, muncul di daftar mutasi, dan terhapus oleh pemangkasan satu tahun.
- Sewa otomatis: endpoint idempoten `GET /api/cron/rent` (header `Authorization: Bearer $CRON_SECRET`) memanggil `syncRentCharges()` untuk mengejar tanggal terlewat. Dijadwalkan harian lewat `apps/saas/vercel.json` (atau cron eksternal/Railway).
- Sinkronisasi manual tetap tersedia di halaman Pengaturan ("Sinkronkan Sekarang") dan `POST /api/finance/rent/sync`.
- Tanggal bisnis diperlakukan sebagai tanggal kalender UTC; zona waktu Owner belum diterapkan.
- `pnpm --filter @repo/database check:finance` menjalankan self-check saldo/mutasi/sewa terhadap database dev.
________________________________________
FITUR 3 — Manajemen Karyawan, Absensi, dan Penggajian
Deskripsi
Menyediakan pengelolaan karyawan, impor data absensi fingerprint, perhitungan gaji, pembayaran, dan slip gaji.
Fitur ini hanya dapat diakses Owner.
A. Manajemen Karyawan
Owner dapat:
•	Menambahkan karyawan.
•	Mengubah data karyawan.
•	Menonaktifkan karyawan.
•	Mengaktifkan kembali karyawan.
Data karyawan:
•	Nama lengkap.
•	Nomor telepon.
•	Alamat.
•	Jabatan.
•	Tanggal mulai bekerja.
•	Shift tetap: Pagi atau Malam.
•	Gaji pokok.
•	Foto profil opsional.
•	Status aktif atau nonaktif.
Karyawan yang dinonaktifkan:
•	Tidak masuk dalam periode penggajian berikutnya.
•	Riwayat absensi tetap tersimpan.
•	Riwayat gaji tetap tersimpan.
•	Riwayat pembayaran tetap tersimpan.
•	Dapat diaktifkan kembali.
Jika dinonaktifkan di tengah periode gaji, Owner dapat menentukan nominal gaji akhir secara manual dengan alasan yang tercatat.
Tidak ada akun login khusus karyawan pada MVP.
B. Impor Absensi Fingerprint
Owner mengunggah file Excel hasil ekspor mesin fingerprint.
Sistem membaca status absensi yang telah tersedia dalam file, seperti:
•	Tepat Waktu.
•	Terlambat.
•	Hadir Lembur.
Sistem tidak menghitung ulang status ketepatan waktu berdasarkan jam masuk atau jam pulang.
C. Format Excel Standar BUKU-IN
BUKU-IN menyediakan template Excel standar dengan dua sheet:
Sheet 1: Petunjuk
Berisi panduan pengisian, format tanggal, format waktu, serta aturan impor.
Sheet 2: Data Absensi
Kolom yang disediakan:
Kolom	Nama
A	Tanggal
B	ID Karyawan
C	Nama Karyawan
D	Shift
E	Status Kehadiran
F	Jam Masuk
G	Jam Pulang
H	Status Ketepatan
I	Status Lembur
J	Durasi Lembur
K	Keterangan
Ketentuan:
•	Satu baris mewakili satu karyawan pada satu tanggal.
•	ID Karyawan menjadi identitas utama.
•	Jika file fingerprint hanya memiliki nama, Owner dapat memetakan nama ke ID Karyawan.
•	Pemetaan disimpan untuk unggahan berikutnya.
•	Jika sistem menemukan nama yang tidak cocok atau meragukan, Owner harus mengonfirmasi pemetaan.
•	Data yang belum terpetakan tidak boleh masuk ke perhitungan gaji.
•	Karyawan yang tidak tercantum dalam file ditandai sebagai Data Absensi Tidak Ditemukan, bukan otomatis dianggap alpa.
•	Owner dapat menambahkan status manual seperti izin, sakit, dan libur toko.
•	Data waktu fingerprint bersifat read-only.
•	Jika data fingerprint salah, Owner harus memperbaiki Excel dan mengunggah ulang.
Format impor final harus divalidasi terhadap sampel ekspor mesin fingerprint yang digunakan usaha.
D. Arsip File Absensi
Sistem menyimpan file Excel asli yang diunggah Owner.
Owner dapat:
•	Melihat arsip file.
•	Mengunduh file asli.
•	Melihat periode unggahan.
•	Melihat waktu unggah dan pengguna yang mengunggah.
Jika file untuk periode yang sama diunggah kembali:
•	Sistem menampilkan peringatan penggantian data.
•	Owner harus mengonfirmasi penggantian.
•	Data impor sebelumnya digantikan oleh hasil impor terbaru.
•	File asli sebelumnya tetap tersimpan sebagai arsip.
E. Komponen Gaji
Periode penggajian fleksibel dan ditentukan Owner melalui tanggal awal dan akhir.
Komponen gaji:
1. Gaji Pokok
Diambil dari data profil karyawan.
2. Bonus Ketepatan Waktu
Dihitung berdasarkan status Tepat Waktu dari Excel fingerprint dan aturan bonus yang dikonfigurasi Owner.
3. Bonus Target Shift
Owner menetapkan target pemasukan Shift Pagi dan Malam secara terpisah.
Sistem membandingkan pemasukan shift dengan target dan menampilkan status tercapai atau belum tercapai.
Jika target tercapai, Owner memilih karyawan penerima bonus dan menentukan nominal masing-masing.
4. Bonus Proyek
Owner memasukkan nominal bonus secara manual dan dapat menambahkan keterangan proyek.
Tidak membutuhkan modul manajemen proyek terpisah.
5. Bonus Lembur
Sistem membaca status lembur dari Excel fingerprint.
Owner menentukan karyawan penerima dan nominal bonus lembur secara manual.
6. Potongan Keterlambatan
Didasarkan pada status Terlambat dari Excel dan aturan potongan yang ditetapkan Owner.
7. Status Kehadiran Lainnya
Owner dapat memasukkan:
•	Izin.
•	Sakit.
•	Alpa.
•	Libur toko.
Aturan potongan atau perlakuan terhadap setiap status dapat diatur Owner.
Perlakuan terhadap libur toko dapat ditetapkan sebagai tetap dibayar atau dipotong.
F. Pengaturan Gaji
Owner dapat mengatur:
•	Nominal bonus ketepatan waktu.
•	Aturan kelayakan bonus ketepatan waktu.
•	Nominal potongan keterlambatan.
•	Potongan izin.
•	Potongan sakit.
•	Potongan alpa.
•	Perlakuan libur toko.
Perubahan aturan berlaku untuk perhitungan berikutnya dan tidak mengubah riwayat gaji yang telah ditetapkan.
G. Rumus Penggajian
Total Bonus = Bonus Ketepatan Waktu + Bonus Target Shift + Bonus Proyek + Bonus Lembur.
Total Potongan = Potongan Keterlambatan + Potongan Kehadiran Lainnya.
Gaji Bersih = Gaji Pokok + Total Bonus - Total Potongan.
H. Status Penggajian
Sistem memiliki tiga status:
1. Draft
•	Perhitungan gaji telah dibuat.
•	Owner dapat memeriksa dan mengubah komponen gaji.
•	Belum memengaruhi saldo Cash atau Transfer.
2. Menunggu Pembayaran
•	Perhitungan telah disetujui Owner.
•	Nilai gaji dikunci.
•	Jika terdapat kesalahan, Owner dapat mengembalikannya ke Draft dengan alasan.
•	Perubahan tercatat dalam audit log.
3. Lunas
•	Gaji telah dibayarkan penuh.
•	Owner memilih sumber pembayaran Cash atau Transfer.
•	Sistem mencatat pengeluaran kategori Gaji Karyawan.
•	Saldo sumber dana berkurang.
•	Pembayaran dan status gaji tercatat dalam riwayat.
Pembayaran gaji tidak mendukung cicilan.
I. Pembatalan Pembayaran Gaji
Jika pembayaran yang sudah Lunas perlu dibatalkan:
•	Hanya Owner yang dapat melakukan pembatalan.
•	Owner wajib memasukkan alasan.
•	Sistem membuat transaksi pembalik (reversal).
•	Saldo sumber dana dikembalikan melalui transaksi pembalik.
•	Status penggajian dikembalikan ke Draft.
•	Riwayat pembayaran dan pembatalan tetap tersimpan.
•	Pembayaran ulang harus melalui proses persetujuan dan pembayaran kembali.
J. Slip Gaji
Sistem menghasilkan slip gaji PDF yang memuat:
•	Identitas usaha.
•	Identitas karyawan.
•	Periode penggajian.
•	Gaji pokok.
•	Rincian setiap bonus.
•	Rincian setiap potongan.
•	Total gaji bersih.
•	Status pembayaran.
Slip dapat diunduh Owner untuk dibagikan secara manual kepada karyawan.
K. Rekap Penggajian
Owner dapat melihat:
•	Jumlah karyawan dalam periode.
•	Total gaji pokok.
•	Total bonus.
•	Total potongan.
•	Total gaji bersih.
•	Jumlah karyawan yang sudah dibayar.
•	Jumlah karyawan yang belum dibayar.
Acceptance Criteria
•	Hanya Owner yang dapat mengakses fitur karyawan, absensi, dan penggajian.
•	Data karyawan yang dinonaktifkan tidak dihapus permanen.
•	Sistem dapat membaca status absensi dari Excel.
•	Data yang belum terpetakan tidak dapat digunakan dalam penghitungan gaji.
•	Sistem memberikan peringatan jika data absensi tidak ditemukan.
•	Penggantian file absensi memerlukan konfirmasi Owner.
•	File Excel sebelumnya tetap tersedia di arsip.
•	Sistem menghitung gaji berdasarkan periode yang dipilih.
•	Bonus dan potongan mengikuti aturan yang dikonfigurasi Owner.
•	Target pemasukan Shift Pagi dan Malam dihitung terpisah.
•	Gaji tidak mengurangi saldo sebelum dibayarkan.
•	Pembayaran gaji harus dilakukan penuh.
•	Pembatalan pembayaran menghasilkan transaksi pembalik.
•	Slip gaji dapat diekspor menjadi PDF.
•	Seluruh perubahan gaji dan pembayaran tercatat dalam audit log.

Catatan implementasi Fitur 3
- Bonus Target Shift (PRD 3.E): Owner mengisi target Shift Pagi & Malam di aturan payroll (`PayrollRule.targetPagi/targetMalam`). `GET /api/payroll/periods` membandingkan total omzet shift pada periode gaji dengan target per shift (sumber: `ShiftRecap.totalIncome`); UI Penggajian menampilkan "Target Pagi/Malam ... tercapai/belum".
- Target bersifat **per periode gaji**, bukan per hari. Nominal bonus tidak dihitung otomatis: Owner memilih karyawan dan mengisi "Bonus target shift" per item (`PayrollItem.bonusTarget`). Rincian bonus lain: `bonusOnTime`, `bonusProject` (+ `projectNote`), `bonusOvertime`.
________________________________________
FITUR 4 — Manajemen Pengguna, Hak Akses, dan Notifikasi
Deskripsi
Mengelola akun Owner dan Admin, pembatasan hak akses, kolaborasi multi-user, serta sistem notifikasi.
A. Autentikasi
Login menggunakan:
•	Username.
•	Password.
Email digunakan untuk:
•	Undangan Admin.
•	Konfirmasi pembuatan akun.
•	Pemulihan password.
Email bukan username login.
Owner dapat menghubungkan akun Google sebagai opsi tambahan, bukan metode login wajib.
B. Manajemen Admin
Owner dapat:
•	Mengundang Admin melalui email.
•	Menonaktifkan akun Admin.
•	Mengaktifkan kembali akun Admin.
•	Menghapus akses akun Admin.
Admin menerima undangan melalui email, mengonfirmasi pembuatan akun, lalu menentukan username dan password.
Owner dapat memiliki banyak Admin dengan hak akses yang sama.

Catatan implementasi undangan Admin
- `POST /api/business-settings/admins` membuat akun `ADMIN` dengan password acak yang tidak pernah dikirim, lalu mengirim email reset password (inilah undangan) lewat `auth.api.requestPasswordReset`. Di halaman Manajemen Admin, Owner juga mengisi username awal.
- Status undangan: `User.invitedAt` diisi saat akun dibuat, `User.inviteAcceptedAt` diisi otomatis saat Admin berhasil login pertama kali (hook `session.create.after` di `packages/auth/src/index.ts`). Halaman menampilkan "Menunggu konfirmasi" atau "Undangan kedaluwarsa" (lebih dari 7 hari) dan tombol "Kirim Ulang Undangan".
- `POST /api/business-settings/admins/:id/invite` mengirim ulang email dan memperbarui `invitedAt`; ditolak 400 bila akun sudah pernah dipakai login. Semua aksi akun (undang, aktif/nonaktif, hapus akses) masuk audit log.
- Admin belum dapat mengganti username sendiri; username ditetapkan Owner saat mengundang.
C. Aturan Hak Akses
Sistem menerapkan Role-Based Access Control (RBAC).
Owner:
•	Akses seluruh fitur.
Admin:
•	Dashboard.
•	Pemasukan.
•	Pengeluaran.
•	Saldo.
•	Laporan sesuai batas akses.
•	Ekspor laporan sesuai batas akses.
•	Notifikasi.
Admin tidak dapat melihat halaman penggajian, data absensi, pengaturan Owner, backup, restore, atau riwayat login.
D. Kolaborasi Multi-User
•	Banyak Admin dapat menggunakan aplikasi secara bersamaan.
•	Owner dan Admin dapat login dari perangkat berbeda.
•	Perubahan data disinkronkan secara real-time atau melalui pembaruan data otomatis yang konsisten.
•	Sistem mendeteksi konflik pengeditan.
•	Jika transaksi berubah setelah dibuka pengguna lain, penyimpanan data lama ditolak dan pengguna diminta memuat ulang data terbaru.
E. Pengingat Shift
Sistem menyediakan pengingat untuk:
•	Shift Pagi.
•	Shift Malam.
Waktu pengingat dapat dikonfigurasi Owner.
Pengingat tidak mengunci pencatatan. Owner dan Admin tetap dapat mencatat transaksi kapan saja dengan memilih tanggal yang sesuai.
Jika rekap shift belum dimasukkan, sistem menampilkan pemberitahuan. Sistem tidak otomatis menganggap pemasukan shift bernilai nol.
F. Notifikasi
Notifikasi tersedia melalui:
•	Dalam aplikasi.
•	Email.
Jenis notifikasi:
•	Saldo Cash negatif.
•	Saldo Transfer negatif.
•	Rekap shift belum dimasukkan.
•	Koreksi transaksi.
•	Keberhasilan otomatisasi sewa.
•	Kegagalan otomatisasi sewa.
Owner dan setiap Admin dapat mengatur preferensi notifikasi masing-masing.
Riwayat notifikasi tersimpan dalam aplikasi.
G. Pengaturan Identitas Usaha
Owner dapat mengatur:
•	Nama usaha.
•	Alamat.
•	Nomor telepon.
•	Logo.
Informasi tersebut digunakan pada laporan PDF, Excel, dan slip gaji.
Acceptance Criteria
•	Owner dapat mengundang banyak Admin.
•	Admin harus mengonfirmasi undangan sebelum dapat menggunakan akun.
•	Login menggunakan username dan password.
•	Email aktif diperlukan untuk pemulihan password.
•	Admin tidak dapat mengakses halaman khusus Owner.
•	Banyak pengguna dapat menggunakan aplikasi secara bersamaan.
•	Konflik pengeditan tidak menyebabkan data lama menimpa data terbaru.
•	Pengingat shift mengikuti waktu yang dikonfigurasi.
•	Pengguna dapat mengatur preferensi notifikasi masing-masing.
•	Identitas usaha dapat diubah oleh Owner dan diterapkan pada dokumen yang dihasilkan.
________________________________________
FITUR 5 — Keamanan, Audit, dan Pemulihan Data
Deskripsi
Memastikan keamanan data keuangan, transparansi aktivitas pengguna, serta ketersediaan data ketika terjadi kesalahan atau gangguan sistem.
A. Audit Log
Sistem mencatat aktivitas penting:
•	Pembuatan transaksi.
•	Pengeditan transaksi.
•	Penghapusan transaksi.
•	Penyesuaian saldo.
•	Perubahan kategori.
•	Perubahan pengaturan sewa.
•	Perubahan data karyawan.
•	Perubahan perhitungan gaji.
•	Pembayaran dan pembatalan gaji.
•	Perubahan akun pengguna.
•	Proses backup dan restore.
Setiap catatan mencakup:
•	Pengguna.
•	Waktu.
•	Jenis aktivitas.
•	Data sebelum perubahan.
•	Data sesudah perubahan.
•	Alasan perubahan jika diwajibkan.
B. Riwayat Login
Owner dapat melihat:
•	Nama dan username.
•	Role pengguna.
•	Waktu login.
•	Waktu logout atau sesi berakhir.
•	Perangkat dan browser.
•	Aktivitas terakhir.
•	Percobaan login gagal.
C. Perlindungan Login
•	Maksimal 5 kali percobaan login gagal.
•	Setelah 5 kali gagal, akun dikunci sementara selama 15 menit.
•	Percobaan login gagal tercatat.
•	Aktivitas tersebut dapat dipantau Owner.
D. Auto Logout
Sistem otomatis mengeluarkan pengguna setelah 30 menit tidak aktif.
Sebelum sesi berakhir, sistem memberikan peringatan agar pengguna tidak kehilangan data yang sedang diinput.
E. Backup Database
•	Backup database otomatis setiap hari.
•	Backup disimpan dalam penyimpanan terpisah dari database utama.
•	Backup disimpan tanpa batas waktu selama kapasitas dan kebijakan penyimpanan memungkinkan.
•	Owner dapat melihat daftar backup.
•	Owner dapat memilih backup untuk dipulihkan.
F. Restore Database
Sebelum proses restore:
1.	Sistem membuat backup kondisi database saat ini.
2.	Sistem menampilkan peringatan bahwa data setelah titik backup yang dipilih dapat hilang atau berubah.
3.	Owner harus mengonfirmasi proses restore.
4.	Sistem menjalankan pemulihan.
5.	Aktivitas restore dicatat dalam audit log.
G. Keamanan Umum
•	Password disimpan menggunakan mekanisme hashing yang aman.
•	Hak akses diterapkan di sisi server, bukan hanya menyembunyikan menu frontend.
•	Koneksi aplikasi menggunakan HTTPS.
•	Secret dan kredensial disimpan dalam environment variables atau secret manager.
•	Database dan file storage tidak dapat diakses secara publik tanpa otorisasi.
•	Validasi data dilakukan di server.
•	Akses file dibatasi berdasarkan role dan kepemilikan.
•	Sistem menerapkan perlindungan terhadap akses tanpa izin dan penyalahgunaan sesi.
Acceptance Criteria
•	Setiap perubahan penting tercatat dalam audit log.
•	Admin tidak dapat mengubah audit log.
•	Owner dapat melihat riwayat login seluruh pengguna.
•	Akun terkunci sementara setelah 5 percobaan login gagal selama 15 menit.
•	Sesi berakhir setelah 30 menit tidak aktif.
•	Pengguna menerima peringatan sebelum sesi berakhir.
•	Backup otomatis berjalan setiap hari.
•	Owner dapat melihat daftar backup.
•	Restore membutuhkan konfirmasi.
•	Sistem membuat backup kondisi terbaru sebelum restore.
•	Aktivitas restore tercatat.
________________________________________
Catatan implementasi Fitur 5
- Backup: `POST /api/business-settings/backup` (manual) dan cron `/api/cron/rent` (otomatis; dijaga sekali per hari walau cron berjalan tiap jam). Payload JSON disimpan di tabel `backup` **dan** ditulis sebagai file di folder `BACKUP_DIR` (default `.backups/`); kegagalan tulis file dicatat di log tetapi tidak membatalkan backup database.
- Retensi: tanpa batas waktu, tidak ada pemangkasan otomatis.
- Restore: `POST /api/business-settings/backups/:id/restore` dan `POST /api/business-settings/restore` (file unggahan). Urutan: safety backup → timpa data → audit. UI meminta konfirmasi lebih dulu.
- Riwayat login: `GET /api/business-settings/sessions` (100 sesi terakhir: perangkat, waktu aktif terakhir, waktu sesi berakhir) dan `GET /api/business-settings/login-failures`.
- Audit log hanya punya endpoint baca (`GET /api/business-settings/audit-logs`, Owner saja), jadi Admin tidak dapat mengubahnya.
- Idle logout 30 menit dengan peringatan pada menit ke-28 (`apps/saas/src/components/layouts/IdleLogout`).
- Sesi pertama: login memakai username **atau** email; undangan Admin dikirim sebagai email reset password.

4. User Flow Utama
4.1 Flow Login
1.	Pengguna membuka halaman login.
2.	Pengguna memasukkan username dan password.
3.	Sistem memvalidasi kredensial.
4.	Jika valid, sistem memeriksa role pengguna.
5.	Pengguna diarahkan ke dashboard sesuai hak akses.
6.	Jika tidak valid, sistem menampilkan pesan kesalahan dan mencatat percobaan login.
7.	Setelah 5 kali gagal, akun dikunci selama 15 menit.
4.2 Flow Pemasukan Shift
1.	Admin atau Owner membuka menu Pemasukan.
2.	Memilih tanggal transaksi.
3.	Memilih Shift Pagi atau Shift Malam.
4.	Menginput total Cash.
5.	Menginput total Transfer.
6.	Sistem menghitung total pemasukan.
7.	Sistem menampilkan ringkasan konfirmasi.
8.	Pengguna mengonfirmasi penyimpanan.
9.	Sistem menyimpan transaksi.
10.	Saldo Cash dan Transfer diperbarui.
11.	Dashboard, mutasi, dan laporan diperbarui.
4.3 Flow Pengeluaran
1.	Admin atau Owner membuka menu Pengeluaran.
2.	Memilih jenis pengeluaran.
3.	Memilih kategori.
4.	Memasukkan tanggal, deskripsi, dan nominal.
5.	Memilih sumber dana Cash atau Transfer.
6.	Mengunggah bukti jika diperlukan.
7.	Sistem menampilkan konfirmasi.
8.	Pengguna menyimpan transaksi.
9.	Sistem mengurangi saldo terkait.
10.	Mutasi dan laporan diperbarui.
4.4 Flow Penggajian
1.	Owner membuka menu Penggajian.
2.	Memilih periode tanggal awal dan akhir.
3.	Mengunggah Excel absensi fingerprint.
4.	Sistem memvalidasi format dan membaca data.
5.	Sistem mencocokkan karyawan.
6.	Owner mengonfirmasi data yang belum cocok.
7.	Owner melengkapi status absensi manual jika diperlukan.
8.	Sistem menghitung komponen gaji.
9.	Owner memeriksa hasil perhitungan.
10.	Status gaji menjadi Draft.
11.	Owner menyetujui perhitungan.
12.	Status menjadi Menunggu Pembayaran.
13.	Owner memilih sumber dana.
14.	Owner membayar gaji secara penuh.
15.	Sistem mengurangi saldo.
16.	Sistem mencatat transaksi Gaji Karyawan.
17.	Status menjadi Lunas.
18.	Slip gaji dapat diunduh.
4.5 Flow Biaya Sewa Otomatis
1.	Scheduler menjalankan proses pada pukul 00.00 sesuai zona waktu Owner.
2.	Sistem memeriksa tanggal yang harus dicatat.
3.	Sistem memeriksa apakah transaksi sewa untuk tanggal tersebut sudah tersedia.
4.	Jika belum, sistem mengambil pengaturan sewa yang berlaku pada tanggal tersebut.
5.	Sistem membuat transaksi pengeluaran sewa.
6.	Saldo Cash atau Transfer diperbarui.
7.	Sistem mencatat hasil proses.
8.	Jika gagal, sistem mencoba kembali dan memberikan notifikasi kepada Owner.
9.	Jika ada tanggal terlewat, sistem menjalankan pencatatan susulan tanpa duplikasi.
________________________________________
5. Preferensi UI
5.1 Gaya Visual
Tema visual: Dark Professional.
Karakteristik:
•	Profesional.
•	Modern.
•	Minimalis.
•	Bersih.
•	Mudah dibaca.
•	Mengutamakan informasi keuangan.
5.2 Warna
Rekomendasi palet:
Elemen	Warna
Background utama Dark	#0F172A
Sidebar Dark	#111827
Card Dark	#1E293B
Background Light	#F8FAFC
Card Light	#FFFFFF
Primary	#2563EB
Pemasukan/Positif	#22C55E
Pengeluaran/Negatif	#EF4444
Teks utama Dark	#F8FAFC
Teks sekunder	#94A3B8
Dark Mode menjadi tema default pada penggunaan pertama.
Pengguna dapat mengganti Dark Mode dan Light Mode melalui pengaturan akun. Preferensi disimpan secara individual.
5.3 Tipografi
Rekomendasi:
•	Inter.
•	Plus Jakarta Sans.
Gunakan tipografi yang jelas untuk angka keuangan, tabel, formulir, dan laporan.
5.4 Layout
Desktop:
•	Sidebar navigasi.
•	Header halaman.
•	Area konten utama.
•	Dashboard berbentuk grid cards.
•	Tabel transaksi dengan informasi terstruktur.
Mobile:
•	Navigasi responsif.
•	Card informasi yang tersusun vertikal.
•	Formulir yang nyaman digunakan.
•	Tabel dapat digulir secara horizontal jika diperlukan.
5.5 Navigasi Utama
Menu yang ditampilkan berdasarkan hak akses:
Owner:
•	Dashboard.
•	Pemasukan.
•	Pengeluaran.
•	Laporan.
•	Mutasi Saldo.
•	Karyawan.
•	Absensi.
•	Penggajian.
•	Kategori.
•	Manajemen Admin.
•	Notifikasi.
•	Audit Log.
•	Pengaturan.
•	Backup dan Restore.
Admin:
•	Dashboard.
•	Pemasukan.
•	Pengeluaran.
•	Laporan.
•	Mutasi Saldo.
•	Notifikasi.
•	Pengaturan Akun.
5.6 Bahasa dan Format
•	Bahasa antarmuka: Indonesia.
•	Mata uang: Rupiah (IDR).
•	Format nominal: tanpa desimal.
•	Pemisah ribuan: titik.
•	Contoh: Rp1.500.000.
•	Format tanggal: DD/MM/YYYY.
•	Zona waktu dapat dikonfigurasi Owner.
________________________________________
6. Security & Akses Data
6.1 Role-Based Access Control
Aplikasi menggunakan dua role utama:
•	OWNER.
•	ADMIN.
Pengecekan akses wajib dilakukan pada backend/API untuk setiap operasi sensitif.
6.2 Kepemilikan Data
Setiap transaksi menyimpan informasi:
•	ID pembuat.
•	Waktu pembuatan.
•	ID pengguna terakhir yang mengubah.
•	Waktu perubahan terakhir.
Sistem menggunakan mekanisme optimistic locking atau version checking untuk mencegah konflik penyimpanan.
6.3 Audit Trail
Data audit bersifat append-only bagi pengguna aplikasi biasa. Admin tidak dapat mengubah atau menghapus catatan audit.
Penghapusan transaksi reguler dilakukan secara soft delete secara internal agar data historis dan jejak perubahan tetap dapat ditelusuri, meskipun transaksi tidak lagi ditampilkan dalam saldo dan laporan aktif.
6.4 Perlindungan Data Keuangan
•	Setiap perubahan saldo harus berasal dari transaksi yang tercatat.
•	Perhitungan saldo dilakukan secara konsisten di database.
•	Operasi transaksi dan mutasi saldo harus menggunakan database transaction.
•	Sistem harus mencegah pencatatan ganda.
•	Pengeditan transaksi harus memperbarui dampak saldo secara benar.
•	Restore database hanya dapat dilakukan Owner.
6.5 Retensi Data
•	Data transaksi keuangan: disimpan selama kebijakan usaha berlaku.
•	Audit log: disimpan sebagai riwayat permanen.
•	Arsip Excel fingerprint: disimpan sebagai arsip.
•	Foto bukti transaksi: dihapus otomatis setelah satu tahun.
•	Backup database: disimpan tanpa batas waktu selama kapasitas dan kebijakan penyimpanan memungkinkan.
6.6 Notifikasi Keamanan
Aktivitas keamanan yang relevan harus dapat dicatat dan dipantau, termasuk login gagal, perubahan akun, serta proses pemulihan data.
________________________________________
7. Tech Stack
7.1 Arsitektur Utama
BUKU-IN menggunakan arsitektur monorepo berbasis TurboRepo.
Teknologi	Peran
TurboRepo	Monorepo dan workspace management
Next.js	Frontend dan web application
Prisma	ORM dan database schema management
Hono	Backend API
TanStack Query	Server-state dan data fetching
Better Auth	Authentication dan session management
Tailwind CSS	Styling
shadcn/ui	UI components
Fumadocs	Dokumentasi teknis
next-intl	Internationalization infrastructure
Resend	Transactional email
React Email	Email templates
S3-compatible Storage	File storage
Vitest	Unit dan integration testing
Playwright	End-to-end testing
PostgreSQL	Database utama
Meskipun next-intl tersedia dalam stack, MVP hanya menyediakan Bahasa Indonesia.
7.2 Rekomendasi Struktur Monorepo
Struktur awal yang direkomendasikan:
buku-in/
├── apps/
│   ├── web/              # Next.js application
│   └── docs/             # Fumadocs
│
├── packages/
│   ├── api/              # Hono API
│   ├── db/               # Prisma schema dan database client
│   ├── auth/             # Better Auth configuration
│   ├── ui/               # Shared UI components
│   ├── email/            # React Email templates
│   ├── validators/       # Shared validation schemas
│   ├── types/            # Shared TypeScript types
│   └── config/           # Shared configurations
│
├── turbo.json
├── package.json
└── pnpm-workspace.yaml
Struktur dapat disesuaikan ketika implementasi dimulai, tetapi pemisahan tanggung jawab antarpaket harus dipertahankan.
7.3 Database
Menggunakan PostgreSQL sebagai database utama.
Prisma bertanggung jawab atas:
•	Definisi model.
•	Relasi antartabel.
•	Migration.
•	Query database.
•	Konsistensi struktur data.
Data utama meliputi:
•	Users.
•	Roles.
•	Transactions.
•	Shift Recaps.
•	Income Categories.
•	Expense Categories.
•	Balance Accounts.
•	Balance Movements.
•	Employees.
•	Attendance Imports.
•	Attendance Records.
•	Payroll Periods.
•	Payroll Items.
•	Payroll Payments.
•	Rent Settings History.
•	Notifications.
•	Audit Logs.
•	Login Histories.
•	Backup Records.
7.4 Infrastruktur Deployment
Rekomendasi layanan:
Komponen	Layanan
Hosting aplikasi	Railway
Database	Neon PostgreSQL
File storage	Cloudflare R2
Background jobs	Trigger.dev
Email	Resend
Template email	React Email
Backup database	PostgreSQL backup ke Cloudflare R2
Ketentuan Infrastruktur
•	Next.js dan Hono dijalankan pada lingkungan hosting cloud.
•	PostgreSQL menggunakan layanan managed database.
•	File Excel dan lampiran disimpan pada object storage kompatibel S3.
•	Scheduler menangani sewa otomatis, pengingat shift, dan pekerjaan terjadwal.
•	Backup database dilakukan setiap hari.
•	Kegagalan pekerjaan terjadwal harus tercatat dan dapat dipantau Owner.
•	Semua kredensial layanan disimpan sebagai secrets.
•	Semua komunikasi aplikasi menggunakan HTTPS.
Pemilihan layanan tersebut merupakan rekomendasi deployment awal dan dapat disesuaikan berdasarkan biaya serta kebutuhan produksi.
7.5 Testing
Vitest:
•	Perhitungan pemasukan.
•	Perhitungan pengeluaran.
•	Perhitungan saldo.
•	Perhitungan laba/rugi.
•	Perhitungan gaji.
•	Validasi impor Excel.
•	Aturan akses.
Playwright:
•	Login Owner dan Admin.
•	Pencatatan pemasukan.
•	Pencatatan pengeluaran.
•	Pengeditan transaksi.
•	Ekspor laporan.
•	Impor absensi.
•	Penggajian.
•	Pembayaran gaji.
•	Pembatasan akses.
•	Pengelolaan backup dan restore.
________________________________________
8. Yang Tidak Termasuk dalam MVP
Fitur berikut tidak menjadi bagian dari pengembangan MVP:
1.	Manajemen Stok Barang
Tidak ada pencatatan stok kertas, tinta, bahan baku, dan barang dagangan.
2.	Transaksi Per Pelanggan
Pemasukan shift dicatat dalam bentuk rekap total, bukan transaksi individual setiap pelanggan.
3.	Akun Login Karyawan
Karyawan tidak memiliki akun untuk mengakses aplikasi.
4.	Aplikasi Native Android dan iOS
MVP hanya berupa responsive web application.
5.	Integrasi Langsung Mesin Fingerprint
Absensi menggunakan impor file Excel, bukan koneksi langsung ke mesin.
6.	Penghitungan Stok dan Harga Pokok Penjualan (HPP)
Tidak tersedia modul inventaris maupun perhitungan HPP berbasis stok.
7.	Multi-Cabang
MVP hanya mendukung satu unit usaha.
8.	Pembayaran Gaji Cicilan
Pembayaran gaji dilakukan secara penuh dalam satu transaksi.
9.	Manajemen Proyek Terpisah
Bonus proyek dicatat secara manual tanpa modul proyek.
10.	Pencarian Transaksi Lanjutan
Pencarian kata kunci, berdasarkan Admin, shift, dan sumber dana belum tersedia pada MVP.
11.	Multi-Currency
Aplikasi hanya mendukung Rupiah (IDR).
12.	Multi-Language Interface
Antarmuka MVP hanya menggunakan Bahasa Indonesia.
________________________________________
PENUTUP
BUKU-IN dirancang sebagai sistem pengelolaan keuangan dan operasional internal usaha fotokopi dan percetakan.
Prioritas utama MVP adalah memastikan pencatatan keuangan berjalan akurat, saldo Cash dan Transfer selalu konsisten, laporan dapat dihasilkan dengan mudah, serta penggajian karyawan dapat dikelola secara terstruktur.
Seluruh fitur harus dibangun dengan memperhatikan keamanan data, pembatasan hak akses, konsistensi database, dan kemampuan sistem untuk berkembang pada tahap berikutnya.

