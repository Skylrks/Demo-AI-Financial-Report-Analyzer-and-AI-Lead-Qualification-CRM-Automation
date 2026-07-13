import { z } from "zod"

export const bridesDetailsSchema = z.object({
  brideName: z.string().min(2, "Nama pengantin wanita wajib diisi"),
  groomName: z.string().min(2, "Nama pengantin pria wajib diisi"),
  weddingDate: z.string().min(1, "Tanggal akad/resepsi wajib diisi"),
  weddingTime: z.string().min(1, "Jam pelaksanaan wajib diisi"),
  venueName: z.string().min(2, "Nama tempat wajib diisi"),
  venueAddress: z.string().min(5, "Alamat tempat wajib diisi"),
  customNotes: z.string().optional().default(""),
})

export const shippingDetailsSchema = z.object({
  recipientName: z.string().min(2, "Nama penerima wajib diisi"),
  recipientPhone: z
    .string()
    .min(8, "Nomor HP penerima wajib diisi")
    .regex(/^[0-9+\-\s]+$/, "Format nomor HP tidak valid"),
  shippingAddress: z.string().min(5, "Alamat lengkap wajib diisi"),
  city: z.string().min(2, "Kota/Kabupaten wajib diisi"),
  province: z.string().min(2, "Provinsi wajib diisi"),
  postalCode: z
    .string()
    .min(4, "Kode pos wajib diisi")
    .regex(/^[0-9]+$/, "Kode pos harus berupa angka"),
  courier: z.string().min(1, "Pilih ekspedisi"),
})

export const customerInfoSchema = z.object({
  customerName: z.string().min(2, "Nama pemesan wajib diisi"),
  customerPhone: z
    .string()
    .min(8, "Nomor HP pemesan wajib diisi")
    .regex(/^[0-9+\-\s]+$/, "Format nomor HP tidak valid"),
  customerEmail: z
    .string()
    .email("Format email tidak valid")
    .optional()
    .or(z.literal("")),
})

export const orderSchema = z.object({
  productId: z.string().min(1),
  productName: z.string().min(1),
  quantity: z.number().int().min(50, "Minimal pesan 50 lembar"),
  pricePer100: z.number().int().min(0),
  subtotal: z.number().int().min(0),
  shippingCost: z.number().int().min(0),
  totalAmount: z.number().int().min(0),
  bridesDetails: bridesDetailsSchema,
  shippingDetails: shippingDetailsSchema,
  customerInfo: customerInfoSchema,
})

export const productFormSchema = z.object({
  name: z.string().min(2, "Nama produk wajib diisi"),
  slug: z.string().min(2, "Slug wajib diisi"),
  description: z.string().min(5, "Deskripsi wajib diisi"),
  pricePer100: z.number().int().min(1000, "Harga minimal Rp 1.000"),
  minQuantity: z.number().int().min(1, "Minimal order minimal 1"),
  images: z.array(z.string()).min(1, "Minimal 1 foto produk"),
  category: z.string().default("pernikahan"),
  badge: z.string().optional().nullable(),
  paperType: z.string().optional().nullable(),
  size: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
})

export const trackOrderSchema = z.object({
  orderNumber: z.string().min(1, "Nomor pesanan wajib diisi"),
  customerPhone: z
    .string()
    .min(4, "Nomor HP wajib diisi"),
})

export const adminLoginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
})

export const testimonialSchema = z.object({
  customerName: z.string().min(2, "Nama wajib diisi"),
  city: z.string().min(2, "Kota wajib diisi"),
  rating: z.number().int().min(1).max(5),
  review: z.string().min(10, "Ulasan minimal 10 karakter"),
})

export type BridesDetailsInput = z.infer<typeof bridesDetailsSchema>
export type ShippingDetailsInput = z.infer<typeof shippingDetailsSchema>
export type CustomerInfoInput = z.infer<typeof customerInfoSchema>
export type OrderInput = z.infer<typeof orderSchema>
export type ProductFormInput = z.infer<typeof productFormSchema>
export type TrackOrderInput = z.infer<typeof trackOrderSchema>
export type AdminLoginInput = z.infer<typeof adminLoginSchema>
export type TestimonialInput = z.infer<typeof testimonialSchema>
