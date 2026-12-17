# SupplierHub — Pencarian & Perbandingan Supplier Bahan Baku untuk UMKM

Aplikasi web full-stack untuk membantu UMKM mencari supplier/grosir bahan baku, membandingkan penawaran,
dan mengirim permintaan penawaran harga (RFQ).

Judul proyek RPL: **Platform Pencarian dan Perbandingan Supplier Bahan Baku bagi Pelaku UMKM**.

## Stack

* Next.js 16 (App Router) — halaman React + REST API (Route Handlers) dalam satu proyek
* TypeScript, Tailwind CSS 4, lucide-react
* Prisma 7 + PostgreSQL (Supabase, driver adapter `pg`)
* Vitest untuk acceptance test & unit test
* Hosting Vercel, deploy otomatis lewat GitHub Actions (lint → typecheck → test → build → deploy)

## Live

| Branch | Peran | URL |
| ------ | ----- | --- |
| `v1.0` | Production | <https://supplierhub-delta.vercel.app> |
| `v1.0_dev` | Perbaikan bug & testing | <https://supplierhub-v1-0-dev.vercel.app> |
| `v1.1` | Fitur versi berikutnya | <https://supplierhub-v1-1.vercel.app> |

Struktur folder beserta alasannya: [ARCHITECTURE.md § 9](ARCHITECTURE.md#9-struktur-folder--alasannya).

## Fitur MVP

Alur pengadaan UMKM: **cari → bandingkan → estimasi biaya → minta penawaran → pantau status**.

| User story | Halaman | API / modul | Unit test |
| ---------- | ------- | ----------- | --------- |
| US1. Mencari & memfilter supplier | `/`, `/suppliers`, `/suppliers/[id]` | `GET /api/suppliers`, `GET /api/suppliers/:id` | `tests/acceptance/supplier-search.test.ts` |
| US2. Membandingkan supplier (maks. 3) | `/compare?ids=` | `src/lib/compare.ts` | `tests/acceptance/compare.test.ts` |
| US3. Estimasi biaya pembelian + ongkir | `/suppliers/[id]` | `src/lib/cost-estimate.ts` | `tests/acceptance/cost-estimate.test.ts` |
| US4. Permintaan penawaran (RFQ) | form di `/suppliers/[id]` | `POST /api/quote-requests` | `tests/acceptance/quote-request.test.ts` |
| US5. Status RFQ (balas, terima, tolak, batal) | `/permintaan` | `GET/PATCH /api/quote-requests/:id` | `tests/acceptance/quote-status.test.ts` |
| US6. Login admin & pengguna (v1.1) | `/masuk`, `/daftar`, `/admin` | `/api/auth/*`, `GET /api/admin/users` | `tests/acceptance/auth.test.ts` |

### Akun demo (v1.1)

| Peran | Email | Password | Bisa apa |
| ----- | ----- | -------- | -------- |
| Admin | `admin@supplierhub.id` | `Admin#2026` | Panel `/admin`, melihat **semua** permintaan, membalas permintaan dengan harga |
| Pengguna UMKM | `sari@umkm.id` | `Sari#2026` | Mengirim RFQ, melihat RFQ **miliknya**, menerima/menolak/membatalkan |
| Pengguna UMKM | `budi@umkm.id` | `Budi#2026` | Sama seperti Sari; dipakai untuk menunjukkan data antar-pengguna terpisah |

Akun demo dibuat oleh `npm run db:seed-users` (aman dijalankan berulang, tidak menghapus data lain).
Pengguna baru bisa mendaftar sendiri di `/daftar` (selalu sebagai Pengguna UMKM; admin hanya dari seed).

Detail acceptance criteria dan status pengujian: [checklist_mvp.md](checklist_mvp.md).

## Tampilan

Screenshot versi production (<https://supplierhub-delta.vercel.app>), 8 Desember 2026. Semua file ada di
[docs/screenshots/](docs/screenshots/) dalam ukuran desktop (1440 px) dan mobile (390 px).

### Beranda

![Beranda](docs/screenshots/01-beranda-desktop.png)

### US1 — Cari & filter supplier (`/suppliers?query=gula&category=Bahan Pangan`)

![Cari dan filter supplier](docs/screenshots/03-cari-filter-desktop.png)

### US3 & US4 — Detail supplier, estimasi biaya, form RFQ (`/suppliers/s04`)

![Detail supplier](docs/screenshots/04-detail-supplier-desktop.png)

### US2 — Bandingkan 3 supplier (`/compare?ids=s04,s01,s09`)

![Bandingkan supplier](docs/screenshots/06-bandingkan-3-supplier-desktop.png)

### US5 — Daftar permintaan penawaran & status (`/permintaan`)

![Daftar permintaan RFQ](docs/screenshots/07-permintaan-rfq-desktop.png)

### Tampilan mobile

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-beranda-mobile.png" width="200" alt="Beranda (mobile)"><br>Beranda</td>
    <td align="center"><img src="docs/screenshots/03-cari-filter-mobile.png" width="200" alt="Cari supplier (mobile)"><br>Cari supplier</td>
    <td align="center"><img src="docs/screenshots/04-detail-supplier-mobile.png" width="200" alt="Detail supplier (mobile)"><br>Detail supplier</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/06-bandingkan-3-supplier-mobile.png" width="200" alt="Bandingkan (mobile)"><br>Bandingkan</td>
    <td align="center"><img src="docs/screenshots/07-permintaan-rfq-mobile.png" width="200" alt="Permintaan RFQ (mobile)"><br>Permintaan RFQ</td>
    <td align="center"><img src="docs/screenshots/09-halaman-404-mobile.png" width="200" alt="Halaman 404 (mobile)"><br>Halaman 404</td>
  </tr>
</table>

<details>
<summary>Screenshot desktop lainnya</summary>

**Daftar supplier** (`/suppliers`)

![Daftar supplier](docs/screenshots/02-daftar-supplier-desktop.png)

**Bandingkan, sebelum memilih supplier** (`/compare`)

![Bandingkan kosong](docs/screenshots/05-bandingkan-kosong-desktop.png)

**Permintaan per supplier** (`/permintaan?supplier=s04`)

![Permintaan per supplier](docs/screenshots/08-permintaan-per-supplier-desktop.png)

**Halaman 404**

![Halaman 404](docs/screenshots/09-halaman-404-desktop.png)

</details>

## Menjalankan

Prasyarat: Node.js 20+ (diuji dengan Node 24), npm, dan connection string PostgreSQL (Supabase). Tidak perlu Docker.

```bash
npm install                 # juga menjalankan `prisma generate`
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env — lalu isi URL Supabase
npm run db:setup            # terapkan migrasi ke PostgreSQL + isi data contoh
npm run dev                 # http://localhost:3000
```

Perintah lain:

```bash
npm test                    # semua test Vitest (memakai schema database `test` terpisah)
npm run lint
npm run build && npm start  # build & jalankan mode produksi
npm run db:seed             # reset isi database ke data contoh
npm run db:migrate          # buat migrasi baru setelah mengubah prisma/schema.prisma
npx prisma studio           # lihat isi database di browser
```

> Setelah mengubah `schema.prisma` dan menjalankan migrasi/generate, **restart `npm run dev`**.
> Dev server menyimpan instance PrismaClient lama sehingga model baru belum dikenali.

## Dokumentasi

* [HowToRun.md](HowToRun.md) — petunjuk lengkap menjalankan aplikasi, test, dan skenario demo
* [checklist_mvp.md](checklist_mvp.md) — checklist fitur MVP + status unit test
* [demo.mp4](demo.mp4) — video demo alur lengkap
* [docs/screenshots/](docs/screenshots/) — screenshot semua halaman (desktop & mobile)

* [ARCHITECTURE.md](ARCHITECTURE.md) — arsitektur, model data, API, alur data
* [docs/LAPORAN-P5.md](docs/LAPORAN-P5.md) — proses Brief → Plan → Build → Verify → Commit per fitur
* [docs/evidence/](docs/evidence/) — bukti verifikasi (log request API)
