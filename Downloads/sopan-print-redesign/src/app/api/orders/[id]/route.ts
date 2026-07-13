import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeOrder } from "@/lib/sopan/serialize"
import { getAdminSession } from "@/lib/sopan/auth"
import { ORDER_FLOW } from "@/lib/utils"

// GET /api/orders/[id] — get order detail
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const order = await db.order.findUnique({
      where: { id },
      include: {
        statusHistory: { orderBy: { createdAt: "asc" } },
        uploads: true,
        product: true,
      },
    })
    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 })
    }
    return NextResponse.json({ order: serializeOrder(order) })
  } catch (e: any) {
    console.error("GET /api/orders/[id] error:", e)
    return NextResponse.json({ error: "Gagal memuat pesanan" }, { status: 500 })
  }
}

// PUT /api/orders/[id] — update order (admin: status, tracking, notes)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 401 })
    }
    const { id } = await params
    const body = await req.json()
    const { status, trackingNumber, adminNotes, paymentStatus } = body

    const existing = await db.order.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 })
    }

    const updateData: any = {}
    let statusChanged = false

    if (status && status !== existing.status) {
      // validasi status
      if (![...ORDER_FLOW, "cancelled"].includes(status)) {
        return NextResponse.json({ error: "Status tidak valid" }, { status: 400 })
      }
      updateData.status = status
      statusChanged = true
      if (status === "confirmed" && existing.paymentStatus !== "paid") {
        updateData.paymentStatus = "paid"
        updateData.paidAt = new Date().toISOString()
      }
    }

    if (paymentStatus && paymentStatus !== existing.paymentStatus) {
      updateData.paymentStatus = paymentStatus
      if (paymentStatus === "paid" && !existing.paidAt) {
        updateData.paidAt = new Date().toISOString()
      }
    }

    if (trackingNumber !== undefined) {
      updateData.trackingNumber = trackingNumber || null
    }
    if (adminNotes !== undefined) {
      updateData.adminNotes = adminNotes || null
    }

    const updated = await db.order.update({
      where: { id },
      data: updateData,
    })

    // record status history
    if (statusChanged) {
      await db.orderStatusHistory.create({
        data: {
          orderId: id,
          status: updateData.status,
          note: body.note || null,
        },
      })
    }

    const fullOrder = await db.order.findUnique({
      where: { id },
      include: {
        statusHistory: { orderBy: { createdAt: "asc" } },
        uploads: true,
        product: true,
      },
    })

    return NextResponse.json({ order: serializeOrder(fullOrder) })
  } catch (e: any) {
    console.error("PUT /api/orders/[id] error:", e)
    return NextResponse.json({ error: "Gagal memperbarui pesanan" }, { status: 500 })
  }
}
