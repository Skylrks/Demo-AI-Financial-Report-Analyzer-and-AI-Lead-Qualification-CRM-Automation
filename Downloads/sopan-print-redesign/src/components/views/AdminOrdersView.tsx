"use client"
import { useEffect, useState } from "react"
import { Loader2, Search, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StatusBadge } from "@/components/store/StatusBadge"
import { useView } from "@/hooks/useView"
import {
  formatRupiah,
  formatTanggalWaktu,
  ORDER_STATUS,
  PAYMENT_STATUS,
} from "@/lib/utils"
import type { Order } from "@/types"

export function AdminOrdersView() {
  const navigate = useView((s) => s.navigate)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [payment, setPayment] = useState("all")

  useEffect(() => {
    let active = true
    const params = new URLSearchParams()
    if (status !== "all") params.set("status", status)
    if (payment !== "all") params.set("payment", payment)
    if (search) params.set("search", search)
    fetch(`/api/admin/orders?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setOrders(d.orders || [])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [status, payment, search])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-normal text-deep">Pesanan</h1>
        <p className="mt-1 font-body text-[13px] font-light text-mid">
          Kelola semua pesanan masuk
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 border border-bdr bg-warm p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-br" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor pesan / nama / HP..."
            className="pl-10"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-10 w-full border-bdr sm:w-48">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            {Object.entries(ORDER_STATUS).map(([k, v]) => (
              <SelectItem key={k} value={k}>
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={payment} onValueChange={setPayment}>
          <SelectTrigger className="h-10 w-full border-bdr sm:w-48">
            <SelectValue placeholder="Pembayaran" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Bayar</SelectItem>
            {Object.entries(PAYMENT_STATUS).map(([k, v]) => (
              <SelectItem key={k} value={k}>
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="border border-bdr bg-warm">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-rg" />
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center font-body text-[13px] font-light text-mid">
            Tidak ada pesanan ditemukan
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-bdr bg-cream">
                <tr className="text-left">
                  <th className="px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid">
                    Nomor
                  </th>
                  <th className="px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid">
                    Pemesan
                  </th>
                  <th className="hidden px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid md:table-cell">
                    Produk
                  </th>
                  <th className="hidden px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid sm:table-cell">
                    Qty
                  </th>
                  <th className="px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid">
                    Total
                  </th>
                  <th className="px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid">
                    Bayar
                  </th>
                  <th className="px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid">
                    Status
                  </th>
                  <th className="hidden px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid lg:table-cell">
                    Tanggal
                  </th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-b border-bdr last:border-0 hover:bg-rg-pale"
                  >
                    <td className="px-4 py-3 font-mono text-[11px] text-deep">
                      {o.orderNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-body text-[13px] font-medium text-deep">
                        {o.customerName}
                      </p>
                      <p className="font-body text-[11px] font-light text-muted-br">
                        {o.customerPhone}
                      </p>
                    </td>
                    <td className="hidden px-4 py-3 font-body text-[13px] font-light text-mid md:table-cell">
                      {o.productName}
                    </td>
                    <td className="hidden px-4 py-3 font-body text-[13px] text-deep sm:table-cell">
                      {o.quantity}
                    </td>
                    <td className="px-4 py-3 font-body text-[13px] font-medium text-deep">
                      {formatRupiah(o.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.paymentStatus} type="payment" />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="hidden px-4 py-3 font-body text-[11px] font-light text-muted-br lg:table-cell">
                      {formatTanggalWaktu(o.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                          navigate("admin-pesanan-detail", { orderId: o.id })
                        }
                        aria-label="Lihat detail"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="font-body text-[11px] font-light text-muted-br">
        Total: {orders.length} pesanan
      </p>
    </div>
  )
}
