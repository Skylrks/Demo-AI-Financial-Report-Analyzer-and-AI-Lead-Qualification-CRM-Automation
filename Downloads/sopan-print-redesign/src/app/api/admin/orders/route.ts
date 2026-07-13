import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeOrder } from "@/lib/sopan/serialize"
import { getAdminSession } from "@/lib/sopan/auth"

// GET /api/admin/orders — list all orders with filters (admin only)
// Query: status, payment, search, page, limit
export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const status = searchParams.get("status") || undefined
    const payment = searchParams.get("payment") || undefined
    const search = searchParams.get("search") || undefined
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")

    const where: any = {}
    if (status && status !== "all") where.status = status
    if (payment && payment !== "all") where.paymentStatus = payment
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
      ]
    }

    const [orders, total] = await Promise.all([
      db.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.order.count({ where }),
    ])

    return NextResponse.json({
      orders: orders.map(serializeOrder),
      total,
      page,
      limit,
    })
  } catch (e: any) {
    console.error("GET /api/admin/orders error:", e)
    return NextResponse.json({ error: "Gagal memuat pesanan" }, { status: 500 })
  }
}
