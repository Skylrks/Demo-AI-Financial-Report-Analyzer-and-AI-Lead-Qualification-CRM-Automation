"use client"
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Star,
  Settings,
  LogOut,
  Store,
} from "lucide-react"
import { useView } from "@/hooks/useView"
import { useAdminAuth } from "@/hooks/useAdminAuth"
import type { ViewName } from "@/types"
import { cn } from "@/lib/utils"

const NAV: Array<{ label: string; view: ViewName; icon: any }> = [
  { label: "Dashboard", view: "admin-dashboard", icon: LayoutDashboard },
  { label: "Pesanan", view: "admin-pesanan", icon: ShoppingBag },
  { label: "Produk", view: "admin-produk", icon: Package },
  { label: "Testimoni", view: "admin-testimoni", icon: Star },
  { label: "Pengaturan", view: "admin-pengaturan", icon: Settings },
]

export function AdminSidebar() {
  const navigate = useView((s) => s.navigate)
  const currentView = useView((s) => s.view)
  const logout = useAdminAuth((s) => s.logout)

  const handleLogout = async () => {
    await logout()
    navigate("admin-login")
  }

  return (
    <aside
      className="flex h-full w-full flex-col"
      style={{ background: "#180A04" }}
    >
      <div className="border-b border-white/[0.07] px-6 py-5">
        <button
          onClick={() => navigate("admin-dashboard")}
          className="flex items-center gap-2 text-left"
        >
          <Store className="h-5 w-5 text-rg" />
          <div>
            <p className="font-display text-xl font-medium leading-none">
              <span className="text-warm">Sopan</span>{" "}
              <span className="text-rg">Print</span>
            </p>
            <p className="mt-1 font-body text-[9px] uppercase tracking-[0.16em] text-rg-light">
              Admin Panel
            </p>
          </div>
        </button>
      </div>

      <nav className="flex-1 flex flex-col gap-1 p-3">
        {NAV.map((item) => {
          const Icon = item.icon
          const active = currentView === item.view
          return (
            <button
              key={item.view}
              onClick={() => navigate(item.view)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 font-body text-[12px] font-light transition-colors",
                active
                  ? "border-l-2 border-rg bg-rg/10 text-rg-light"
                  : "border-l-2 border-transparent text-white/50 hover:bg-white/5 hover:text-warm"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="border-t border-white/[0.07] p-3">
        <button
          onClick={() => navigate("home")}
          className="mb-1 flex w-full items-center gap-3 px-3 py-2.5 font-body text-[12px] font-light text-white/50 transition-colors hover:bg-white/5 hover:text-warm"
        >
          <Store className="h-4 w-4" /> Lihat Toko
        </button>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 font-body text-[12px] font-light text-white/50 transition-colors hover:bg-destructive/20 hover:text-warm"
        >
          <LogOut className="h-4 w-4" /> Keluar
        </button>
      </div>
    </aside>
  )
}
