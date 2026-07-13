import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeProduct } from "@/lib/sopan/serialize"
import { getAdminSession } from "@/lib/sopan/auth"
import { slugify } from "@/lib/utils"

// PUT /api/products/[id] — update product (admin only)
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
    const {
      name,
      slug,
      description,
      pricePer100,
      minQuantity,
      images,
      category,
      badge,
      paperType,
      size,
      isActive,
      sortOrder,
    } = body

    const existing = await db.product.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 })
    }

    const finalSlug = slug ? slugify(slug) : existing.slug
    if (finalSlug !== existing.slug) {
      const slugConflict = await db.product.findUnique({ where: { slug: finalSlug } })
      if (slugConflict) {
        return NextResponse.json({ error: "Slug sudah digunakan" }, { status: 400 })
      }
    }

    const updated = await db.product.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        slug: finalSlug,
        description: description ?? existing.description,
        pricePer100: pricePer100 != null ? Number(pricePer100) : existing.pricePer100,
        minQuantity: minQuantity != null ? Number(minQuantity) : existing.minQuantity,
        images: images ? JSON.stringify(images) : existing.images,
        category: category ?? existing.category,
        badge: badge !== undefined ? badge || null : existing.badge,
        paperType: paperType !== undefined ? paperType || null : existing.paperType,
        size: size !== undefined ? size || null : existing.size,
        isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
        sortOrder: sortOrder != null ? Number(sortOrder) : existing.sortOrder,
      },
    })
    return NextResponse.json({ product: serializeProduct(updated) })
  } catch (e: any) {
    console.error("PUT /api/products/[id] error:", e)
    return NextResponse.json({ error: "Gagal memperbarui produk" }, { status: 500 })
  }
}

// DELETE /api/products/[id] — delete product (admin only)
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
    const existing = await db.product.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 })
    }
    await db.product.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    console.error("DELETE /api/products/[id] error:", e)
    return NextResponse.json({ error: "Gagal menghapus produk" }, { status: 500 })
  }
}
