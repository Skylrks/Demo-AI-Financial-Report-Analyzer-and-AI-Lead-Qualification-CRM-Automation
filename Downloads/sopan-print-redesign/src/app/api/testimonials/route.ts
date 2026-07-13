import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// GET /api/testimonials — list approved testimonials (public)
// GET /api/testimonials?admin=1 — list ALL (admin)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const adminMode = searchParams.get("admin") === "1"
    const where = adminMode ? {} : { isApproved: true }
    const testimonials = await db.testimonial.findMany({
      where,
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json({
      testimonials: testimonials.map((t) => ({
        id: t.id,
        customerName: t.customerName,
        city: t.city,
        orderId: t.orderId,
        rating: t.rating,
        review: t.review,
        photoUrl: t.photoUrl,
        isApproved: t.isApproved,
        createdAt: t.createdAt?.toISOString?.() ?? t.createdAt,
      })),
    })
  } catch (e: any) {
    console.error("GET /api/testimonials error:", e)
    return NextResponse.json({ error: "Gagal memuat testimoni" }, { status: 500 })
  }
}

// POST /api/testimonials — submit a testimonial (public)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { customerName, city, rating, review } = body
    if (!customerName || !city || !review) {
      return NextResponse.json(
        { error: "Nama, kota, dan ulasan wajib diisi" },
        { status: 400 }
      )
    }
    const testimonial = await db.testimonial.create({
      data: {
        customerName,
        city,
        rating: Number(rating) || 5,
        review,
        isApproved: false,
      },
    })
    return NextResponse.json({ testimonial }, { status: 201 })
  } catch (e: any) {
    console.error("POST /api/testimonials error:", e)
    return NextResponse.json({ error: "Gagal mengirim testimoni" }, { status: 500 })
  }
}
