import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeOrder } from "@/lib/sopan/serialize"

// POST /api/payment/confirm — manual "Saya Sudah Bayar" confirmation (public fallback)
// Body: { orderId: string }
// This records the user's claim that they paid. Admin still verifies.
export async function POST(req: NextRequest) {
  try {
    const { orderId } = await req.json()
    if (!orderId) {
      return NextResponse.json({ error: "ID pesanan wajib diisi" }, { status: 400 })
    }
    const order = await db.order.findUnique({ where: { id: orderId } })
    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 })
    }

    // Record the manual claim in admin notes
    const claimNote = `[${new Date().toISOString()}] Pelanggan menyatakan sudah melakukan pembayaran. Menunggu verifikasi admin.`
    await db.order.update({
      where: { id: orderId },
      data: {
        adminNotes: order.adminNotes
          ? `${order.adminNotes}\n${claimNote}`
          : claimNote,
      },
    })

    await db.orderStatusHistory.create({
      data: {
        orderId,
        status: order.status,
        note: "Pelanggan menyatakan sudah bayar (menunggu verifikasi)",
      },
    })

    const fullOrder = await db.order.findUnique({
      where: { id: orderId },
      include: {
        statusHistory: { orderBy: { createdAt: "asc" } },
        uploads: true,
        product: true,
      },
    })

    return NextResponse.json({ order: serializeOrder(fullOrder) })
  } catch (e: any) {
    console.error("POST /api/payment/confirm error:", e)
    return NextResponse.json({ error: "Gagal mengkonfirmasi pembayaran" }, { status: 500 })
  }
}
