import { NextResponse } from "next/server"
import { logoutAdmin } from "@/lib/sopan/auth"

export async function POST() {
  try {
    await logoutAdmin()
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: "Gagal keluar" }, { status: 500 })
  }
}
