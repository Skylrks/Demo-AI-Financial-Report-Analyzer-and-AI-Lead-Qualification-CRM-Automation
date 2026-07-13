# Sopan Print — Marketplace Cetak Undangan Pernikahan

**Tagline:** _Cetak Kenangan, Kirim Kebahagiaan_
**Lokasi bisnis:** Bulukumba, Sulawesi Selatan

Production-grade web application untuk marketplace cetak undangan pernikahan single-vendor.
Pelanggan memesan undangan fisik yang dikirim ke rumah, pembayaran via QRIS Bank Mandiri.

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Framework | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui (New York) |
| Database | Prisma ORM + SQLite |
| State/Cart | Zustand (persisted to localStorage) |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Icons | Lucide React |
| Fonts | Cormorant Garamond (display) + Inter (body) |

## Design System

- **Filosofi:** Minimalis elegan, putih dominan, aksen hitam tegas, gold (#C9A96E) premium
- **Border-radius:** `rounded-none` (sharp corners) untuk kesan tegas & premium
- **Typography:** Cormorant Garamond untuk heading, Inter untuk body, label uppercase tracking 0.08em

## Struktur Folder

```
src/
├── app/
│   ├── page.tsx                 # SPA router (hash-based) — semua view di /#
│   ├── layout.tsx               # Root layout + fonts
│   ├── globals.css              # Design system (palette, fonts, utilities)
│   └── api/                     # API routes (products, orders, payment, auth, dll)
├── components/
│   ├── store/                   # Header, Footer, ProductCard, StatusBadge, WhatsAppButton
│   ├── admin/                   # AdminSidebar, AdminShell
│   └── views/                   # Semua view (Home, Catalog, ProductDetail, Checkout, dll)
├── hooks/
│   ├── useCart.ts               # Zustand cart store (persisted)
│   ├── useView.ts               # SPA view router (hash-based)
│   ├── useAdminAuth.ts          # Admin session state
│   └── useSettings.ts           # Global settings fetcher
├── lib/
│   ├── db.ts                    # Prisma client
│   ├── utils.ts                 # formatRupiah, ORDER_STATUS, slugify, dll
│   ├── validations.ts           # Zod schemas
│   └── sopan/
│       ├── auth.ts              # Admin session (cookie-based)
│       └── serialize.ts         # DB → API serialization
└── types/index.ts               # TypeScript types
```

## Cara Menjalankan

```bash
# 1. Install dependencies
bun install

# 2. Setup database (schema + seed)
bun run db:push
bun prisma/seed.ts

# 3. Jalankan dev server
bun run dev
# → buka http://localhost:3000
```

## Akun Admin (Demo)

- **Email:** `admin@sopanprint.id`
- **Password:** `sopan123`
- URL: `/#/admin/login`

## Fitur Utama

### Customer-Facing
- Homepage: hero + featured products + cara pesan + testimoni + CTA
- Katalog dengan filter & sort
- Detail produk + form pemesanan (spesifikasi, data pengantin, upload referensi)
- Checkout dengan form data pemesan + pengiriman + ekspedisi
- Halaman pembayaran QRIS + countdown 24 jam + simulasi pembayaran
- Lacak pesanan dengan timeline status
- Halaman Tentang & Kontak
- WhatsApp floating button

### Admin Panel
- Login (cookie-based session)
- Dashboard: stats cards + chart 30 hari + pesanan terbaru
- Daftar pesanan dengan filter status/pembayaran + search
- Detail pesanan: update status, no. resi, catatan admin, riwayat status
- Manajemen produk (CRUD) + upload foto + toggle aktif
- Manajemen testimoni (approve/delete)
- Pengaturan toko (WhatsApp, bank, QRIS, ongkir, SEO)

## Alur Pemesanan Lengkap

1. Pelanggan browse `/katalog` → pilih produk
2. Isi form di `/produk/[slug]` (data pengantin, jumlah, upload) → lanjut checkout
3. Isi data pengiriman di `/checkout` → buat pesanan (POST `/api/orders`)
4. Redirect ke `/pembayaran/[orderId]` → scan QRIS atau transfer manual
5. Klik "Simulasi: Pembayaran Diterima" untuk demo (atau Midtrans webhook di produksi)
6. Status berubah jadi `paid` → order status `confirmed`
7. Admin lihat di `/admin/pesanan` → proses desain → cetak → kirim (update status + no. resi)
8. Pelanggan lacak di `/lacak` dengan nomor pesanan + HP

## Status Pesanan

`new → confirmed → designing → printing → shipping → delivered`
(sertifikat `cancelled` tersedia)

## Catatan Produksi

Pada deployment produksi, ganti simulasi QRIS dengan integrasi Midtrans asli:
- `src/app/api/payment/create/route.ts` → gunakan `midtrans-client` Snap
- `src/app/api/payment/webhook/route.ts` → verifikasi signature Midtrans
- Tambahkan `MIDTRANS_SERVER_KEY` & `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` di env
- Ganti auth admin sederhana dengan Supabase Auth / NextAuth bila perlu

## Lisensi

© Sopan Print. Dibuat dengan dedikasi di Bulukumba, Sulawesi Selatan.
