import { cookies } from "next/headers"
import { db } from "@/lib/db"
import { verifyPassword } from "@/lib/utils"

const SESSION_COOKIE = "sopan_admin_session"
const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 hari

/** Simple session token (demo only) */
function makeToken(email: string): string {
  return Buffer.from(`${email}:${Date.now()}`).toString("base64")
}

export async function loginAdmin(email: string, password: string) {
  const admin = await db.adminUser.findUnique({ where: { email } })
  if (!admin) return null
  if (!verifyPassword(password, admin.password)) return null
  const token = makeToken(admin.email)
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  })
  return { id: admin.id, email: admin.email, name: admin.name }
}

export async function logoutAdmin() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}

export async function getAdminSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8")
    const [email] = decoded.split(":")
    const admin = await db.adminUser.findUnique({ where: { email } })
    if (!admin) return null
    return { id: admin.id, email: admin.email, name: admin.name }
  } catch {
    return null
  }
}

export function isViewAdmin(view: string): boolean {
  return view.startsWith("admin-") && view !== "admin-login"
}
