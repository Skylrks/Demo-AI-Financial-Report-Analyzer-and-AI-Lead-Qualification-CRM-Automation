import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Product, BridesDetails, UploadedFileRef } from "@/types"
import { calculateSubtotal } from "@/lib/utils"

interface CartState {
  product: Product | null
  quantity: number
  bridesDetails: BridesDetails | null
  uploadedFiles: UploadedFileRef[]
  setProduct: (product: Product) => void
  setQuantity: (qty: number) => void
  setBridesDetails: (details: BridesDetails) => void
  addFile: (file: UploadedFileRef) => void
  removeFile: (index: number) => void
  calculateSubtotal: () => number
  clearCart: () => void
  hasValidCart: () => boolean
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      product: null,
      quantity: 100,
      bridesDetails: null,
      uploadedFiles: [],
      setProduct: (product) =>
        set((s) => ({
          product,
          quantity:
            s.product?.id === product.id ? s.quantity : product.minQuantity || 100,
        })),
      setQuantity: (quantity) => set({ quantity }),
      setBridesDetails: (bridesDetails) => set({ bridesDetails }),
      addFile: (file) =>
        set((s) => ({ uploadedFiles: [...s.uploadedFiles, file] })),
      removeFile: (index) =>
        set((s) => ({ uploadedFiles: s.uploadedFiles.filter((_, i) => i !== index) })),
      calculateSubtotal: () => {
        const { product, quantity } = get()
        if (!product) return 0
        return calculateSubtotal(product.pricePer100, quantity)
      },
      clearCart: () =>
        set({
          product: null,
          quantity: 100,
          bridesDetails: null,
          uploadedFiles: [],
        }),
      hasValidCart: () => {
        const { product, quantity, bridesDetails } = get()
        if (!product) return false
        if (quantity < (product.minQuantity || 50)) return false
        if (!bridesDetails) return false
        if (!bridesDetails.brideName || !bridesDetails.groomName) return false
        return true
      },
    }),
    {
      name: "sopan-cart",
      partialize: (s) => ({
        product: s.product,
        quantity: s.quantity,
        bridesDetails: s.bridesDetails,
        uploadedFiles: s.uploadedFiles,
      }),
    }
  )
)
