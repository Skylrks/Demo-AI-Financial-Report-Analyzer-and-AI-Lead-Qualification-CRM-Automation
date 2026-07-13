import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { serializeProduct } from "@/lib/sopan/serialize"
import { getAdminSession } from "@/lib/sopan/auth"
import { slugify } from "@/lib/utils"

// GET /api/products — list active products (public)
// GET /api/products?slug=xxx — get single product by slug (public, includes inactive if admin)
// GET /api/products?admin=1 — list ALL products incl inactive (admin only)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const slug = searchParams.get("slug")
    const adminMode = searchParams.get("admin") === "1"

    if (slug) {
      const product = await db.product.findUnique({ where: { slug } })
      if (!product) {
        return NextResponse.json(
          { error: "Produk tidak ditemukan" },
          { status: 404 }
        )
      }
      if (!product.isActive && !adminMode) {
        return NextResponse.json(
          { error: "Produk tidak tersedia" },
          { status: 404 }
        )
      }
      return NextResponse.json({ product: serializeProduct(product) })
    }

    const where = adminMode ? {} : { isActive: true }
    const products = await db.product.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    })
    return NextResponse.json({ products: products.map(serializeProduct) })
  } catch (e: any) {
    console.error("GET /api/products error:", e)
    return NextResponse.json(
      { error: "Gagal memuat produk" },
      { status: 500 }
    )
  }
}

// POST /api/products — create product (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json(
        { error: "Tidak memiliki akses" },
        { status: 401 }
      )
    }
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

    if (!name || !description || pricePer100 == null) {
      return NextResponse.json(
        { error: "Nama, deskripsi, dan harga wajib diisi" },
        { status: 400 }
      )
    }

    const finalSlug = slug ? slugify(slug) : slugify(name)
    const existing = await db.product.findUnique({ where: { slug: finalSlug } })
    if (existing) {
      return NextResponse.json(
        { error: "Slug sudah digunakan" },
        { status: 400 }
      )
    }

    const product = await db.product.create({
      data: {
        name,
        slug: finalSlug,
        description,
        pricePer100: Number(pricePer100),
        minQuantity: Number(minQuantity) || 50,
        images: JSON.stringify(images || []),
        category: category || "pernikahan",
        badge: badge || null,
        paperType: paperType || null,
        size: size || null,
        isActive: isActive !== false,
        sortOrder: Number(sortOrder) || 0,
      },
    })
    return NextResponse.json({ product: serializeProduct(product) })
  } catch (e: any) {
    console.error("POST /api/products error:", e)
    return NextResponse.json(
      { error: "Gagal membuat produk" },
      { status: 500 }
    )
  }
}
