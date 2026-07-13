import { NextRequest, NextResponse } from "next/server"
import { getAdminSession } from "@/lib/sopan/auth"
import { createClient } from "@supabase/supabase-js"

// POST /api/upload — upload a file (image/pdf) for products or order references
// Accepts multipart/form-data with field "file"
// Disimpan ke Supabase Storage (bukan disk lokal) supaya kompatibel dengan
// filesystem read-only di Vercel/serverless.

const BUCKET = "uploads"

function getSupabase() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession()
    // Allow uploads even without admin session IF it's an order reference
    // For product images, require admin
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const folder = (formData.get("folder") as string) || "products"

    if (!file) {
      return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 })
    }

    // Validate type & size (max 5MB)
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/jpg", "application/pdf"]
    if (!allowed.includes(file.type)) {
      return NextResponse.json({ error: "Tipe file tidak didukung" }, { status: 400 })
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Ukuran file maksimal 5MB" }, { status: 400 })
    }

    if (folder === "products" && !session) {
      return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 401 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const ext = file.name.split(".").pop() || "jpg"
    const objectPath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

    const supabase = getSupabase()
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(objectPath, buffer, { contentType: file.type, upsert: false })

    if (uploadError) {
      console.error("Supabase upload error:", uploadError)
      return NextResponse.json({ error: "Gagal mengunggah file" }, { status: 500 })
    }

    const { data: publicUrlData } = supabase.storage.from(BUCKET).getPublicUrl(objectPath)

    return NextResponse.json({ url: publicUrlData.publicUrl, fileName: file.name })
  } catch (e: any) {
    console.error("POST /api/upload error:", e)
    return NextResponse.json({ error: "Gagal mengunggah file" }, { status: 500 })
  }
}