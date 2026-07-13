"use client"
import { useEffect, useState } from "react"
import {
  ArrowLeft,
  Loader2,
  Save,
  MessageCircle,
  Truck,
  Paperclip,
} from "lucide-react"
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
import { StatusBadge } from "@/components/store/StatusBadge"
import { toast } from "sonner"
import { useView } from "@/hooks/useView"
import { useSettings, buildWhatsAppLink } from "@/hooks/useSettings"
import {
  formatRupiah,
  formatTanggalWaktu,
  ORDER_STATUS,
  ORDER_FLOW,
  formatTanggal,
} from "@/lib/utils"
import type { Order } from "@/types"

export function AdminOrderDetailView({ orderId }: { orderId: string }) {
  const navigate = useView((s) => s.navigate)
  const settings = useSettings()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newStatus, setNewStatus] = useState("")
  const [trackingNumber, setTrackingNumber] = useState("")
  const [adminNotes, setAdminNotes] = useState("")

  useEffect(() => {
    let active = true
    fetch(`/api/orders/${orderId}`)
      .then((r) => r.json())
      .then((d) => {
        if (!active) return
        if (d.order) {
          setOrder(d.order)
          setNewStatus(d.order.status)
          setTrackingNumber(d.order.trackingNumber || "")
          setAdminNotes(d.order.adminNotes || "")
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [orderId])

  const handleSave = async () => {
    setSaving(true)
    try {
      const body: any = {}
      if (newStatus !== order?.status) body.status = newStatus
      if (trackingNumber !== (order?.trackingNumber || ""))
        body.trackingNumber = trackingNumber
      if (adminNotes !== (order?.adminNotes || "")) body.adminNotes = adminNotes

      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (res.ok && data.order) {
        setOrder(data.order)
        toast.success("Pesanan diperbarui")
      } else {
        toast.error(data.error || "Gagal memperbarui")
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

  if (!order) {
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <p className="font-display text-2xl text-deep">Pesanan tidak ditemukan</p>
        <Button onClick={() => navigate("admin-pesanan")} className="mt-4">
          Kembali
        </Button>
      </div>
    )
  }

  const waLink = buildWhatsAppLink(
    order.customerPhone,
    `Halo ${order.customerName}, terkait pesanan Anda ${order.orderNumber} di Sopan Print...`
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            onClick={() => navigate("admin-pesanan")}
            className="mb-2 inline-flex items-center gap-2 font-body text-[11px] uppercase tracking-[0.12em] text-mid hover:text-rg"
          >
            <ArrowLeft className="h-3 w-3" /> Pesanan
          </button>
          <h1 className="font-display text-3xl font-normal text-deep">
            {order.orderNumber}
          </h1>
          <p className="mt-1 font-body text-[12px] font-light text-mid">
            {formatTanggalWaktu(order.createdAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <StatusBadge status={order.status} />
          <StatusBadge status={order.paymentStatus} type="payment" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: order details */}
        <div className="space-y-6 lg:col-span-2">
          <Section title="Data Pemesan">
            <Grid>
              <Field label="Nama" value={order.customerName} />
              <Field label="No. HP" value={order.customerPhone} />
              <Field label="Email" value={order.customerEmail || "-"} />
            </Grid>
          </Section>

          <Section title="Data Pengantin">
            <Grid>
              <Field label="Pengantin Wanita" value={order.brideName} />
              <Field label="Pengantin Pria" value={order.groomName} />
              <Field label="Tanggal" value={formatTanggal(order.weddingDate)} />
              <Field label="Jam" value={order.weddingTime} />
              <Field label="Tempat" value={order.venueName} />
              <Field label="Alamat Tempat" value={order.venueAddress} full />
              {order.customNotes && (
                <Field label="Catatan Pemesan" value={order.customNotes} full />
              )}
            </Grid>
          </Section>

          <Section title="Produk & Harga">
            <Grid>
              <Field label="Produk" value={order.productName} />
              <Field label="Jumlah" value={`${order.quantity} lembar`} />
              <Field
                label="Harga/100 lbr"
                value={formatRupiah(order.pricePer100)}
              />
              <Field label="Subtotal" value={formatRupiah(order.subtotal)} />
              <Field label="Ongkir" value={formatRupiah(order.shippingCost)} />
              <Field
                label="Total"
                value={formatRupiah(order.totalAmount)}
                highlight
              />
            </Grid>
          </Section>

          <Section title="Pengiriman">
            <Grid>
              <Field label="Penerima" value={order.recipientName} />
              <Field label="HP Penerima" value={order.recipientPhone} />
              <Field label="Alamat" value={order.shippingAddress} full />
              <Field label="Kota" value={order.city} />
              <Field label="Provinsi" value={order.province} />
              <Field label="Kode Pos" value={order.postalCode} />
              <Field label="Ekspedisi" value={order.courier || "-"} />
              <Field
                label="No. Resi"
                value={order.trackingNumber || "Belum ada"}
              />
            </Grid>
          </Section>

          {order.uploads && order.uploads.length > 0 && (
            <Section title="File Referensi">
              <div className="flex flex-wrap gap-3">
                {order.uploads.map((u) => (
                  <a
                    key={u.id}
                    href={u.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 border border-bdr px-3 py-2 font-body text-[12px] font-light text-deep hover:bg-cream"
                  >
                    <Paperclip className="h-3 w-3 text-rg" />
                    {u.caption || u.fileUrl.split("/").pop()}
                  </a>
                ))}
              </div>
            </Section>
          )}

          {order.statusHistory && order.statusHistory.length > 0 && (
            <Section title="Riwayat Status">
              <ol className="space-y-3">
                {order.statusHistory.map((h) => (
                  <li
                    key={h.id}
                    className="flex items-start gap-3 border-l-2 border-rg-light pl-4"
                  >
                    <div>
                      <p className="font-body text-[13px] font-medium text-deep">
                        {ORDER_STATUS[h.status as keyof typeof ORDER_STATUS]
                          ?.label || h.status}
                      </p>
                      <p className="font-body text-[11px] font-light text-muted-br">
                        {formatTanggalWaktu(h.createdAt)}
                        {h.note ? ` · ${h.note}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Section>
          )}
        </div>

        {/* Right: actions */}
        <div className="space-y-6">
          <Section title="Kelola Pesanan">
            <div className="space-y-4">
              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Status Pesanan
                </Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger className="h-10 border-bdr">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[...ORDER_FLOW, "cancelled"].map((s) => (
                      <SelectItem key={s} value={s}>
                        {ORDER_STATUS[s as keyof typeof ORDER_STATUS]?.label || s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Nomor Resi Pengiriman
                </Label>
                <div className="relative">
                  <Truck className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-br" />
                  <Input
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="Masukkan no. resi"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                  Catatan Admin (internal)
                </Label>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={4}
                  placeholder="Catatan internal..."
                />
              </div>

              <Button
                onClick={handleSave}
                disabled={saving}
                className="w-full"
              >
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Simpan Perubahan
              </Button>
            </div>
          </Section>

          <Section title="Hubungi Pemesan">
            <a href={waLink} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="w-full">
                <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp Pemesan
              </Button>
            </a>
          </Section>
        </div>
      </div>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="border border-bdr bg-warm p-5">
      <p className="eyebrow mb-4">{title}</p>
      {children}
    </div>
  )
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
}

function Field({
  label,
  value,
  full,
  highlight,
}: {
  label: string
  value: string
  full?: boolean
  highlight?: boolean
}) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <p className="font-body text-[10px] uppercase tracking-[0.1em] text-muted-br">
        {label}
      </p>
      <p
        className={`mt-0.5 font-body text-[13px] ${
          highlight
            ? "font-display text-lg font-medium text-rg"
            : "font-medium text-deep"
        }`}
      >
        {value}
      </p>
    </div>
  )
}
