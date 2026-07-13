"use client"
import { ORDER_STATUS, PAYMENT_STATUS, cn } from "@/lib/utils"

export function StatusBadge({
  status,
  type = "order",
  className,
}: {
  status: string
  type?: "order" | "payment"
  className?: string
}) {
  // Override colors with the warm palette
  const ORDER_COLORS: Record<string, string> = {
    new: "bg-cream text-mid",
    confirmed: "bg-rg-pale text-rg",
    designing: "bg-rg-pale text-rg",
    printing: "bg-cream-dark text-mid",
    shipping: "bg-rg-pale text-rg",
    delivered: "bg-[#e8f0ec] text-[#3a7d5a]",
    cancelled: "bg-[#f4e0e0] text-[#b54040]",
  }
  const PAYMENT_COLORS: Record<string, string> = {
    pending: "bg-cream-dark text-mid",
    paid: "bg-[#e8f0ec] text-[#3a7d5a]",
    expired: "bg-cream text-muted-br",
    refunded: "bg-[#f4e0e0] text-[#b54040]",
  }

  const config =
    type === "payment"
      ? PAYMENT_STATUS[status as keyof typeof PAYMENT_STATUS]
      : ORDER_STATUS[status as keyof typeof ORDER_STATUS]

  const label = config?.label || status
  const color =
    type === "payment"
      ? PAYMENT_COLORS[status] || "bg-cream text-mid"
      : ORDER_COLORS[status] || "bg-cream text-mid"

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 text-[10px] font-body font-medium tracking-[0.1em] uppercase whitespace-nowrap",
        color,
        className
      )}
    >
      {label}
    </span>
  )
}
