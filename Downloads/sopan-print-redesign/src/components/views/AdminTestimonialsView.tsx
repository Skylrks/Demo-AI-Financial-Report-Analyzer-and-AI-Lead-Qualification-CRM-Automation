"use client"
import { useEffect, useState } from "react"
import { Star, Loader2, Trash2, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { formatTanggalWaktu } from "@/lib/utils"
import type { Testimonial } from "@/types"

export function AdminTestimonialsView() {
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetch("/api/testimonials?admin=1")
      .then((r) => r.json())
      .then((d) => {
        if (active) setItems(d.testimonials || [])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const reload = async () => {
    const res = await fetch("/api/testimonials?admin=1")
    const d = await res.json()
    setItems(d.testimonials || [])
  }

  const toggleApprove = async (t: Testimonial) => {
    const res = await fetch(`/api/testimonials/${t.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved: !t.isApproved }),
    })
    if (res.ok) {
      toast.success(
        t.isApproved ? "Testimoni disembunyikan" : "Testimoni dipublikasikan"
      )
      reload()
    } else {
      toast.error("Gagal memperbarui")
    }
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/testimonials/${id}`, { method: "DELETE" })
    if (res.ok) {
      toast.success("Testimoni dihapus")
      reload()
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-normal text-deep">Testimoni</h1>
        <p className="mt-1 font-body text-[13px] font-light text-mid">
          Kelola ulasan dari pelanggan
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-rg" />
        </div>
      ) : items.length === 0 ? (
        <div className="border border-bdr bg-warm py-16 text-center font-body text-[13px] font-light text-mid">
          Belum ada testimoni
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((t) => (
            <div key={t.id} className="border border-bdr bg-warm p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-body text-[14px] font-medium text-deep">
                    {t.customerName}
                  </p>
                  <p className="font-body text-[11px] font-light text-muted-br">
                    {t.city}
                  </p>
                </div>
                <span
                  className={`font-body text-[10px] uppercase tracking-[0.1em] px-2 py-1 ${
                    t.isApproved
                      ? "bg-[#e8f0ec] text-[#3a7d5a]"
                      : "bg-cream text-mid"
                  }`}
                >
                  {t.isApproved ? "Dipublikasi" : "Menunggu"}
                </span>
              </div>
              <div className="mt-2 flex gap-0.5">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-rg text-rg" />
                ))}
              </div>
              <p className="mt-3 font-display text-[15px] italic leading-[1.6] text-deep">
                &ldquo;{t.review}&rdquo;
              </p>
              <p className="mt-2 font-body text-[11px] font-light text-muted-br">
                {formatTanggalWaktu(t.createdAt)}
              </p>
              <div className="mt-4 flex gap-2">
                <Button
                  size="sm"
                  variant={t.isApproved ? "outline" : "default"}
                  onClick={() => toggleApprove(t)}
                  className="flex-1"
                >
                  {t.isApproved ? (
                    <>
                      <X className="mr-1 h-3 w-3" /> Sembunyikan
                    </>
                  ) : (
                    <>
                      <Check className="mr-1 h-3 w-3" /> Setujui
                    </>
                  )}
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="icon"
                      variant="outline"
                      className="text-destructive"
                      aria-label="Hapus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Hapus testimoni?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Testimoni dari {t.customerName} akan dihapus permanen.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Batal</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(t.id)}
                        className="bg-destructive text-white hover:bg-destructive/90"
                      >
                        Hapus
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
