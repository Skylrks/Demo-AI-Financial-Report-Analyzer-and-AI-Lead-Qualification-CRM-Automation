import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/sopan/auth"

// GET /api/settings — get all settings as a map (public)
export async function GET() {
  try {
    const settings = await db.setting.findMany()
    const map: Record<string, string> = {}
    for (const s of settings) {
      map[s.key] = s.value || ""
    }
    return NextResponse.json({ settings: map })
  } catch (e: any) {
    console.error("GET /api/settings error:", e)
    return NextResponse.json({ error: "Gagal memuat pengaturan" }, { status: 500 })
  }
}

// PUT /api/settings — update settings (admin), body: { settings: { key: value } }
export async function PUT(req: NextRequest) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 401 })
    }
    const body = await req.json()
    const incoming = body.settings || body
    for (const [key, value] of Object.entries(incoming)) {
      await db.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      })
    }
    const all = await db.setting.findMany()
    const map: Record<string, string> = {}
    for (const s of all) map[s.key] = s.value || ""
    return NextResponse.json({ settings: map })
  } catch (e: any) {
    console.error("PUT /api/settings error:", e)
    return NextResponse.json({ error: "Gagal memperbarui pengaturan" }, { status: 500 })
  }
}
