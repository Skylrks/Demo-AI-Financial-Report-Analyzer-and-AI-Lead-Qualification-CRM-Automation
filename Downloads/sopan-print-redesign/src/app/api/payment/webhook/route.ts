import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeOrder } from "@/lib/sopan/serialize"

// POST /api/payment/webhook — simulated Midtrans webhook
// In production, Midtrans calls this. In demo, the "Simulasi Pembayaran Berhasil"
// button on the payment page triggers this to mark the order as paid.
// Body: { order_number: string, transaction_status?: string }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const orderNumber = body.order_number || body.order_id
    const transactionStatus = body.transaction_status || "settlement"

    if (!orderNumber) {
      return NextResponse.json({ error: "order_number wajib diisi" }, { status: 400 })
    }

    const order = await db.order.findFirst({
      where: {
        OR: [
          { orderNumber },
          { midtransOrderId: orderNumber },
        ],
      },
    })
    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 })
    }

    let paymentStatus = "pending"
    let orderStatus: string | undefined
    let paidAt: string | undefined

    if (
      transactionStatus === "capture" ||
      transactionStatus === "settlement"
    ) {
      paymentStatus = "paid"
      orderStatus = "confirmed"
      paidAt = new Date().toISOString()
    } else if (["cancel", "deny", "expire"].includes(transactionStatus)) {
      paymentStatus = "expired"
    }

    const updateData: any = { paymentStatus }
    if (orderStatus) updateData.status = orderStatus
    if (paidAt) updateData.paidAt = paidAt

    const updated = await db.order.update({
      where: { id: order.id },
      data: updateData,
    })

    // Add status history if status changed to confirmed
    if (orderStatus && order.status !== orderStatus) {
      await db.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: orderStatus,
          note: "Pembayaran QRIS dikonfirmasi",
        },
      })
    }

    const fullOrder = await db.order.findUnique({
      where: { id: order.id },
      include: {
        statusHistory: { orderBy: { createdAt: "asc" } },
        uploads: true,
        product: true,
      },
    })

    // Log email confirmation (Resend simulation)
    console.log(
      `[EMAIL] Konfirmasi pesanan #${order.orderNumber} dikirim ke ${order.customerEmail || order.customerPhone}`
    )

    return NextResponse.json({
      status: "ok",
      order: serializeOrder(fullOrder),
    })
  } catch (e: any) {
    console.error("POST /api/payment/webhook error:", e)
    return NextResponse.json({ error: "Gagal memproses webhook" }, { status: 500 })
  }
}
