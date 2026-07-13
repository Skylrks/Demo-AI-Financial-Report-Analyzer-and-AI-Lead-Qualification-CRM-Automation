"use client"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight, ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { useView } from "@/hooks/useView"
import { useCart } from "@/hooks/useCart"
import { useSettings } from "@/hooks/useSettings"
import { formatRupiah, calculateSubtotal } from "@/lib/utils"
import {
  shippingDetailsSchema,
  customerInfoSchema,
  type ShippingDetailsInput,
  type CustomerInfoInput,
} from "@/lib/validations"
import { z } from "zod"

const checkoutSchema = shippingDetailsSchema.merge(customerInfoSchema)
type CheckoutInput = z.infer<typeof checkoutSchema>

const COURIERS = [
  "JNE",
  "J&T",
  "SiCepat",
  "POS Indonesia",
  "AnterAja",
  "Antar Sendiri (Gratis – Area Bulukumba)",
]

export function CheckoutView() {
  const navigate = useView((s) => s.navigate)
  const cart = useCart()
  const settings = useSettings()
  const [submitting, setSubmitting] = useState(false)
  const [courier, setCourier] = useState("")

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
  })

  const subtotal = cart.product
    ? calculateSubtotal(cart.product.pricePer100, cart.quantity)
    : 0
  const isAntarSendiri = courier === "Antar Sendiri (Gratis – Area Bulukumba)"
  const shippingCost = isAntarSendiri
    ? 0
    : Number(settings.shipping_cost_default || 0)
  const total = subtotal + shippingCost

  useEffect(() => {
    if (!cart.product) {
      toast.error("Keranjang kosong. Silakan pilih produk terlebih dahulu.")
      navigate("katalog")
    }
  }, [cart.product, navigate])

  const onSubmit = async (data: CheckoutInput) => {
    if (!cart.product || !cart.bridesDetails) {
      toast.error("Data pesanan tidak lengkap. Lengkapi data di halaman produk.")
      navigate("produk", { slug: cart.product?.slug || "" })
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: cart.product.id,
          productName: cart.product.name,
          quantity: cart.quantity,
          pricePer100: cart.product.pricePer100,
          shippingCost,
          bridesDetails: cart.bridesDetails,
          shippingDetails: {
            recipientName: data.recipientName,
            recipientPhone: data.recipientPhone,
            shippingAddress: data.shippingAddress,
            city: data.city,
            province: data.province,
            postalCode: data.postalCode,
            courier: data.courier,
          },
          customerInfo: {
            customerName: data.customerName,
            customerPhone: data.customerPhone,
            customerEmail: data.customerEmail,
          },
        }),
      })
      const result = await res.json()
      if (!res.ok) {
        toast.error(result.error || "Gagal membuat pesanan")
        return
      }
      toast.success("Pesanan dibuat! Lanjut ke pembayaran.")
      const orderId = result.order.id
      cart.clearCart()
      navigate("pembayaran", { orderId })
    } catch {
      toast.error("Terjadi kesalahan. Silakan coba lagi.")
    } finally {
      setSubmitting(false)
    }
  }

  if (!cart.product) return null

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-12 md:py-16">
      <button
        onClick={() => navigate("produk", { slug: cart.product?.slug || "" })}
        className="mb-6 inline-flex items-center gap-2 font-body text-[11px] uppercase tracking-[0.12em] text-mid hover:text-rg"
      >
        <ArrowLeft className="h-3 w-3" /> Kembali ke Produk
      </button>

      <h1 className="font-display text-[40px] font-normal leading-tight text-deep">
        Checkout
      </h1>
      <p className="mt-2 font-body text-sm font-light text-mid">
        Lengkapi data pemesan dan pengiriman untuk menyelesaikan pesanan.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
        {/* FORM */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-6 lg:col-span-2"
        >
          {/* Customer info */}
          <section className="border border-bdr bg-warm p-6">
            <p className="eyebrow mb-4">Data Pemesan</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Nama Pemesan *
                </Label>
                <Input {...register("customerName")} placeholder="Nama lengkap pemesan" />
                {errors.customerName && (
                  <p className="mt-1 font-body text-[11px] text-destructive">
                    {errors.customerName.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Nomor HP *
                </Label>
                <Input {...register("customerPhone")} placeholder="08xxxxxxxxxx" />
                {errors.customerPhone && (
                  <p className="mt-1 font-body text-[11px] text-destructive">
                    {errors.customerPhone.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Email (opsional)
                </Label>
                <Input type="email" {...register("customerEmail")} placeholder="email@contoh.com" />
                {errors.customerEmail && (
                  <p className="mt-1 font-body text-[11px] text-destructive">
                    {errors.customerEmail.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Shipping details */}
          <section className="border border-bdr bg-warm p-6">
            <p className="eyebrow mb-4">Data Pengiriman</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Nama Penerima *
                </Label>
                <Input {...register("recipientName")} placeholder="Nama penerima paket" />
                {errors.recipientName && (
                  <p className="mt-1 font-body text-[11px] text-destructive">
                    {errors.recipientName.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  No. HP Penerima *
                </Label>
                <Input {...register("recipientPhone")} placeholder="08xxxxxxxxxx" />
                {errors.recipientPhone && (
                  <p className="mt-1 font-body text-[11px] text-destructive">
                    {errors.recipientPhone.message}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Alamat Lengkap *
                </Label>
                <Textarea {...register("shippingAddress")} placeholder="Jalan, RT/RW, kelurahan, patokan" rows={3} />
                {errors.shippingAddress && (
                  <p className="mt-1 font-body text-[11px] text-destructive">
                    {errors.shippingAddress.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Kota/Kabupaten *
                </Label>
                <Input {...register("city")} placeholder="Mis. Bulukumba" />
                {errors.city && (
                  <p className="mt-1 font-body text-[11px] text-destructive">
                    {errors.city.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Provinsi *
                </Label>
                <Input {...register("province")} placeholder="Mis. Sulawesi Selatan" />
                {errors.province && (
                  <p className="mt-1 font-body text-[11px] text-destructive">
                    {errors.province.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Kode Pos *
                </Label>
                <Input {...register("postalCode")} placeholder="92511" />
                {errors.postalCode && (
                  <p className="mt-1 font-body text-[11px] text-destructive">
                    {errors.postalCode.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Ekspedisi *
                </Label>
                <Select
                  onValueChange={(v) => {
                    setValue("courier", v, { shouldValidate: true })
                    setCourier(v)
                  }}
                >
                  <SelectTrigger className="h-11 border-bdr">
                    <SelectValue placeholder="Pilih ekspedisi" />
                  </SelectTrigger>
                  <SelectContent>
                    {COURIERS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.courier && (
                  <p className="mt-1 font-body text-[11px] text-destructive">
                    {errors.courier.message}
                  </p>
                )}
                {isAntarSendiri && (
                  <p className="mt-2 font-body text-[11px] font-light text-rg">
                    ✓ Ongkir gratis untuk pengambilan/antar area Bulukumba.
                  </p>
                )}
              </div>
            </div>
          </section>

          <Button
            type="submit"
            disabled={submitting}
            className="h-12 bg-rg border-rg text-white hover:bg-rg-hover hover:border-rg-hover"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Memproses...
              </>
            ) : (
              <>
                Buat Pesanan & Bayar <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        {/* SUMMARY */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 border border-bdr bg-cream p-6">
            <h2 className="font-display text-xl font-normal text-deep">
              Ringkasan Pesanan
            </h2>
            {cart.product.images?.[0] && (
              <div className="mt-4 aspect-square w-full overflow-hidden border border-bdr bg-cream-dark">
                <img
                  src={cart.product.images[0]}
                  alt={cart.product.name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <h3 className="mt-4 font-display text-2xl font-medium text-deep">
              {cart.product.name}
            </h3>
            {cart.bridesDetails && (
              <p className="mt-1 font-body text-[12px] font-light text-mid">
                {cart.bridesDetails.brideName} &amp; {cart.bridesDetails.groomName}
              </p>
            )}
            <div className="mt-4 space-y-2 border-t border-bdr pt-4">
              <div className="flex justify-between font-body text-[13px]">
                <span className="font-light text-mid">Jumlah</span>
                <span className="text-deep">{cart.quantity} lembar</span>
              </div>
              <div className="flex justify-between font-body text-[13px]">
                <span className="font-light text-mid">Harga/100 lbr</span>
                <span className="text-deep">{formatRupiah(cart.product.pricePer100)}</span>
              </div>
              <div className="flex justify-between font-body text-[13px]">
                <span className="font-light text-mid">Subtotal</span>
                <span className="text-deep">{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between font-body text-[13px]">
                <span className="font-light text-mid">Ongkos kirim</span>
                <span className="text-deep">
                  {isAntarSendiri ? "Gratis" : formatRupiah(shippingCost)}
                </span>
              </div>
            </div>
            <div className="mt-4 flex justify-between border-t border-bdr pt-4">
              <span className="font-body text-[13px] font-medium text-deep">Total</span>
              <span className="font-display text-[22px] font-medium text-rg">
                {formatRupiah(total)}
              </span>
            </div>
            {cart.uploadedFiles.length > 0 && (
              <p className="mt-4 font-body text-[11px] font-light text-muted-br">
                {cart.uploadedFiles.length} file referensi terlampir
              </p>
            )}
            <p className="mt-4 border-t border-bdr pt-4 font-body text-[11px] font-light text-muted-br">
              Pembayaran via QRIS Bank Mandiri
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
