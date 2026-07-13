"use client"
import { useState } from "react"
import {
  Search,
  Loader2,
  Package,
  CreditCard,
  PenTool,
  Printer,
  Truck,
  CheckCircle2,
  MessageCircle,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { useView } from "@/hooks/useView"
import { useSettings, buildWhatsAppLink } from "@/hooks/useSettings"
import {
  formatRupiah,
  formatTanggalWaktu,
  ORDER_FLOW,
  ORDER_STATUS,
  cn,
} from "@/lib/utils"
import { StatusBadge } from "@/components/store/StatusBadge"
import type { Order } from "@/types"

const STATUS_ICONS: Record<string, any> = {
  new: Package,
  confirmed: CreditCard,
  designing: PenTool,
  printing: Printer,
  shipping: Truck,
  delivered: CheckCircle2,
  cancelled: AlertCircle,
}

export function TrackView() {
  const navigate = useView((s) => s.navigate)
  const settings = useSettings()
  const [orderNumber, setOrderNumber] = useState("")
  const [phone, setPhone] = useState("")
  const [loading, setLoading] = useState(false)
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState("")

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderNumber.trim() || !phone.trim()) {
      toast.error("Nomor pesanan dan nomor HP wajib diisi")
      return
    }
    setLoading(true)
    setError("")
    setOrder(null)
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber.trim())}&phone=${encodeURIComponent(phone.trim())}`
      )
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Pesanan tidak ditemukan")
      } else {
        setOrder(data.order)
      }
    } catch {
      setError("Terjadi kesalahan. Coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  const currentStepIndex = order
    ? ORDER_FLOW.indexOf(order.status as any)
    : -1

  return (
    <div className="mx-auto max-w-[640px] px-5 py-16">
      <div className="mb-10 text-center">
        <p className="eyebrow">Lacak Pesanan</p>
        <h1 className="mt-3 font-display text-[40px] font-normal text-deep">
          Lacak Pesanan Anda
        </h1>
        <div className="divider-rose" />
        <p className="mx-auto mt-4 max-w-md font-body text-sm font-light text-mid">
          Masukkan nomor pesanan dan nomor HP untuk melihat status terkini.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="mb-10 border border-bdr bg-warm p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
              Nomor Pesanan
            </Label>
            <Input
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="ORD-XXXXXXXX-XXXX"
            />
          </div>
          <div>
            <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
              Nomor HP Pemesan
            </Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
            />
          </div>
        </div>
        <Button
          type="submit"
          disabled={loading}
          className="mt-5 h-12 w-full bg-rg border-rg text-white hover:bg-rg-hover hover:border-rg-hover"
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Search className="mr-2 h-4 w-4" />
          )}
          Cek Status
        </Button>
      </form>

      {error && (
        <div className="mb-8 border border-destructive/30 bg-destructive/5 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
          <p className="mt-2 font-body text-[13px] text-destructive">{error}</p>
        </div>
      )}

      {order && (
        <div className="space-y-6">
          {/* Order summary */}
          <div className="border border-bdr bg-warm p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bdr pb-4">
              <div>
                <p className="font-body text-[11px] uppercase tracking-[0.1em] text-mid">
                  Nomor Pesanan
                </p>
                <p className="font-display text-2xl font-medium text-deep">
                  {order.orderNumber}
                </p>
              </div>
              <div className="flex gap-2">
                <StatusBadge status={order.status} />
                <StatusBadge status={order.paymentStatus} type="payment" />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 font-body text-[13px] sm:grid-cols-4">
              <div>
                <p className="font-light text-muted-br">Produk</p>
                <p className="font-medium text-deep">{order.productName}</p>
              </div>
              <div>
                <p className="font-light text-muted-br">Jumlah</p>
                <p className="font-medium text-deep">{order.quantity} lembar</p>
              </div>
              <div>
                <p className="font-light text-muted-br">Total</p>
                <p className="font-medium text-deep">{formatRupiah(order.totalAmount)}</p>
              </div>
              <div>
                <p className="font-light text-muted-br">Tanggal Pesan</p>
                <p className="font-medium text-deep">
                  {formatTanggalWaktu(order.createdAt)}
                </p>
              </div>
            </div>
            {order.trackingNumber && (
              <div className="mt-4 flex items-center gap-2 border-t border-bdr pt-4 font-body text-[13px]">
                <Truck className="h-4 w-4 text-rg" />
                <span className="font-light text-mid">Nomor Resi:</span>
                <span className="font-mono font-medium text-deep">
                  {order.trackingNumber}
                </span>
                <span className="font-light text-muted-br">({order.courier})</span>
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="border border-bdr bg-warm p-6 md:p-8">
            <p className="eyebrow mb-6">Status Pesanan</p>
            <ol className="relative space-y-6">
              {ORDER_FLOW.map((status, idx) => {
                const Icon = STATUS_ICONS[status]
                const isDone = idx <= currentStepIndex
                const isCurrent = idx === currentStepIndex
                const historyEntry = order.statusHistory?.find(
                  (h) => h.status === status
                )
                return (
                  <li key={status} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          "flex h-2.5 w-2.5 items-center justify-center",
                          isDone && "bg-rg",
                          isCurrent && "bg-warm border-2 border-rg",
                          !isDone && !isCurrent && "bg-warm border border-bdr"
                        )}
                      />
                      {idx < ORDER_FLOW.length - 1 && (
                        <div
                          className={cn(
                            "mt-1 h-12 w-px",
                            idx < currentStepIndex ? "bg-rg" : "bg-rg-light"
                          )}
                        />
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <p
                        className={cn(
                          "font-display text-base",
                          isDone ? "text-deep" : "text-muted-br"
                        )}
                      >
                        {ORDER_STATUS[status].label}
                      </p>
                      {historyEntry && (
                        <p className="mt-0.5 font-body text-[11px] font-light text-muted-br">
                          {formatTanggalWaktu(historyEntry.createdAt)}
                          {historyEntry.note ? ` · ${historyEntry.note}` : ""}
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={buildWhatsAppLink(
                settings.whatsapp_number || "6282334225681",
                `Halo, saya ingin menanyakan pesanan saya ${order.orderNumber}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1"
            >
              <Button className="w-full">
                <MessageCircle className="mr-2 h-4 w-4" /> Hubungi Admin
              </Button>
            </a>
            <Button
              onClick={() => navigate("katalog")}
              variant="outline"
              className="flex-1"
            >
              Pesan Lagi
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
