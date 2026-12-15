# Deploy produksi BUKU-IN

Checklist singkat untuk menjalankan aplikasi di server produksi (Vercel atau host Node lain).

## 1. Environment variable wajib

Isi di dashboard hosting, jangan commit `.env`:

| Variabel | Catatan |
| --- | --- |
| `DATABASE_URL` | Postgres produksi (pakai `sslmode=require` bila penyedia mewajibkannya) |
| `DIRECT_URL` | Koneksi langsung tanpa pooler, dipakai `prisma migrate` |
| `POSTGRES_PORT` | Port Postgres, mis. `5432` |
| `BETTER_AUTH_SECRET` | Minimal 32 karakter acak. `BETTER_AUTH_URL` = origin SaaS yang sama |
| `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SAAS_URL`, `NEXT_PUBLIC_MARKETING_URL`, `NEXT_PUBLIC_DOCS_URL` | URL publik, mis. `https://buku-in.app` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Tombol "Masuk dengan Google" di halaman sign-in |
| `RESEND_KEY`, `RESEND_EMAIL_DOMAIN` | Pengirim email OTP/magic link |
| `CRON_SECRET` | Rahasia endpoint `/api/cron/rent` (tanpa ini endpoint membalas 503) |
| `SEED_EMAIL` | Email akun yang diangkat jadi OWNER oleh `db:seed`. Wajib diganti; default `me@example.com` hanya untuk lokal |
| `BACKUP_DIR` | Folder salinan file backup di luar database (lihat bagian 4) |
| `ALLOW_PUBLIC_SIGNUP` | Kosong = tertutup di produksi; set `true` hanya jika pendaftaran publik memang dibuka |

Opsional: `SMTP_*` (pakai SMTP sendiri), `NEXT_PUBLIC_SENTRY_DSN` + `SENTRY_AUTH_TOKEN`, kunci payment gateway yang dipakai (`MAYAR_*` / `POLAR_*` / `MIDTRANS_*` / `DOKU_*` — isi hanya provider yang aktif di `packages/shared/src/features.ts`).

## 2. Urutan rilis

```bash
pnpm install --frozen-lockfile
pnpm prisma:generate
pnpm --filter @repo/database db:migrate:deploy
pnpm --filter @repo/database db:seed   # membuat Owner pertama dari SEED_EMAIL
pnpm build
```

`db:seed` hanya mengangkat akun `SEED_EMAIL` menjadi OWNER bila belum ada OWNER, jadi aman dijalankan berulang. **Urutannya penting**: daftarkan dulu akun Owner lewat halaman sign-in (atau buat lewat aplikasi), baru jalankan `db:seed`. Kalau akun `SEED_EMAIL` belum ada, seed akan error `Seed owner ... not found`.

## 3. Cron per jam

`apps/saas/vercel.json` menjadwalkan `GET /api/cron/rent` tiap `0 * * * *` (setiap jam, UTC). Nama endpoint historis — di dalamnya berjalan:

1. `syncRentCharges()` — pencatatan sewa harian + susulan tanggal yang terlewat (idempoten).
2. `createAutoBackups()` — backup otomatis, dijaga **sekali per hari** walau cron jalan tiap jam.
3. `sendShiftRecapReminders()` — pengingat rekap shift; tiap Owner diingatkan saat jam lokalnya (jam & offset diatur di Pengaturan) cocok dengan jam cron.
4. `pruneOldAttachments()` — lampiran bukti transaksi lebih dari satu tahun dikosongkan.

Semua langkah aman dipanggil berulang. Di host lain, panggil endpoint yang sama dari cron sistem tiap jam:

```bash
curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://<domain>/api/cron/rent
```

Endpoint membalas 503 bila `CRON_SECRET` belum diset dan 401 bila header salah.

## 4. Backup

- Di dalam aplikasi: Owner → **Backup**. Setiap backup (manual maupun otomatis) menyimpan payload JSON di tabel `backup` **dan** menulis file `.json` ke folder `BACKUP_DIR`. Di produksi arahkan `BACKUP_DIR` ke volume yang ter-mount, bukan disk sementara serverless.
- Retensi: tidak ada pemangkasan otomatis (sesuai PRD 5.E). Backup lama dibiarkan sampai dihapus manual, jadi ukurannya perlu dipantau.
- Salinan luar database: tetap lakukan `pg_dump "$DIRECT_URL" -Fc -f buku-in-$(date +%F).dump` secara berkala dan simpan di storage/bucket terpisah. Ini satu-satunya salinan yang selamat kalau database rusak total.
- Restore dari aplikasi memakai konfirmasi: sistem membuat safety backup dulu, menimpa data, lalu mencatat audit log.
- Ekspor manual JSON (data bisnis, bukan akun/sesi) tersedia di halaman yang sama.

## 5. Email

Verifikasi domain pengirim di Resend (SPF + DKIM), lalu set `RESEND_EMAIL_DOMAIN` ke alamat pengirim domain tersebut. Tanpa ini email OTP/undangan masuk spam atau ditolak. Untuk lokal pakai Mailpit (`pnpm docker:up`, UI di `http://localhost:8025`).

## 6. Cek setelah rilis

1. `GET https://<domain>/api/status` → 200.
2. Login Owner lewat OTP email, pastikan email benar-benar masuk (bukan spam).
3. Catat satu pemasukan, buka **Laporan**, pastikan angka masuk dan ekspor Excel bisa diunduh. PDF memakai dialog print browser ("Save as PDF").
4. Buka **Karyawan** dan **Penggajian** sebagai Owner; login sebagai Admin dan pastikan halaman Owner-only (`/karyawan`, `/absensi`, `/penggajian`, `/kategori`, `/backup`, `/pengaturan`, `/manajemen-admin`, `/audit-log`) dialihkan ke `/dashboard`, dan API-nya membalas 403.
5. Jalankan `/api/cron/rent` manual sekali, pastikan membalas JSON berisi `backups`, `reminders`, dan `prunedAttachments` tanpa error.
6. Buat satu backup manual, pastikan file `.json` muncul di `BACKUP_DIR`.
