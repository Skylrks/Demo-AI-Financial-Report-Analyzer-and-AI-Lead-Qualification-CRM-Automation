// Tipe bersama untuk Sopan Print

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  pricePer100: number
  minQuantity: number
  images: string[]
  category: string
  badge: string | null
  isActive: boolean
  sortOrder: number
  paperType: string | null
  size: string | null
  createdAt: string
  updatedAt: string
}

export interface BridesDetails {
  brideName: string
  groomName: string
  weddingDate: string
  weddingTime: string
  venueName: string
  venueAddress: string
  customNotes: string
}

export interface UploadedFileRef {
  name: string
  url: string
  fileType: string
  caption?: string
}

export interface ShippingDetails {
  recipientName: string
  recipientPhone: string
  shippingAddress: string
  city: string
  province: string
  postalCode: string
  courier: string
}

export interface CustomerInfo {
  customerName: string
  customerPhone: string
  customerEmail: string
}

export interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  customerEmail: string | null
  brideName: string
  groomName: string
  weddingDate: string
  weddingTime: string
  venueName: string
  venueAddress: string
  customNotes: string | null
  productId: string | null
  productName: string
  quantity: number
  pricePer100: number
  subtotal: number
  shippingCost: number
  totalAmount: number
  recipientName: string
  recipientPhone: string
  shippingAddress: string
  city: string
  province: string
  postalCode: string
  courier: string | null
  trackingNumber: string | null
  paymentMethod: string
  paymentStatus: string
  paymentProofUrl: string | null
  midtransOrderId: string | null
  paidAt: string | null
  status: string
  adminNotes: string | null
  createdAt: string
  updatedAt: string
  statusHistory?: OrderStatusHistory[]
  uploads?: OrderUpload[]
  product?: Product | null
}

export interface OrderStatusHistory {
  id: string
  orderId: string
  status: string
  note: string | null
  createdAt: string
}

export interface OrderUpload {
  id: string
  orderId: string
  fileUrl: string
  fileType: string | null
  caption: string | null
  createdAt: string
}

export interface Testimonial {
  id: string
  customerName: string
  city: string
  orderId: string | null
  rating: number
  review: string
  photoUrl: string | null
  isApproved: boolean
  createdAt: string
}

export interface Setting {
  key: string
  value: string | null
}

export type SettingsMap = Record<string, string>

// SPA view routing
export type ViewName =
  | "home"
  | "katalog"
  | "produk"
  | "checkout"
  | "pembayaran"
  | "lacak"
  | "pesanan"
  | "tentang"
  | "kontak"
  | "admin-login"
  | "admin-dashboard"
  | "admin-pesanan"
  | "admin-pesanan-detail"
  | "admin-produk"
  | "admin-produk-baru"
  | "admin-produk-edit"
  | "admin-testimoni"
  | "admin-pengaturan"

export interface ViewState {
  view: ViewName
  slug?: string
  orderId?: string
  category?: string
}
