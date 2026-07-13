import { NextResponse } from "next/server"
import { getAdminSession } from "@/lib/sopan/auth"

export async function GET() {
  try {
    const session = await getAdminSession()
    return NextResponse.json({ session })
  } catch (e: any) {
    return NextResponse.json({ session: null })
  }
}
