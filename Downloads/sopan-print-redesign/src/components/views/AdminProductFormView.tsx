"use client"
import { useEffect, useState, useRef } from "react"
import NextImage from "next/image"
import {
  ArrowLeft,
  Loader2,
  Save,
  Upload,
  X,
  Plus,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { useView } from "@/hooks/useView"
import { slugify, formatRupiah } from "@/lib/utils"
import type { Product } from "@/types"

const BADGES = ["", "Terlaris", "Baru", "Premium"]

export function AdminProductFormView({
  productId,
}: {
  productId?: string
}) {
  const navigate = useView((s) => s.navigate)
  const isEdit = !!productId
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(isEdit)

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    pricePer100: 0,
    minQuantity: 50,
    images: [] as string[],
    category: "pernikahan",
    badge: "",
    paperType: "",
    size: "",
    isActive: true,
    sortOrder: 0,
  })

  useEffect(() => {
    if (!productId) return
    let active = true
    fetch(`/api/products?admin=1`)
      .then((r) => r.json())
      .then((d) => {
        if (!active) return
        const p: Product | undefined = (d.products || []).find(
          (x: Product) => x.id === productId
        )
        if (p) {
          setForm({
            name: p.name,
            slug: p.slug,
            description: p.description,
            pricePer100: p.pricePer100,
            minQuantity: p.minQuantity,
            images: p.images,
            category: p.category,
            badge: p.badge || "",
            paperType: p.paperType || "",
            size: p.size || "",
            isActive: p.isActive,
            sortOrder: p.sortOrder,
          })
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [productId])

  const handleNameChange = (name: string) => {
    setForm((f) => ({ ...f, name, slug: isEdit ? f.slug : slugify(name) }))
  }

  const handleFiles = async (files: FileList | null) => {
    if (!files) return
    setUploading(true)
    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} melebihi 5MB`)
        continue
      }
      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder", "products")
      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })
        const data = await res.json()
        if (data.url) {
          setForm((f) => ({ ...f, images: [...f.images, data.url] }))
          toast.success(`${file.name} terunggah`)
        } else {
          toast.error(data.error || "Gagal mengunggah")
        }
      } catch {
        toast.error("Gagal mengunggah file")
      }
    }
    setUploading(false)
  }

  const removeImage = (idx: number) => {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }))
  }

  const handleSave = async () => {
    if (!form.name || !form.description || form.pricePer100 <= 0) {
      toast.error("Nama, deskripsi, dan harga wajib diisi")
      return
    }
    if (form.images.length === 0) {
      toast.error("Minimal 1 foto produk")
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        pricePer100: Number(form.pricePer100),
        minQuantity: Number(form.minQuantity),
        sortOrder: Number(form.sortOrder),
        badge: form.badge || null,
        paperType: form.paperType || null,
        size: form.size || null,
      }
      const url = isEdit ? `/api/products/${productId}` : "/api/products"
      const method = isEdit ? "PUT" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success(isEdit ? "Produk diperbarui" : "Produk dibuat")
        navigate("admin-produk")
      } else {
        toast.error(data.error || "Gagal menyimpan")
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => navigate("admin-produk")}
          className="mb-2 inline-flex items-center gap-2 font-body text-[11px] uppercase tracking-[0.12em] text-mid hover:text-rg"
        >
          <ArrowLeft className="h-3 w-3" /> Produk
        </button>
        <h1 className="font-display text-3xl font-normal text-deep">
          {isEdit ? "Edit Produk" : "Tambah Produk"}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Basic info */}
          <div className="border border-bdr bg-warm p-6">
            <p className="eyebrow mb-4">Informasi Dasar</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Nama Produk *
                </Label>
                <Input
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Mis. Khayangan"
                />
              </div>
              <div className="sm:col-span-2">
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Slug
                </Label>
                <Input
                  value={form.slug}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, slug: slugify(e.target.value) }))
                  }
                  className="font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Deskripsi *
                </Label>
                <Textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  rows={4}
                  placeholder="Deskripsi produk..."
                />
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Harga per 100 lembar (Rp) *
                </Label>
                <Input
                  type="number"
                  value={form.pricePer100 || ""}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      pricePer100: Number(e.target.value),
                    }))
                  }
                />
                <p className="mt-1 font-body text-[11px] font-light text-muted-br">
                  {form.pricePer100 > 0
                    ? `Setara ${formatRupiah(
                        Math.round((form.pricePer100 / 100) * 50)
                      )} untuk 50 lembar`
                    : ""}
                </p>
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Minimal Order
                </Label>
                <Input
                  type="number"
                  value={form.minQuantity}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      minQuantity: Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Badge
                </Label>
                <Select
                  value={form.badge}
                  onValueChange={(v) => setForm((f) => ({ ...f, badge: v }))}
                >
                  <SelectTrigger className="border-bdr">
                    <SelectValue placeholder="Tanpa badge" />
                  </SelectTrigger>
                  <SelectContent>
                    {BADGES.map((b) => (
                      <SelectItem key={b} value={b}>
                        {b || "Tanpa badge"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Kategori
                </Label>
                <Input
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Jenis Kertas
                </Label>
                <Input
                  value={form.paperType}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, paperType: e.target.value }))
                  }
                  placeholder="Mis. Art Paper 260gr"
                />
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Ukuran
                </Label>
                <Input
                  value={form.size}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, size: e.target.value }))
                  }
                  placeholder="Mis. 16 x 21 cm"
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="border border-bdr bg-warm p-6">
            <p className="eyebrow mb-4">Foto Produk</p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/jpg,image/webp"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {form.images.map((img, i) => (
                <div key={i} className="relative aspect-square border border-bdr">
                  <NextImage
                    src={img}
                    alt={`Foto ${i + 1}`}
                    fill
                    className="object-cover"
                    sizes="120px"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center bg-warm/90 text-destructive hover:bg-warm"
                    aria-label="Hapus foto"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-0 left-0 bg-rg px-1.5 py-0.5 font-body text-[9px] uppercase tracking-wider text-white">
                      Utama
                    </span>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex aspect-square flex-col items-center justify-center gap-1 border border-dashed border-bdr hover:border-rg hover:bg-rg-pale"
              >
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-rg" />
                ) : (
                  <Plus className="h-5 w-5 text-mid" />
                )}
                <span className="font-body text-[10px] font-light text-muted-br">
                  Tambah
                </span>
              </button>
            </div>
            <p className="mt-3 font-body text-[11px] font-light text-muted-br">
              Foto pertama menjadi gambar utama. Format JPG/PNG/WEBP, maks 5MB.
            </p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="border border-bdr bg-warm p-6">
            <p className="eyebrow mb-4">Pengaturan</p>
            <div className="space-y-4">
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Urutan Tampil
                </Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      sortOrder: Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label className="font-body text-[12px] font-light text-deep">
                  Produk Aktif
                </Label>
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(c) =>
                    setForm((f) => ({ ...f, isActive: c }))
                  }
                />
              </div>
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-rg border-rg text-white hover:bg-rg-hover hover:border-rg-hover"
          >
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {isEdit ? "Simpan Perubahan" : "Buat Produk"}
          </Button>
        </div>
      </div>
    </div>
  )
}
