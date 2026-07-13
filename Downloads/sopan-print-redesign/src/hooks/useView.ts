import { create } from "zustand"
import type { ViewName, ViewState } from "@/types"

function parseHash(hash: string): ViewState {
  // remove leading # and optional /
  let h = hash.replace(/^#/, "").replace(/^\//, "")
  if (!h || h === "") return { view: "home" }

  const parts = h.split("/").filter(Boolean)

  // admin routes
  if (parts[0] === "admin") {
    if (parts[1] === "login") return { view: "admin-login" }
    if (parts[1] === "pesanan") {
      if (parts[2]) return { view: "admin-pesanan-detail", orderId: parts[2] }
      return { view: "admin-pesanan" }
    }
    if (parts[1] === "produk") {
      if (parts[2] === "baru") return { view: "admin-produk-baru" }
      if (parts[2]) return { view: "admin-produk-edit", orderId: parts[2] }
      return { view: "admin-produk" }
    }
    if (parts[1] === "testimoni") return { view: "admin-testimoni" }
    if (parts[1] === "pengaturan") return { view: "admin-pengaturan" }
    return { view: "admin-dashboard" }
  }

  // store routes
  switch (parts[0]) {
    case "katalog":
      return { view: "katalog" }
    case "produk":
      return { view: "produk", slug: parts[1] }
    case "checkout":
      return { view: "checkout" }
    case "pembayaran":
      return { view: "pembayaran", orderId: parts[1] }
    case "lacak":
      return { view: "lacak" }
    case "pesanan":
      return { view: "pesanan", orderId: parts[1] }
    case "tentang":
      return { view: "tentang" }
    case "kontak":
      return { view: "kontak" }
    default:
      return { view: "home" }
  }
}

function stateToHash(state: ViewState): string {
  switch (state.view) {
    case "home":
      return "#/"
    case "katalog":
      return "#/katalog"
    case "produk":
      return `#/produk/${state.slug || ""}`
    case "checkout":
      return "#/checkout"
    case "pembayaran":
      return `#/pembayaran/${state.orderId || ""}`
    case "lacak":
      return "#/lacak"
    case "pesanan":
      return `#/pesanan/${state.orderId || ""}`
    case "tentang":
      return "#/tentang"
    case "kontak":
      return "#/kontak"
    case "admin-login":
      return "#/admin/login"
    case "admin-dashboard":
      return "#/admin"
    case "admin-pesanan":
      return "#/admin/pesanan"
    case "admin-pesanan-detail":
      return `#/admin/pesanan/${state.orderId || ""}`
    case "admin-produk":
      return "#/admin/produk"
    case "admin-produk-baru":
      return "#/admin/produk/baru"
    case "admin-produk-edit":
      return `#/admin/produk/${state.orderId || ""}`
    case "admin-testimoni":
      return "#/admin/testimoni"
    case "admin-pengaturan":
      return "#/admin/pengaturan"
    default:
      return "#/"
  }
}

interface ViewStore extends ViewState {
  navigate: (view: ViewName, params?: Partial<ViewState>) => void
  back: () => void
  hydrate: () => void
}

export const useView = create<ViewStore>((set, get) => ({
  view: "home",
  navigate: (view, params = {}) => {
    const newState: ViewState = { view, ...params }
    if (typeof window !== "undefined") {
      window.location.hash = stateToHash(newState)
    }
    set(newState)
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
    }
  },
  back: () => {
    if (typeof window !== "undefined") {
      window.history.back()
    }
  },
  hydrate: () => {
    if (typeof window === "undefined") return
    const state = parseHash(window.location.hash)
    set(state)
  },
}))

// Setup hashchange listener (called once on mount in the app)
let listenerAttached = false
export function attachHashListener() {
  if (typeof window === "undefined" || listenerAttached) return
  listenerAttached = true
  window.addEventListener("hashchange", () => {
    const state = parseHash(window.location.hash)
    useView.setState(state)
    window.scrollTo({ top: 0 })
  })
  // initial parse
  const state = parseHash(window.location.hash)
  useView.setState(state)
}

export function isAdminView(view: ViewName): boolean {
  return view.startsWith("admin-") && view !== "admin-login"
}
