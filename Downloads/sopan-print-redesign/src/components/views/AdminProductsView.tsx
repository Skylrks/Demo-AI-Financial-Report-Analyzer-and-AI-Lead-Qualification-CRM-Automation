"use client"
import { useEffect, useState } from "react"
import NextImage from "next/image"
import { Plus, Loader2, Pencil, Trash2, Eye, EyeOff } from "lucide-react"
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
import { useView } from "@/hooks/useView"
import { formatRupiah } from "@/lib/utils"
import type { Product } from "@/types"

export function AdminProductsView() {
  const navigate = useView((s) => s.navigate)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetch("/api/products?admin=1")
      .then((r) => r.json())
      .then((d) => {
        if (active) setProducts(d.products || [])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const reload = async () => {
    const res = await fetch("/api/products?admin=1")
    const d = await res.json()
    setProducts(d.products || [])
  }

  const toggleActive = async (p: Product) => {
    const res = await fetch(`/api/products/${p.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !p.isActive }),
    })
    if (res.ok) {
      toast.success(`Produk ${!p.isActive ? "diaktifkan" : "dinonaktifkan"}`)
      reload()
    } else {
      toast.error("Gagal memperbarui")
    }
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" })
    if (res.ok) {
      toast.success("Produk dihapus")
      reload()
    } else {
      toast.error("Gagal menghapus")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-normal text-deep">Produk</h1>
          <p className="mt-1 font-body text-[13px] font-light text-mid">
            Kelola katalog undangan
          </p>
        </div>
        <Button
          onClick={() => navigate("admin-produk-baru")}
          className="bg-rg border-rg text-white hover:bg-rg-hover hover:border-rg-hover"
        >
          <Plus className="mr-2 h-4 w-4" /> Tambah Produk
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-rg" />
        </div>
      ) : products.length === 0 ? (
        <div className="border border-bdr bg-warm py-16 text-center font-body text-[13px] font-light text-mid">
          Belum ada produk. Klik &ldquo;Tambah Produk&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="flex flex-col border border-bdr bg-warm">
              <div className="relative aspect-square bg-cream">
                <NextImage
                  src={p.images[0] || "/products/produk-1.jpg"}
                  alt={p.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
                {!p.isActive && (
                  <div className="absolute inset-0 flex items-center justify-center bg-warm/70">
                    <span className="font-body text-[10px] uppercase tracking-[0.12em] text-mid">
                      Nonaktif
                    </span>
                  </div>
                )}
                {p.badge && (
                  <span className="absolute left-0 top-0 bg-rg px-2 py-1 font-body text-[9px] uppercase tracking-[0.16em] text-white">
                    {p.badge}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-xl font-normal text-deep">
                  {p.name}
                </h3>
                <p className="mt-1 font-body text-[13px] font-light text-mid">
                  {formatRupiah(p.pricePer100)}/100 lbr
                </p>
                <div className="mt-4 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      navigate("admin-produk-edit", { orderId: p.id })
                    }
                    className="flex-1"
                  >
                    <Pencil className="mr-1 h-3 w-3" /> Edit
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => toggleActive(p)}
                    aria-label="Toggle aktif"
                  >
                    {p.isActive ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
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
                        <AlertDialogTitle>Hapus produk?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Produk &ldquo;{p.name}&rdquo; akan dihapus permanen.
                          Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(p.id)}
                          className="bg-destructive text-white hover:bg-destructive/90"
                        >
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
