"use client"
import { Button } from "@/components/ui/button"
import { useView } from "@/hooks/useView"

export function ProductCardButton({ slug }: { slug: string }) {
  const navigate = useView((s) => s.navigate)
  return (
    <Button
      onClick={() => navigate("produk", { slug })}
      variant="outline"
      className="w-full"
    >
      Pesan Sekarang
    </Button>
  )
}
