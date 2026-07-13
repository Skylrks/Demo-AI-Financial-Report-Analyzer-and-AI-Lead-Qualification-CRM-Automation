"use client"
import { useEffect, useState, useCallback } from "react"
import NextImage from "next/image"
import {
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  MessageCircle,
  Search,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { useView } from "@/hooks/useView"
import { useSettings, buildWhatsAppLink } from "@/hooks/useSettings"
import { formatRupiah, formatTanggalWaktu } from "@/lib/utils"
import type { Order } from "@/types"

export function PaymentView({ orderId }: { orderId: string }) {
  const navigate = useView((s) => s.navigate)
  const settings = useSettings()
  const [order, setOrder] = useState<Order | null>(null)
  const [bank, setBank] = useState<{
    name: string
    accountNumber: string
    accountName: string
  } | null>(null)
  const [qrisUrl, setQrisUrl] = useState("/products/qris.png")
  const [expiresAt, setExpiresAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(false)
  const [simulating, setSimulating] = useState(false)
  const [timeLeft, setTimeLeft] = useState("")

  const fetchOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders?id=${orderId}`)
      const data = await res.json()
      if (data.order) {
        setOrder(data.order)
        return data.order
      }
    } catch {
      // ignore
    }
    return null
  }, [orderId])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const createRes = await fetch("/api/payment/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        })
        const createData = await createRes.json()
        if (!active) return
        if (createData.order) setOrder(createData.order)
        if (createData.bank) setBank(createData.bank)
        if (createData.qrisImageUrl) setQrisUrl(createData.qrisImageUrl)
        if (createData.expiresAt) setExpiresAt(createData.expiresAt)
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [orderId])

  useEffect(() => {
    if (!order || order.paymentStatus === "paid" || order.paymentStatus === "expired")
      return
    const interval = setInterval(async () => {
      const updated = await fetchOrder()
      if (updated && updated.paymentStatus === "paid") {
        setOrder(updated)
      }
    }, 10000)
    return () => clearInterval(interval)
  }, [order, fetchOrder])

  useEffect(() => {
    if (!expiresAt) return
    const tick = () => {
      const diff = new Date(expiresAt).getTime() - Date.now()
      if (diff <= 0) {
        setTimeLeft("Waktu habis")
        return
      }
      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setTimeLeft(
        `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      )
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [expiresAt])

  const handleConfirmPaid = async () => {
    setConfirming(true)
    try {
      const res = await fetch("/api/payment/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      })
      const data = await res.json()
      if (res.ok && data.order) {
        setOrder(data.order)
        toast.success("Konfirmasi tercatat. Tim kami akan memverifikasi pembayaran Anda.")
      } else {
        toast.error(data.error || "Gagal mengkonfirmasi")
      }
    } finally {
      setConfirming(false)
    }
  }

  const handleSimulateSuccess = async () => {
    if (!order) return
    setSimulating(true)
    try {
      const res = await fetch("/api/payment/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_number: order.orderNumber,
          transaction_status: "settlement",
        }),
      })
      const data = await res.json()
      if (res.ok && data.order) {
        setOrder(data.order)
        toast.success("Pembayaran berhasil dikonfirmasi!")
      }
    } finally {
      setSimulating(false)
    }
  }

  const copyAccount = () => {
    if (bank?.accountNumber) {
      navigator.clipboard.writeText(bank.accountNumber)
      toast.success("Nomor rekening disalin")
    }
  }

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-5">
        <Loader2 className="h-8 w-8 animate-spin text-rg" />
        <p className="mt-4 font-body text-sm font-light text-mid">
          Memuat pembayaran...
        </p>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center px-5 py-24 text-center">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <h1 className="mt-4 font-display text-3xl text-deep">
          Pesanan tidak ditemukan
        </h1>
        <Button onClick={() => navigate("katalog")} className="mt-6">
          Kembali ke Katalog
        </Button>
      </div>
    )
  }

  // SUCCESS state
  if (order.paymentStatus === "paid") {
    return (
      <div className="mx-auto max-w-[480px] px-5 py-16">
        <div className="animate-fade-slide border border-rg bg-rg-pale p-8 text-center md:p-10">
          <CheckCircle2 className="mx-auto h-12 w-12 text-rg" />
          <h1 className="mt-6 font-display text-[24px] font-normal text-deep">
            Pembayaran Dikonfirmasi!
          </h1>
          <p className="mt-2 font-body text-[13px] font-light text-mid">
            Terima kasih! Pesanan Anda telah kami terima dan akan segera
            diproses.
          </p>
          <div className="mt-8 w-full border-t border-rg-border pt-6 text-left">
            <div className="flex justify-between py-1 font-body text-[13px]">
              <span className="font-light text-mid">Nomor Pesanan</span>
              <span className="font-medium text-deep">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between py-1 font-body text-[13px]">
              <span className="font-light text-mid">Produk</span>
              <span className="font-medium text-deep">{order.productName}</span>
            </div>
            <div className="flex justify-between py-1 font-body text-[13px]">
              <span className="font-light text-mid">Jumlah</span>
              <span className="font-medium text-deep">{order.quantity} lembar</span>
            </div>
            <div className="flex justify-between py-1 font-body text-[13px]">
              <span className="font-light text-mid">Total Dibayar</span>
              <span className="font-medium text-deep">{formatRupiah(order.totalAmount)}</span>
            </div>
            <div className="flex justify-between py-1 font-body text-[13px]">
              <span className="font-light text-mid">Status</span>
              <span className="font-medium text-rg">Lunas</span>
            </div>
          </div>
          <div className="mt-8 flex w-full flex-col gap-3">
            <Button
              onClick={() => navigate("lacak")}
              variant="outline"
              className="w-full"
            >
              <Search className="mr-2 h-4 w-4" /> Lacak Pesanan
            </Button>
            <a
              href={buildWhatsAppLink(
                settings.whatsapp_number || "6282334225681",
                `Halo, saya baru saja membayar pesanan ${order.orderNumber}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button className="w-full">
                <MessageCircle className="mr-2 h-4 w-4" /> Hubungi Admin
              </Button>
            </a>
          </div>
        </div>
      </div>
    )
  }

  // PENDING payment
  return (
    <div className="mx-auto max-w-[480px] px-5 py-16">
      <div className="border border-bdr bg-warm p-8 md:p-10">
        <h1 className="font-display text-[28px] font-normal text-deep">
          Selesaikan Pembayaran
        </h1>
        <p className="mt-1 font-body text-[12px] font-light text-mid">
          Pesanan {order.orderNumber} · {formatTanggalWaktu(order.createdAt)}
        </p>

        {/* Order info box */}
        <div className="mt-6 border border-rg-border bg-rg-pale p-4">
          <div className="flex items-center justify-between">
            <span className="font-body text-[11px] uppercase tracking-[0.1em] text-mid">
              Total Tagihan
            </span>
            <span className="font-display text-[32px] font-medium text-rg">
              {formatRupiah(order.totalAmount)}
            </span>
          </div>
        </div>

        {/* Countdown */}
        <div className="mt-5">
          <p className="font-body text-[11px] uppercase tracking-[0.1em] text-mid">
            Batas waktu pembayaran
          </p>
          <p className="mt-1 font-display text-2xl text-deep">{timeLeft || "24:00:00"}</p>
          <div className="mt-2 h-[3px] w-full bg-rg-light">
            <div className="h-full bg-rg" style={{ width: "100%" }} />
          </div>
        </div>

        {/* QRIS */}
        <div className="mt-6 border-2 border-dashed border-rg-border p-6 text-center">
          <p className="font-body text-[11px] font-light text-mid">
            Scan QR Code ini
          </p>
          <div className="mx-auto mt-3 h-[200px] w-[200px] border border-bdr bg-warm p-2">
            <NextImage
              src={qrisUrl}
              alt="QRIS Code"
              width={200}
              height={200}
              className="h-full w-full object-contain"
            />
          </div>
          <p className="mt-3 font-body text-[10px] uppercase tracking-[0.12em] text-muted-br">
            QRIS · Semua Bank & E-Wallet
          </p>
        </div>

        {/* Bank info */}
        <div className="mt-6 border border-bdr bg-cream p-4">
          <p className="font-body text-[11px] uppercase tracking-[0.1em] text-mid">
            Atau Transfer Manual
          </p>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-body text-[12px] font-light text-mid">Bank</span>
              <span className="font-body text-[13px] font-medium text-deep">
                {bank?.name || "Bank Mandiri"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-[12px] font-light text-mid">No. Rekening</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[14px] font-medium text-deep">
                  {bank?.accountNumber || "1440098765432"}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={copyAccount}
                  aria-label="Salin nomor rekening"
                  className="h-7 w-7"
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-[12px] font-light text-mid">Atas Nama</span>
              <span className="font-body text-[13px] font-medium text-deep">
                {bank?.accountName || "Toko Sopan Utama"}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3">
          <Button
            onClick={handleConfirmPaid}
            disabled={confirming}
            className="w-full h-12"
          >
            {confirming ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="mr-2 h-4 w-4" />
            )}
            Saya Sudah Bayar
          </Button>

          <Button
            onClick={handleSimulateSuccess}
            disabled={simulating}
            variant="outline"
            className="h-9 border-dashed border-muted-br text-[10px] text-muted-br"
          >
            {simulating ? (
              <Loader2 className="mr-2 h-3 w-3 animate-spin" />
            ) : null}
            Simulasi: Pembayaran Diterima (Demo)
          </Button>

          <div className="flex gap-3">
            <a
              href={buildWhatsAppLink(
                settings.whatsapp_number || "6282334225681",
                `Halo, saya ingin konfirmasi pembayaran untuk pesanan ${order.orderNumber}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1"
            >
              <Button variant="outline" className="w-full">
                <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp
              </Button>
            </a>
            <Button
              onClick={() => navigate("lacak")}
              variant="link"
              className="flex-1"
            >
              Lacak Pesanan
            </Button>
          </div>
        </div>

        <div className="mt-6 border-t border-bdr pt-4">
          <p className="font-body text-[11px] font-light text-muted-br">
            <Clock className="mr-1 inline h-3 w-3" />
            Pembayaran akan diverifikasi otomatis dalam 1×24 jam. Simpan bukti
            pembayaran jika transfer manual.
          </p>
        </div>
      </div>
    </div>
  )
}
