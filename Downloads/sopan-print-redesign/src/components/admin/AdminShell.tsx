"use client"
import { useEffect } from "react"
import { AdminSidebar } from "./AdminSidebar"
import { useAdminAuth } from "@/hooks/useAdminAuth"
import { useView } from "@/hooks/useView"
import { Loader2 } from "lucide-react"

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { session, loading, check } = useAdminAuth()
  const navigate = useView((s) => s.navigate)

  useEffect(() => {
    check()
  }, [check])

  useEffect(() => {
    if (!loading && !session) {
      navigate("admin-login")
    }
  }, [loading, session, navigate])

  if (loading || !session) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rg" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Desktop sidebar */}
      <div className="hidden md:block md:w-60">
        <div className="sticky top-0 h-screen">
          <AdminSidebar />
        </div>
      </div>
      {/* Mobile top bar */}
      <div className="md:hidden">
        <AdminSidebar />
      </div>
      <main className="flex-1 overflow-x-hidden bg-warm p-5 md:p-8">
        {children}
      </main>
    </div>
  )
}
