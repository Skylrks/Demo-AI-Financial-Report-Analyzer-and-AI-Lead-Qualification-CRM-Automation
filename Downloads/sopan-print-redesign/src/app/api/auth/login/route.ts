import { NextRequest, NextResponse } from "next/server"
import { loginAdmin } from "@/lib/sopan/auth"

// POST /api/auth/login
export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi" },
        { status: 400 }
      )
    }
    const session = await loginAdmin(email, password)
    if (!session) {
      return NextResponse.json(
        { error: "Email atau password salah" },
        { status: 401 }
      )
    }
    return NextResponse.json({ session })
  } catch (e: any) {
    console.error("POST /api/auth/login error:", e)
    return NextResponse.json({ error: "Gagal masuk" }, { status: 500 })
  }
}
