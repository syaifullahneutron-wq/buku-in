# Deploy produksi BUKU-IN

Checklist singkat untuk menjalankan aplikasi di server produksi (Vercel atau host Node lain).

## 1. Environment variable wajib

Isi di dashboard hosting, jangan commit `.env`:

| Variabel | Catatan |
| --- | --- |
| `DATABASE_URL` | Postgres produksi (pakai `sslmode=require` bila penyedia mewajibkannya) |
| `DIRECT_URL` | Koneksi langsung tanpa pooler, dipakai `prisma migrate` |
| `POSTGRES_PORT` | Port Postgres, mis. `5432` |
| `BETTER_AUTH_SECRET` | Minimal 32 karakter acak |
| `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SAAS_URL`, `NEXT_PUBLIC_MARKETING_URL`, `NEXT_PUBLIC_DOCS_URL` | URL publik, mis. `https://buku-in.app` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Tombol "Masuk dengan Google" di halaman sign-in |
| `RESEND_KEY`, `RESEND_EMAIL_DOMAIN` | Pengirim email OTP/magic link |
| `CRON_SECRET` | Rahasia endpoint `/api/cron/rent` |
| `ALLOW_PUBLIC_SIGNUP` | Kosong = tertutup di produksi; set `true` hanya jika pendaftaran publik memang dibuka |

Opsional: `SMTP_*` (pakai SMTP sendiri), `NEXT_PUBLIC_SENTRY_DSN` + `SENTRY_AUTH_TOKEN`, kunci payment gateway yang dipakai.

## 2. Urutan rilis

```bash
pnpm install --frozen-lockfile
pnpm prisma:generate
pnpm --filter @repo/database db:migrate:deploy
pnpm --filter @repo/database db:seed   # membuat Owner pertama dari SEED_EMAIL
pnpm build
```

`db:seed` hanya mengangkat akun `SEED_EMAIL` menjadi OWNER bila belum ada OWNER, jadi aman dijalankan berulang. Ganti dulu `SEED_EMAIL` ke email Owner asli dan pastikan akun itu sudah terdaftar.

## 3. Cron sewa harian

`apps/saas/vercel.json` sudah menjadwalkan `GET /api/cron/rent` tiap `0 17 * * *` UTC (00:00 WIB). Vercel mengirim header `Authorization: Bearer $CRON_SECRET` otomatis.

Di host lain, panggil endpoint yang sama dari cron sistem:

```bash
curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://<domain>/api/cron/rent
```

Endpoint idempotent (aman dipanggil berulang) dan membalas 503 bila `CRON_SECRET` belum diset.

## 4. Backup

- Harian: `pg_dump "$DIRECT_URL" -Fc -f buku-in-$(date +%F).dump`, simpan minimal 30 hari di storage terpisah.
- Snapshot otomatis di dalam aplikasi (tabel `Backup`, retensi 30 hari) ikut tersimpan di database yang sama, jadi `pg_dump` di atas adalah salinan luarnya. Untuk produksi, arahkan hasil `pg_dump` ke object storage/bucket, bukan disk server yang sama.
- Manual dari aplikasi: Owner → **Pengaturan → Ekspor Data (JSON)**. Isinya data bisnis (transaksi, kategori, karyawan, absensi, payroll, pengaturan), bukan akun/sesi.

## 5. Email

Verifikasi domain pengirim di Resend (SPF + DKIM), lalu set `RESEND_EMAIL_DOMAIN` ke alamat pengirim domain tersebut. Tanpa ini email OTP masuk spam atau ditolak.

## 6. Cek setelah rilis

1. `GET https://<domain>/api/status` → 200.
2. Login Owner lewat OTP email.
3. Catat satu pemasukan, buka **Laporan**, pastikan angka masuk dan CSV bisa diunduh.
4. Buka **Karyawan** dan **Penggajian** sebagai Owner; login sebagai Admin dan pastikan halaman itu hanya menampilkan pesan "Hanya Owner".
5. Jalankan `/api/cron/rent` manual sekali, pastikan membalas JSON tanpa error.
