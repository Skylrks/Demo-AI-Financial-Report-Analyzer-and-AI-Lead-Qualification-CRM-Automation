import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/sopan/auth"

// GET /api/admin/stats — dashboard statistics (admin only)
export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 401 })
    }

    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const [
      todayCount,
      monthCount,
      unpaidCount,
      processingCount,
      monthRevenue,
      recentOrders,
      chartDataRaw,
    ] = await Promise.all([
      db.order.count({ where: { createdAt: { gte: startOfDay } } }),
      db.order.count({ where: { createdAt: { gte: startOfMonth } } }),
      db.order.count({ where: { paymentStatus: "pending" } }),
      db.order.count({
        where: { status: { in: ["confirmed", "designing", "printing", "shipping"] } },
      }),
      db.order.aggregate({
        where: {
          paymentStatus: "paid",
          createdAt: { gte: startOfMonth },
        },
        _sum: { totalAmount: true },
      }),
      db.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
      }),
      db.order.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true, totalAmount: true, paymentStatus: true },
      }),
    ])

    // Build chart data: orders per day for last 30 days
    const chartMap = new Map<string, { count: number; revenue: number }>()
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
      const key = d.toISOString().slice(0, 10)
      chartMap.set(key, { count: 0, revenue: 0 })
    }
    for (const o of chartDataRaw) {
      const key = o.createdAt.toISOString().slice(0, 10)
      if (chartMap.has(key)) {
        const cur = chartMap.get(key)!
        cur.count += 1
        if (o.paymentStatus === "paid") cur.revenue += o.totalAmount
      }
    }
    const chartData = Array.from(chartMap.entries()).map(([date, v]) => ({
      date,
      label: new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
      orders: v.count,
      revenue: v.revenue,
    }))

    return NextResponse.json({
      stats: {
        todayCount,
        monthCount,
        unpaidCount,
        processingCount,
        monthRevenue: monthRevenue._sum.totalAmount || 0,
      },
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        productName: o.productName,
        quantity: o.quantity,
        totalAmount: o.totalAmount,
        status: o.status,
        paymentStatus: o.paymentStatus,
        createdAt: o.createdAt?.toISOString?.() ?? o.createdAt,
      })),
      chartData,
    })
  } catch (e: any) {
    console.error("GET /api/admin/stats error:", e)
    return NextResponse.json({ error: "Gagal memuat statistik" }, { status: 500 })
  }
}
