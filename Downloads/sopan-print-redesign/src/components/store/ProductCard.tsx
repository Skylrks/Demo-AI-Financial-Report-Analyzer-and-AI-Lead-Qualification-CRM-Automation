"use client"
import NextImage from "next/image"
import { ProductCardButton } from "./ProductCardButton"
import { formatRupiah } from "@/lib/utils"
import type { Product } from "@/types"

export function ProductCard({ product }: { product: Product }) {
  const image = product.images?.[0] || "/products/produk-1.jpg"
  return (
    <article className="group flex flex-col border border-bdr bg-warm transition-colors duration-200 hover:border-rg-light">
      <div className="relative aspect-square overflow-hidden bg-cream">
        <NextImage
          src={image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {product.badge && (
          <span className="absolute left-0 top-0 bg-rg px-3 py-1.5 font-body text-[9px] font-medium uppercase tracking-[0.16em] text-white">
            {product.badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-[18px]">
        <h3 className="font-display text-xl font-medium leading-tight text-deep transition-colors group-hover:text-rg">
          {product.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 font-body text-[12px] font-light text-mid">
          {product.description}
        </p>
        <div className="mt-auto pt-4">
          <p className="font-body text-[10px] uppercase tracking-[0.1em] text-muted-br">
            Mulai dari
          </p>
          <p className="font-display text-xl font-medium">
            <span className="text-rg">{formatRupiah(product.pricePer100)}</span>
            <span className="ml-1 font-body text-[11px] font-light text-muted-br">
              / 100 lembar
            </span>
          </p>
          <div className="mt-3">
            <ProductCardButton slug={product.slug} />
          </div>
        </div>
      </div>
    </article>
  )
}
