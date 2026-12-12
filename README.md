# BUKU-IN

Pembukuan toko: pemasukan/pengeluaran, kategori, laporan harian & CSV, karyawan, absensi, penggajian, sewa harian otomatis, dan pengaturan usaha. Owner mengelola akun Admin lewat halaman Manajemen Admin.

## Menjalankan lokal

```bash
pnpm install
cp .env.example .env      # sekali, lalu sesuaikan
pnpm docker:up            # Postgres + Mailpit
pnpm --filter @repo/database db:migrate
pnpm --filter @repo/database db:seed
pnpm dev                  # http://localhost:3000
```

Login memakai OTP email; di lokal email tertangkap Mailpit (http://localhost:8025). Akun seed (`SEED_EMAIL`, default `me@example.com`) otomatis jadi OWNER.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `pnpm dev` | Jalankan semua app |
| `pnpm build` | Build produksi |
| `pnpm check` / `pnpm lint` / `pnpm test` | Typecheck, lint, unit test |
| `pnpm test:e2e` | Playwright (butuh `pnpm docker:up`) |

## Struktur

- `apps/saas` — aplikasi utama (dashboard keuangan)
- `apps/marketing`, `apps/docs` — situs publik dan dokumentasi
- `packages/api` — Hono API (`src/modules/`)
- `packages/database` — Prisma schema, migrasi, seed
- `packages/validations` — schema Zod bersama
- `packages/ui` — komponen antarmuka

## Produksi

Lihat [DEPLOY.md](./DEPLOY.md).
