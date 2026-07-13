import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/sopan/auth"

// PUT /api/testimonials/[id]/approve — toggle approval (admin)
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
    const isApproved = Boolean(body.isApproved)
    const updated = await db.testimonial.update({
      where: { id },
      data: { isApproved },
    })
    return NextResponse.json({ testimonial: updated })
  } catch (e: any) {
    console.error("PUT /api/testimonials/[id]/approve error:", e)
    return NextResponse.json({ error: "Gagal memperbarui testimoni" }, { status: 500 })
  }
}

// DELETE /api/testimonials/[id] — delete (admin)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 401 })
    }
    const { id } = await params
    await db.testimonial.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    console.error("DELETE /api/testimonials/[id] error:", e)
    return NextResponse.json({ error: "Gagal menghapus testimoni" }, { status: 500 })
  }
}
