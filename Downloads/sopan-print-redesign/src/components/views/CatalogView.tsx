"use client"
import { useEffect, useState, useMemo } from "react"
import { ProductCard } from "@/components/store/ProductCard"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import type { Product } from "@/types"

type SortKey = "terbaru" | "termurah" | "termahal" | "terlaris"

export function CatalogView() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState<SortKey>("terbaru")

  useEffect(() => {
    let active = true
    fetch("/api/products")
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

  const sorted = useMemo(() => {
    const arr = [...products]
    switch (sort) {
      case "termurah":
        return arr.sort((a, b) => a.pricePer100 - b.pricePer100)
      case "termahal":
        return arr.sort((a, b) => b.pricePer100 - a.pricePer100)
      case "terlaris":
        return arr.sort(
          (a, b) =>
            (a.badge === "Terlaris" ? -1 : 0) - (b.badge === "Terlaris" ? -1 : 0)
        )
      default:
        return arr.sort((a, b) => a.sortOrder - b.sortOrder)
    }
  }, [products, sort])

  return (
    <div className="bg-warm">
      {/* Header */}
      <section className="bg-cream px-5 py-14 text-center md:px-12">
        <p className="eyebrow">Koleksi Lengkap</p>
        <h1 className="mt-3 font-display text-[44px] font-normal leading-tight text-deep">
          Katalog Undangan
        </h1>
        <div className="divider-rose" />
        <p className="mx-auto mt-4 max-w-md font-body text-sm font-light text-mid">
          Temukan desain undangan pernikahan yang sempurna untuk hari bahagia
          Anda.
        </p>
      </section>

      {/* Filter bar */}
      <div className="border-b border-bdr bg-warm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-4 md:px-12">
          <p className="font-body text-[13px] font-light text-mid">
            {loading ? "Memuat..." : `${sorted.length} desain tersedia`}
          </p>
          <div className="flex items-center gap-3">
            <span className="hidden font-body text-[10px] uppercase tracking-[0.1em] text-muted-br sm:inline">
              Urutkan
            </span>
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="h-9 w-40 border-bdr">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="terbaru">Terbaru</SelectItem>
                <SelectItem value="terlaris">Terlaris</SelectItem>
                <SelectItem value="termurah">Harga Terendah</SelectItem>
                <SelectItem value="termahal">Harga Tertinggi</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-12">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="aspect-square w-full bg-cream" />
                <Skeleton className="h-6 w-2/3 bg-cream" />
                <Skeleton className="h-4 w-1/3 bg-cream" />
              </div>
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center border border-dashed border-bdr py-24 text-center">
            <p className="font-display text-2xl text-deep">Belum ada produk</p>
            <p className="mt-2 font-body text-sm font-light text-mid">
              Coba periksa kembali nanti.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
