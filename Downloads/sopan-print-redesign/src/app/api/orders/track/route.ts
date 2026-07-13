import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeOrder } from "@/lib/sopan/serialize"

// GET /api/orders/track?orderNumber=xxx&phone=xxx — track order by number + phone
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const orderNumber = searchParams.get("orderNumber")?.trim()
    const phone = searchParams.get("phone")?.trim()

    if (!orderNumber || !phone) {
      return NextResponse.json(
        { error: "Nomor pesanan dan nomor HP wajib diisi" },
        { status: 400 }
      )
    }

    // Normalize phone: keep digits only
    const phoneDigits = phone.replace(/[^0-9]/g, "")

    const order = await db.order.findFirst({
      where: { orderNumber },
      include: {
        statusHistory: { orderBy: { createdAt: "asc" } },
        uploads: true,
        product: true,
      },
    })

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan. Periksa kembali nomor pesanan Anda." },
        { status: 404 }
      )
    }

    // Verify phone matches (last 8 digits)
    const orderPhoneDigits = order.customerPhone.replace(/[^0-9]/g, "")
    const last8Order = orderPhoneDigits.slice(-8)
    const last8Input = phoneDigits.slice(-8)

    if (last8Order !== last8Input) {
      return NextResponse.json(
        { error: "Nomor HP tidak sesuai dengan pesanan ini." },
        { status: 403 }
      )
    }

    return NextResponse.json({ order: serializeOrder(order) })
  } catch (e: any) {
    console.error("GET /api/orders/track error:", e)
    return NextResponse.json({ error: "Gagal melacak pesanan" }, { status: 500 })
  }
}
