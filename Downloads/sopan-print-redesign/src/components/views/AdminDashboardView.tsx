"use client"
import { useEffect, useState } from "react"
import {
  ShoppingBag,
  Clock,
  Loader2,
  TrendingUp,
  DollarSign,
  Package,
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/store/StatusBadge"
import { useView } from "@/hooks/useView"
import { formatRupiah } from "@/lib/utils"

interface Stats {
  todayCount: number
  monthCount: number
  unpaidCount: number
  processingCount: number
  monthRevenue: number
}
interface RecentOrder {
  id: string
  orderNumber: string
  customerName: string
  productName: string
  quantity: number
  totalAmount: number
  status: string
  paymentStatus: string
  createdAt: string
}

export function AdminDashboardView() {
  const navigate = useView((s) => s.navigate)
  const [stats, setStats] = useState<Stats | null>(null)
  const [recent, setRecent] = useState<RecentOrder[]>([])
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => {
        if (!active) return
        if (d.stats) setStats(d.stats)
        if (d.recentOrders) setRecent(d.recentOrders)
        if (d.chartData) setChartData(d.chartData)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rg" />
      </div>
    )
  }

  const cards = [
    { label: "Pesanan Hari Ini", value: stats?.todayCount ?? 0, icon: ShoppingBag },
    { label: "Pesanan Bulan Ini", value: stats?.monthCount ?? 0, icon: Package },
    { label: "Belum Dibayar", value: stats?.unpaidCount ?? 0, icon: Clock },
    { label: "Sedang Diproses", value: stats?.processingCount ?? 0, icon: Loader2 },
  ]

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-3xl font-normal text-deep">Dashboard</h1>
        <p className="mt-1 font-body text-[13px] font-light text-mid">
          Ringkasan aktivitas toko Anda
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <div key={c.label} className="border border-bdr bg-warm p-5">
              <div className="flex items-center justify-between">
                <span className="font-body text-[10px] uppercase tracking-[0.1em] text-mid">
                  {c.label}
                </span>
                <Icon className="h-4 w-4 text-rg" />
              </div>
              <p className="mt-3 font-display text-[32px] font-normal text-deep">
                {c.value}
              </p>
            </div>
          )
        })}
      </div>

      {/* Revenue card */}
      <div className="border border-bdr p-6" style={{ background: "var(--deep-brown)" }}>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center bg-rg">
            <DollarSign className="h-5 w-5 text-warm" />
          </div>
          <div>
            <p className="font-body text-[10px] uppercase tracking-[0.1em] text-rg-light">
              Pendapatan Bulan Ini
            </p>
            <p className="font-display text-3xl font-medium text-warm">
              {formatRupiah(stats?.monthRevenue ?? 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="border border-bdr bg-warm p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-normal text-deep">
              Tren Pesanan
            </h2>
            <p className="font-body text-[11px] font-light text-mid">
              30 hari terakhir
            </p>
          </div>
          <TrendingUp className="h-5 w-5 text-rg" />
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5d0c4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#a08070", fontFamily: "Lato" }}
                interval={3}
                axisLine={{ stroke: "#e5d0c4" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#a08070", fontFamily: "Lato" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  border: "1px solid #e5d0c4",
                  borderRadius: 0,
                  fontSize: 12,
                  fontFamily: "Lato",
                }}
                labelStyle={{ color: "#241008", fontWeight: 600 }}
              />
              <Bar dataKey="orders" fill="#c2826e" radius={[0, 0, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent orders */}
      <div className="border border-bdr bg-warm">
        <div className="flex items-center justify-between border-b border-bdr p-5">
          <h2 className="font-display text-xl font-normal text-deep">
            Pesanan Terbaru
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("admin-pesanan")}
          >
            Lihat Semua
          </Button>
        </div>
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
                <th className="hidden px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid sm:table-cell">
                  Produk
                </th>
                <th className="px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid">
                  Total
                </th>
                <th className="px-4 py-3 font-body text-[10px] uppercase tracking-[0.1em] text-mid">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center font-body text-[13px] font-light text-mid"
                  >
                    Belum ada pesanan
                  </td>
                </tr>
              ) : (
                recent.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() =>
                      navigate("admin-pesanan-detail", { orderId: o.id })
                    }
                    className="cursor-pointer border-b border-bdr last:border-0 hover:bg-rg-pale"
                  >
                    <td className="px-4 py-3 font-mono text-[11px] text-deep">
                      {o.orderNumber}
                    </td>
                    <td className="px-4 py-3 font-body text-[13px] font-medium text-deep">
                      {o.customerName}
                    </td>
                    <td className="hidden px-4 py-3 font-body text-[13px] font-light text-mid sm:table-cell">
                      {o.productName}
                    </td>
                    <td className="px-4 py-3 font-body text-[13px] font-medium text-deep">
                      {formatRupiah(o.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
