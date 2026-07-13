import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeOrder } from "@/lib/sopan/serialize"

// POST /api/payment/create — create/simulate QRIS payment
// Body: { orderId: string }
// Returns: { order, qrisImageUrl, bankInfo, expiresAt }
export async function POST(req: NextRequest) {
  try {
    const { orderId } = await req.json()
    if (!orderId) {
      return NextResponse.json({ error: "ID pesanan wajib diisi" }, { status: 400 })
    }

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { product: true },
    })
    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 })
    }

    // If already paid, return success state
    if (order.paymentStatus === "paid") {
      return NextResponse.json({
        order: serializeOrder(order),
        alreadyPaid: true,
      })
    }

    // Ambil info bank & QRIS dari settings
    const settings = await db.setting.findMany()
    const settingsMap: Record<string, string> = {}
    for (const s of settings) settingsMap[s.key] = s.value || ""

    // Set midtransOrderId jika belum ada
    if (!order.midtransOrderId) {
      await db.order.update({
        where: { id: orderId },
        data: { midtransOrderId: order.orderNumber },
      })
    }

    // Expiry 24 jam dari sekarang
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

    return NextResponse.json({
      order: serializeOrder(order),
      qrisImageUrl: settingsMap.qris_image_url || "/products/qris.png",
      bank: {
        name: settingsMap.bank_name || "Bank Mandiri",
        accountNumber: settingsMap.account_number || "",
        accountName: settingsMap.account_name || "",
      },
      expiresAt,
      whatsapp: settingsMap.whatsapp_number || "",
    })
  } catch (e: any) {
    console.error("POST /api/payment/create error:", e)
    return NextResponse.json({ error: "Gagal membuat pembayaran" }, { status: 500 })
  }
}
