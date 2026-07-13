import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

/** Format angka ke Rupiah, mis. 150000 -> "Rp 150.000" */
export function formatRupiah(value: number | string | null | undefined): string {
  const num = typeof value === "string" ? parseFloat(value) : value ?? 0
  if (isNaN(num)) return "Rp 0"
  return rupiahFormatter.format(num)
}

/** Format angka biasa dengan pemisah ribuan */
export function formatNumber(value: number | string | null | undefined): string {
  const num = typeof value === "string" ? parseFloat(value) : value ?? 0
  if (isNaN(num)) return "0"
  return new Intl.NumberFormat("id-ID").format(num)
}

/** Slugify nama produk */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

/** Generate nomor pesanan ORD-YYYYMMDD-XXXX */
export function generateOrderNumber(seq: number): string {
  const today = new Date()
  const yyyy = today.getFullYear()
  const mm = String(today.getMonth() + 1).padStart(2, "0")
  const dd = String(today.getDate()).padStart(2, "0")
  return `ORD-${yyyy}${mm}${dd}-${String(seq).padStart(4, "0")}`
}

/** Hitung subtotal berdasarkan harga per 100 lembar dan jumlah */
export function calculateSubtotal(pricePer100: number, quantity: number): number {
  return Math.round((pricePer100 / 100) * quantity)
}

/** Format tanggal Indonesia */
export function formatTanggal(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date
  if (isNaN(d.getTime())) return "-"
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d)
}

export function formatTanggalWaktu(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date
  if (isNaN(d.getTime())) return "-"
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d)
}

/** Sederhana hash password (demo only — bukan produksi) */
export function hashPassword(password: string): string {
  const salt = "sopan-print-2024"
  const combined = `${salt}:${password}`
  return Buffer.from(combined).toString("base64")
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash
}

/** Status pesanan label & warna */
export const ORDER_STATUS = {
  new: { label: "Pesanan Diterima", color: "bg-neutral-200 text-neutral-800" },
  confirmed: { label: "Pembayaran Dikonfirmasi", color: "bg-blue-100 text-blue-800" },
  designing: { label: "Sedang Didesain", color: "bg-purple-100 text-purple-800" },
  printing: { label: "Sedang Dicetak", color: "bg-amber-100 text-amber-800" },
  shipping: { label: "Dikirim", color: "bg-orange-100 text-orange-800" },
  delivered: { label: "Selesai", color: "bg-green-100 text-green-800" },
  cancelled: { label: "Dibatalkan", color: "bg-red-100 text-red-800" },
} as const

export type OrderStatusKey = keyof typeof ORDER_STATUS

export const ORDER_FLOW: OrderStatusKey[] = [
  "new",
  "confirmed",
  "designing",
  "printing",
  "shipping",
  "delivered",
]

export const PAYMENT_STATUS = {
  pending: { label: "Menunggu Pembayaran", color: "bg-amber-100 text-amber-800" },
  paid: { label: "Lunas", color: "bg-green-100 text-green-800" },
  expired: { label: "Kedaluwarsa", color: "bg-neutral-200 text-neutral-600" },
  refunded: { label: "Dikembalikan", color: "bg-red-100 text-red-800" },
} as const

export type PaymentStatusKey = keyof typeof PAYMENT_STATUS
