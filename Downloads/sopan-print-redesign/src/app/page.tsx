"use client"
import { useEffect } from "react"
import { attachHashListener, useView } from "@/hooks/useView"
import { isAdminView } from "@/hooks/useView"

// Store components
import { Header } from "@/components/store/Header"
import { Footer } from "@/components/store/Footer"
import { WhatsAppButton } from "@/components/store/WhatsAppButton"

// Store views
import { HomeView } from "@/components/views/HomeView"
import { CatalogView } from "@/components/views/CatalogView"
import { ProductDetailView } from "@/components/views/ProductDetailView"
import { CheckoutView } from "@/components/views/CheckoutView"
import { PaymentView } from "@/components/views/PaymentView"
import { TrackView } from "@/components/views/TrackView"
import { AboutView } from "@/components/views/AboutView"
import { ContactView } from "@/components/views/ContactView"

// Admin
import { AdminShell } from "@/components/admin/AdminShell"
import { AdminLoginView } from "@/components/views/AdminLoginView"
import { AdminDashboardView } from "@/components/views/AdminDashboardView"
import { AdminOrdersView } from "@/components/views/AdminOrdersView"
import { AdminOrderDetailView } from "@/components/views/AdminOrderDetailView"
import { AdminProductsView } from "@/components/views/AdminProductsView"
import { AdminProductFormView } from "@/components/views/AdminProductFormView"
import { AdminTestimonialsView } from "@/components/views/AdminTestimonialsView"
import { AdminSettingsView } from "@/components/views/AdminSettingsView"

export default function Home() {
  const view = useView((s) => s.view)
  const slug = useView((s) => s.slug)
  const orderId = useView((s) => s.orderId)

  useEffect(() => {
    attachHashListener()
  }, [])

  // Admin login: full screen, no chrome
  if (view === "admin-login") {
    return <AdminLoginView />
  }

  // Other admin views: wrapped in AdminShell (auth guard inside)
  if (isAdminView(view)) {
    let content: React.ReactNode = null
    switch (view) {
      case "admin-dashboard":
        content = <AdminDashboardView />
        break
      case "admin-pesanan":
        content = <AdminOrdersView />
        break
      case "admin-pesanan-detail":
        content = <AdminOrderDetailView orderId={orderId!} />
        break
      case "admin-produk":
        content = <AdminProductsView />
        break
      case "admin-produk-baru":
        content = <AdminProductFormView />
        break
      case "admin-produk-edit":
        content = <AdminProductFormView productId={orderId} />
        break
      case "admin-testimoni":
        content = <AdminTestimonialsView />
        break
      case "admin-pengaturan":
        content = <AdminSettingsView />
        break
      default:
        content = <AdminDashboardView />
    }
    return <AdminShell>{content}</AdminShell>
  }

  // Store views: header + main + footer + floating WA
  let mainContent: React.ReactNode
  switch (view) {
    case "home":
      mainContent = <HomeView />
      break
    case "katalog":
      mainContent = <CatalogView />
      break
    case "produk":
      mainContent = <ProductDetailView slug={slug || ""} />
      break
    case "checkout":
      mainContent = <CheckoutView />
      break
    case "pembayaran":
      mainContent = <PaymentView orderId={orderId || ""} />
      break
    case "lacak":
    case "pesanan":
      mainContent = <TrackView />
      break
    case "tentang":
      mainContent = <AboutView />
      break
    case "kontak":
      mainContent = <ContactView />
      break
    default:
      mainContent = <HomeView />
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">{mainContent}</main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
