"use client"
import { useEffect, useState, useRef } from "react"
import NextImage from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowRight,
  ArrowLeft,
  Upload,
  X,
  Loader2,
  Minus,
  Plus,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { useView } from "@/hooks/useView"
import { useCart } from "@/hooks/useCart"
import { bridesDetailsSchema, type BridesDetailsInput } from "@/lib/validations"
import { formatRupiah, calculateSubtotal, cn } from "@/lib/utils"
import type { Product, UploadedFileRef } from "@/types"

function Accordion({
  step,
  title,
  defaultOpen,
  children,
}: {
  step: string
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen ?? false)
  return (
    <div className="border border-bdr bg-warm">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between bg-cream px-5 py-4 text-left"
      >
        <span className="flex items-center gap-3">
          <span className="font-display text-base text-rg">{step}</span>
          <span className="font-display text-[17px] font-normal text-deep">
            {title}
          </span>
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-mid" />
        ) : (
          <ChevronDown className="h-4 w-4 text-mid" />
        )}
      </button>
      {open && <div className="p-5">{children}</div>}
    </div>
  )
}

export function ProductDetailView({ slug }: { slug: string }) {
  const navigate = useView((s) => s.navigate)
  const cart = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(100)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<BridesDetailsInput>({
    resolver: zodResolver(bridesDetailsSchema),
  })

  useEffect(() => {
    let active = true
    fetch(`/api/products?slug=${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!active) return
        if (d.product) {
          setProduct(d.product)
          setQuantity(d.product.minQuantity || 100)
          if (cart.product?.id === d.product.id) {
            setQuantity(cart.quantity)
            if (cart.bridesDetails) {
              setValue("brideName", cart.bridesDetails.brideName)
              setValue("groomName", cart.bridesDetails.groomName)
              setValue("weddingDate", cart.bridesDetails.weddingDate)
              setValue("weddingTime", cart.bridesDetails.weddingTime)
              setValue("venueName", cart.bridesDetails.venueName)
              setValue("venueAddress", cart.bridesDetails.venueAddress)
              setValue("customNotes", cart.bridesDetails.customNotes)
            }
          } else {
            cart.setProduct(d.product)
          }
        } else {
          setProduct(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug])

  const subtotal = product ? calculateSubtotal(product.pricePer100, quantity) : 0

  const adjustQty = (delta: number) => {
    const min = product?.minQuantity || 50
    setQuantity((q) => Math.max(min, Math.round((q + delta) / 10) * 10))
  }

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} melebihi 5MB`)
        continue
      }
      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder", "order-references")
      try {
        const res = await fetch("/api/upload", { method: "POST", body: formData })
        const data = await res.json()
        if (data.url) {
          const ref: UploadedFileRef = {
            name: file.name,
            url: data.url,
            fileType: file.type,
          }
          cart.addFile(ref)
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

  const onSubmit = (data: BridesDetailsInput) => {
    if (!product) return
    cart.setProduct(product)
    cart.setQuantity(quantity)
    cart.setBridesDetails(data)
    navigate("checkout")
  }

  if (loading) {
    return (
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-12 md:grid-cols-2 md:px-12 md:py-16">
        <div className="aspect-[4/3] animate-pulse bg-cream" />
        <div className="space-y-4">
          <div className="h-10 w-2/3 animate-pulse bg-cream" />
          <div className="h-6 w-1/3 animate-pulse bg-cream" />
          <div className="h-24 w-full animate-pulse bg-cream" />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-deep">Produk tidak ditemukan</h1>
        <p className="mt-2 font-body text-sm font-light text-mid">
          Produk yang Anda cari tidak tersedia.
        </p>
        <Button onClick={() => navigate("katalog")} className="mt-6">
          Kembali ke Katalog
        </Button>
      </div>
    )
  }

  const images = product.images.length > 0 ? product.images : ["/products/produk-1.jpg"]

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-12 md:py-16">
      <button
        onClick={() => navigate("katalog")}
        className="mb-8 inline-flex items-center gap-2 font-body text-[11px] uppercase tracking-[0.12em] text-mid hover:text-rg"
      >
        <ArrowLeft className="h-3 w-3" /> Katalog
      </button>

      <div className="grid grid-cols-1 gap-12 lg:gap-[48px]">
        {/* GALLERY */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-[4/3] overflow-hidden border border-bdr bg-cream">
            <NextImage
              src={images[activeImage]}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              priority
            />
            {product.badge && (
              <span className="absolute left-0 top-0 bg-rg px-4 py-2 font-body text-[9px] font-medium uppercase tracking-[0.16em] text-white">
                {product.badge}
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "relative aspect-square overflow-hidden border transition-colors",
                    activeImage === i ? "border-rg" : "border-bdr"
                  )}
                >
                  <NextImage src={img} alt={`${product.name} ${i + 1}`} fill className="object-cover" sizes="120px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* INFO + FORM */}
        <div className="flex flex-col">
          <p className="eyebrow">{product.category}</p>
          <h1 className="mt-2 font-display text-[36px] font-normal leading-tight text-deep">
            {product.name}
          </h1>
          <p className="mt-3 font-display text-2xl font-medium text-rg">
            {formatRupiah(product.pricePer100)}
            <span className="ml-1 font-body text-xs font-light text-muted-br">
              / 100 lembar
            </span>
          </p>

          <div className="mt-5 flex flex-wrap gap-3 font-body text-[11px] font-light text-mid">
            {product.paperType && (
              <span className="border border-bdr px-3 py-1.5">{product.paperType}</span>
            )}
            {product.size && (
              <span className="border border-bdr px-3 py-1.5">Ukuran {product.size}</span>
            )}
            <span className="border border-bdr px-3 py-1.5">
              Min. order {product.minQuantity} lembar
            </span>
          </div>

          <p className="mt-5 font-body text-[14px] font-light leading-[1.7] text-mid">
            {product.description}
          </p>

          <div className="my-7 h-px w-full bg-bdr" />

          {/* ORDER FORM */}
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Accordion step="01" title="Spesifikasi Pesanan" defaultOpen>
              <Label className="mb-2 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Jumlah Lembar
              </Label>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => adjustQty(-50)}
                  aria-label="Kurangi"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  type="number"
                  min={product.minQuantity}
                  step={10}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.max(product.minQuantity, Number(e.target.value) || product.minQuantity)
                    )
                  }
                  className="h-11 w-28 text-center text-base"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => adjustQty(50)}
                  aria-label="Tambah"
                >
                  <Plus className="h-4 w-4" />
                </Button>
                <span className="font-body text-[11px] font-light text-muted-br">
                  Kelipatan 50 lembar
                </span>
              </div>
              <div
                className="mt-4 flex items-center justify-between border px-4 py-3"
                style={{
                  background: "var(--rg-pale)",
                  borderColor: "var(--rg-border)",
                }}
              >
                <span className="font-body text-[12px] font-light text-mid">
                  Estimasi Total
                </span>
                <span className="font-display text-xl font-medium text-rg">
                  {formatRupiah(subtotal)}
                </span>
              </div>
            </Accordion>

            <Accordion step="02" title="Data Pengantin">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                    Nama Pengantin Wanita *
                  </Label>
                  <Input {...register("brideName")} placeholder="Mis. Siti Aisyah" />
                  {errors.brideName && (
                    <p className="mt-1 font-body text-[11px] text-destructive">
                      {errors.brideName.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                    Nama Pengantin Pria *
                  </Label>
                  <Input {...register("groomName")} placeholder="Mis. Ahmad Fauzi" />
                  {errors.groomName && (
                    <p className="mt-1 font-body text-[11px] text-destructive">
                      {errors.groomName.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                    Tanggal Akad / Resepsi *
                  </Label>
                  <Input type="date" {...register("weddingDate")} />
                  {errors.weddingDate && (
                    <p className="mt-1 font-body text-[11px] text-destructive">
                      {errors.weddingDate.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                    Jam Pelaksanaan *
                  </Label>
                  <Input type="time" {...register("weddingTime")} />
                  {errors.weddingTime && (
                    <p className="mt-1 font-body text-[11px] text-destructive">
                      {errors.weddingTime.message}
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                    Nama Gedung / Tempat *
                  </Label>
                  <Input {...register("venueName")} placeholder="Mis. Ballroom Hotel Permata" />
                  {errors.venueName && (
                    <p className="mt-1 font-body text-[11px] text-destructive">
                      {errors.venueName.message}
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                    Alamat Tempat *
                  </Label>
                  <Textarea {...register("venueAddress")} placeholder="Alamat lengkap tempat acara" rows={2} />
                  {errors.venueAddress && (
                    <p className="mt-1 font-body text-[11px] text-destructive">
                      {errors.venueAddress.message}
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                    Catatan Tambahan (opsional)
                  </Label>
                  <Textarea
                    {...register("customNotes")}
                    placeholder="Mis. tambahan teks, permintaan khusus, warna tertentu"
                    rows={3}
                  />
                </div>
              </div>
            </Accordion>

            <Accordion step="03" title="Upload Referensi (opsional)">
              <p className="mb-4 font-body text-[12px] font-light text-mid">
                Unggah foto referensi, foto pasangan, atau logo keluarga. Format
                JPG, PNG, PDF (maks 5MB).
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/jpg,application/pdf"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 border border-dashed border-bdr py-8 transition-colors hover:border-rg hover:bg-rg-pale"
              >
                {uploading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-rg" />
                ) : (
                  <Upload className="h-6 w-6 text-mid" />
                )}
                <span className="font-body text-[12px] font-light text-mid">
                  {uploading ? "Mengunggah..." : "Klik untuk pilih file"}
                </span>
              </button>
              {cart.uploadedFiles.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {cart.uploadedFiles.map((f, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between border border-bdr bg-cream px-3 py-2"
                    >
                      <span className="truncate font-body text-[12px] font-light text-deep">
                        {f.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => cart.removeFile(i)}
                        className="text-muted-br hover:text-destructive"
                        aria-label="Hapus file"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Accordion>

            <Button
              type="submit"
              className="mt-2 h-12 bg-rg border-rg text-white hover:bg-rg-hover hover:border-rg-hover"
            >
              Lanjut ke Checkout <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
