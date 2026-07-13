"use client"
import { useState } from "react"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useView } from "@/hooks/useView"
import type { ViewName } from "@/types"
import { cn } from "@/lib/utils"

const NAV: Array<{ label: string; view: ViewName; anchor?: string }> = [
  { label: "Beranda", view: "home" },
  { label: "Katalog", view: "katalog" },
  { label: "Cara Pesan", view: "home", anchor: "cara-pesan" },
  { label: "Tentang Kami", view: "tentang" },
]

export function Header() {
  const navigate = useView((s) => s.navigate)
  const currentView = useView((s) => s.view)
  const [open, setOpen] = useState(false)

  const go = (view: ViewName, anchor?: string) => {
    setOpen(false)
    if (anchor && view === "home") {
      navigate("home")
      setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" })
      }, 120)
    } else {
      navigate(view)
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-bdr bg-warm/95 backdrop-blur supports-[backdrop-filter]:bg-warm/85">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-5 md:px-12">
        {/* Mobile menu */}
        <div className="flex items-center md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Buka menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] border-bdr bg-warm p-0">
              <SheetHeader className="border-b border-bdr px-6 py-6">
                <SheetTitle className="font-display text-3xl font-medium">
                  <span className="text-deep">Sopan</span>{" "}
                  <span className="text-rg">Print</span>
                </SheetTitle>
                <p className="font-display text-sm italic text-mid">
                  Cetak Kenangan, Kirim Kebahagiaan
                </p>
              </SheetHeader>
              <nav className="flex flex-col p-3">
                {NAV.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => go(item.view, item.anchor)}
                    className="border-b border-bdr/60 px-4 py-4 text-left font-body text-[11px] font-medium uppercase tracking-[0.12em] text-mid hover:text-rg"
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  onClick={() => go("katalog")}
                  className="mt-4 mx-3 bg-rg px-4 py-3 text-center font-body text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-rg-hover"
                >
                  Pesan Sekarang
                </button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        {/* Logo */}
        <button
          onClick={() => go("home")}
          className="flex items-center"
          aria-label="Sopan Print — Beranda"
        >
          <span className="font-display text-[22px] font-medium leading-none tracking-[0.04em]">
            <span className="text-deep">Sopan</span>
            <span className="text-rg"> Print</span>
          </span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-9 md:flex">
          {NAV.map((item) => (
            <button
              key={item.label}
              onClick={() => go(item.view, item.anchor)}
              className={cn(
                "font-body text-[11px] font-medium uppercase tracking-[0.12em] transition-colors hover:text-rg",
                currentView === item.view ? "text-rg" : "text-mid"
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* CTA */}
        <div className="hidden md:block">
          <Button
            onClick={() => navigate("katalog")}
            className="bg-rg border-rg text-white hover:bg-rg-hover hover:border-rg-hover"
          >
            Pesan Sekarang
          </Button>
        </div>
        <Button
          onClick={() => navigate("katalog")}
          size="icon"
          variant="ghost"
          className="md:hidden"
          aria-label="Katalog"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>
    </header>
  )
}
