// scripts/set-admin.ts
// Ganti email & password login admin Sopan Print.
//
// Cara pakai (jalankan dari root project, sejajar folder prisma/):
//   bun scripts/set-admin.ts "email-baru@domain.com" "PasswordBaruAman123" "Nama Admin"
//
// Kalau sudah ada admin (misal demo admin@sopanprint.id), baris email/nama/password-nya
// akan DI-UPDATE jadi yang baru — bukan bikin baris kedua. Kalau belum ada sama sekali,
// baris baru akan dibuat.

import { PrismaClient } from "@prisma/client"

const db = new PrismaClient()

// Hashing-nya HARUS sama persis dengan yang dipakai src/lib/utils.ts
// (hashPassword), kalau beda, login bakal gagal walau password-nya benar.
const SALT = "sopan-print-2024"
function hashPassword(password: string): string {
  return Buffer.from(`${SALT}:${password}`).toString("base64")
}

async function main() {
  const [newEmail, newPassword, newName] = process.argv.slice(2)

  if (!newEmail || !newPassword) {
    console.error(
      'Usage: bun scripts/set-admin.ts "email@domain.com" "PasswordBaru" "Nama Admin (opsional)"'
    )
    process.exit(1)
  }

  if (newPassword.length < 8) {
    console.error("Password sebaiknya minimal 8 karakter.")
    process.exit(1)
  }

  const existing = await db.adminUser.findFirst({ orderBy: { createdAt: "asc" } })

  if (existing) {
    const updated = await db.adminUser.update({
      where: { id: existing.id },
      data: {
        email: newEmail,
        password: hashPassword(newPassword),
        name: newName || existing.name,
      },
    })
    console.log(`✓ Admin diupdate: ${updated.email} (sebelumnya: ${existing.email})`)
  } else {
    const created = await db.adminUser.create({
      data: {
        email: newEmail,
        password: hashPassword(newPassword),
        name: newName || "Admin",
        role: "admin",
      },
    })
    console.log(`✓ Admin baru dibuat: ${created.email}`)
  }

  console.log("Login sekarang lewat: /#/admin/login")
}

main()
  .catch((e) => {
    console.error("Gagal:", e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())