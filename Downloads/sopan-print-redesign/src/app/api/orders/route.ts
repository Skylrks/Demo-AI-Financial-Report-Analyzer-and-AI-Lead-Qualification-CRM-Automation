import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeOrder } from "@/lib/sopan/serialize"
import { generateOrderNumber, calculateSubtotal } from "@/lib/utils"

// POST /api/orders — create a new order (public)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      productId,
      productName,
      quantity,
      pricePer100,
      bridesDetails,
      shippingDetails,
      customerInfo,
      shippingCost,
    } = body

    // Validasi minimal
    if (
      !productName ||
      !quantity ||
      quantity < 50 ||
      !bridesDetails ||
      !shippingDetails ||
      !customerInfo
    ) {
      return NextResponse.json(
        { error: "Data pesanan tidak lengkap" },
        { status: 400 }
      )
    }
    if (!bridesDetails.brideName || !bridesDetails.groomName) {
      return NextResponse.json(
        { error: "Data pengantin wajib diisi" },
        { status: 400 }
      )
    }
    if (!shippingDetails.recipientName || !shippingDetails.shippingAddress) {
      return NextResponse.json(
        { error: "Data pengiriman wajib diisi" },
        { status: 400 }
      )
    }

    // Generate order number
    const today = new Date()
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000)
    const todayCount = await db.order.count({
      where: { createdAt: { gte: startOfDay, lt: endOfDay } },
    })
    const orderNumber = generateOrderNumber(todayCount + 1)

    const qty = Number(quantity)
    const pPer100 = Number(pricePer100)
    const subtotal = calculateSubtotal(pPer100, qty)
    const shipCost = Number(shippingCost || 0)
    const totalAmount = subtotal + shipCost

    const order = await db.order.create({
      data: {
        orderNumber,
        customerName: customerInfo.customerName,
        customerPhone: customerInfo.customerPhone,
        customerEmail: customerInfo.customerEmail || null,
        brideName: bridesDetails.brideName,
        groomName: bridesDetails.groomName,
        weddingDate: bridesDetails.weddingDate,
        weddingTime: bridesDetails.weddingTime,
        venueName: bridesDetails.venueName,
        venueAddress: bridesDetails.venueAddress,
        customNotes: bridesDetails.customNotes || null,
        productId: productId || null,
        productName,
        quantity: qty,
        pricePer100: pPer100,
        subtotal,
        shippingCost: shipCost,
        totalAmount,
        recipientName: shippingDetails.recipientName,
        recipientPhone: shippingDetails.recipientPhone,
        shippingAddress: shippingDetails.shippingAddress,
        city: shippingDetails.city,
        province: shippingDetails.province,
        postalCode: shippingDetails.postalCode,
        courier: shippingDetails.courier || null,
        paymentMethod: "QRIS",
        paymentStatus: "pending",
        status: "new",
        midtransOrderId: orderNumber,
      },
    })

    // Add initial status history
    await db.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status: "new",
        note: "Pesanan diterima, menunggu pembayaran",
      },
    })

    const fullOrder = await db.order.findUnique({
      where: { id: order.id },
      include: { statusHistory: true, uploads: true, product: true },
    })

    return NextResponse.json({ order: serializeOrder(fullOrder) }, { status: 201 })
  } catch (e: any) {
    console.error("POST /api/orders error:", e)
    return NextResponse.json(
      { error: "Gagal membuat pesanan: " + (e.message || "kesalahan server") },
      { status: 500 }
    )
  }
}

// GET /api/orders?id=xxx — get order by id (for payment page / track)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "ID pesanan wajib diisi" }, { status: 400 })
    }
    const order = await db.order.findUnique({
      where: { id },
      include: { statusHistory: { orderBy: { createdAt: "asc" } }, uploads: true, product: true },
    })
    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 })
    }
    return NextResponse.json({ order: serializeOrder(order) })
  } catch (e: any) {
    console.error("GET /api/orders error:", e)
    return NextResponse.json({ error: "Gagal memuat pesanan" }, { status: 500 })
  }
}
