import type { Product } from "@/types"

/** Parse product from DB (images stored as JSON string) into clean object */
export function serializeProduct(p: any): Product {
  let images: string[] = []
  try {
    images = JSON.parse(p.images || "[]")
    if (!Array.isArray(images)) images = []
  } catch {
    images = []
  }
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    pricePer100: p.pricePer100,
    minQuantity: p.minQuantity,
    images,
    category: p.category,
    badge: p.badge,
    isActive: p.isActive,
    sortOrder: p.sortOrder,
    paperType: p.paperType,
    size: p.size,
    createdAt: p.createdAt?.toISOString?.() ?? p.createdAt,
    updatedAt: p.updatedAt?.toISOString?.() ?? p.updatedAt,
  }
}

export function serializeOrder(o: any) {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    customerEmail: o.customerEmail,
    brideName: o.brideName,
    groomName: o.groomName,
    weddingDate: o.weddingDate,
    weddingTime: o.weddingTime,
    venueName: o.venueName,
    venueAddress: o.venueAddress,
    customNotes: o.customNotes,
    productId: o.productId,
    productName: o.productName,
    quantity: o.quantity,
    pricePer100: o.pricePer100,
    subtotal: o.subtotal,
    shippingCost: o.shippingCost,
    totalAmount: o.totalAmount,
    recipientName: o.recipientName,
    recipientPhone: o.recipientPhone,
    shippingAddress: o.shippingAddress,
    city: o.city,
    province: o.province,
    postalCode: o.postalCode,
    courier: o.courier,
    trackingNumber: o.trackingNumber,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    paymentProofUrl: o.paymentProofUrl,
    midtransOrderId: o.midtransOrderId,
    paidAt: o.paidAt?.toISOString?.() ?? o.paidAt,
    status: o.status,
    adminNotes: o.adminNotes,
    createdAt: o.createdAt?.toISOString?.() ?? o.createdAt,
    updatedAt: o.updatedAt?.toISOString?.() ?? o.updatedAt,
    statusHistory: o.statusHistory?.map((s: any) => ({
      id: s.id,
      orderId: s.orderId,
      status: s.status,
      note: s.note,
      createdAt: s.createdAt?.toISOString?.() ?? s.createdAt,
    })),
    uploads: o.uploads?.map((u: any) => ({
      id: u.id,
      orderId: u.orderId,
      fileUrl: u.fileUrl,
      fileType: u.fileType,
      caption: u.caption,
      createdAt: u.createdAt?.toISOString?.() ?? u.createdAt,
    })),
    product: o.product ? serializeProduct(o.product) : null,
  }
}
