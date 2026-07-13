"use client"
import { useEffect, useState } from "react"
import NextImage from "next/image"
import {
  ArrowRight,
  MessageCircle,
  Check,
  PenTool,
  FileText,
  QrCode,
  Truck,
  Star,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/store/ProductCard"
import { useView } from "@/hooks/useView"
import { useSettings, buildWhatsAppLink } from "@/hooks/useSettings"
import { formatRupiah } from "@/lib/utils"
import type { Product, Testimonial } from "@/types"

const TRUST_BADGES = [
  "Cetak Berkualitas Tinggi",
  "Pengiriman Seluruh Indonesia",
  "Desain Profesional",
  "Pesan Online 24 Jam",
]

const STEPS = [
  {
    no: "01",
    title: "Pilih Desain",
    desc: "Jelajahi katalog dan temukan desain undangan yang sesuai dengan tema pernikahan Anda.",
    icon: PenTool,
  },
  {
    no: "02",
    title: "Isi Data Pengantin",
    desc: "Lengkapi data pengantin, tanggal, tempat, dan jumlah pesanan sesuai kebutuhan.",
    icon: FileText,
  },
  {
    no: "03",
    title: "Bayar via QRIS Mandiri",
    desc: "Selesaikan pembayaran dengan QRIS dari Bank Mandiri atau e-wallet apa pun.",
    icon: QrCode,
  },
  {
    no: "04",
    title: "Terima di Rumah",
    desc: "Undangan dicetak dengan kualitas premium dan dikirim langsung ke alamat Anda.",
    icon: Truck,
  },
]

export function HomeView() {
  const navigate = useView((s) => s.navigate)
  const settings = useSettings()
  const [products, setProducts] = useState<Product[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/testimonials").then((r) => r.json()),
    ])
      .then(([p, t]) => {
        if (!active) return
        setProducts(p.products || [])
        setTestimonials(t.testimonials || [])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const waLink = buildWhatsAppLink(
    settings.whatsapp_number || "6282334225681",
    "Halo Sopan Print, saya ingin bertanya tentang cetak undangan pernikahan."
  )

  const featuredProduct = products[0]

  return (
    <div className="flex flex-col">
      {/* ===== SECTION 1: HERO ===== */}
      <section className="bg-warm">
        <div className="mx-auto grid min-h-[85vh] max-w-[1280px] grid-cols-1 items-center gap-10 px-5 py-16 md:grid-cols-2 md:gap-16 md:px-12 md:py-20">
          {/* Left */}
          <div className="order-2 md:order-1">
            <p className="eyebrow animate-in-up">
              ✦ Cetak Undangan Premium ✦
            </p>
            <h1 className="mt-5 font-display text-[44px] font-normal leading-[1.05] text-deep animate-in-up sm:text-[52px] md:text-[56px]">
              Undangan
              <br />
              Pernikahan
              <br />
              <span className="italic text-rg">Istimewa</span>
            </h1>
            <p className="mt-6 max-w-[360px] font-body text-[14px] font-light leading-[1.7] text-mid animate-in-up">
              Cetak elegan dengan kualitas premium, dikirim ke pintu rumahmu.
              Setiap undangan dibuat dengan penuh perhatian untuk momen yang
              sekali seumur hidup.
            </p>
            <div className="mt-8 flex flex-col gap-3 animate-in-up sm:flex-row">
              <Button
                onClick={() => navigate("katalog")}
                className="h-12 px-7"
              >
                Lihat Katalog <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <a href={waLink} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="h-12 px-7">
                  <MessageCircle className="mr-2 h-4 w-4" /> Hubungi Kami
                </Button>
              </a>
            </div>
          </div>

          {/* Right — Invitation mockup preview */}
          <div className="order-1 flex justify-center md:order-2 md:justify-end">
            <div className="relative h-[340px] w-[260px] border border-bdr bg-warm shadow-sm sm:h-[380px] sm:w-[290px]">
              {/* Inner frame */}
              <div className="absolute inset-[10px] border border-rg-light/60">
                {featuredProduct ? (
                  <NextImage
                    src={featuredProduct.images[0]}
                    alt={featuredProduct.name}
                    fill
                    className="object-cover p-2"
                    sizes="290px"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                    <div className="font-display text-2xl italic text-rg">
                      Siti &amp; Ahmad
                    </div>
                    <div className="mt-3 h-px w-12 bg-rg-light" />
                    <p className="mt-3 font-body text-[10px] uppercase tracking-[0.2em] text-muted-br">
                      15 Desember 2025
                    </p>
                    <p className="mt-1 font-display text-sm italic text-mid">
                      Ballroom Hotel Permata
                    </p>
                  </div>
                )}
              </div>
              {/* Badge */}
              <span className="absolute -left-2 top-6 bg-rg px-3 py-1.5 font-body text-[9px] font-medium uppercase tracking-[0.16em] text-white">
                Terlaris
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECTION 2: TRUST STRIP ===== */}
      <section style={{ background: "var(--deep-brown)" }}>
        <div className="mx-auto flex h-12 max-w-[1280px] items-center justify-center gap-6 px-4 md:gap-[52px] md:overflow-x-auto">
          {TRUST_BADGES.map((label) => (
            <div
              key={label}
              className="flex shrink-0 items-center gap-2"
            >
              <span
                className="h-[3px] w-[3px] shrink-0"
                style={{ background: "var(--rg)" }}
              />
              <span className="font-body text-[10px] font-light tracking-[0.06em] text-rg-light md:text-[11px]">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ===== SECTION 3: FEATURED PRODUCTS ===== */}
      <section className="bg-warm py-20 md:px-12" style={{ padding: "80px 48px" }}>
        <div className="mx-auto max-w-[900px]">
          <div className="mb-12 text-center">
            <p className="eyebrow">Koleksi Pilihan</p>
            <h2 className="section-title mt-3">Pilihan Undangan Terbaik</h2>
            <div className="divider-rose" />
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[4/5] animate-pulse bg-cream" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.slice(0, 6).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <Button
              onClick={() => navigate("katalog")}
              variant="outline"
              className="h-12 px-8"
            >
              Lihat Semua Koleksi <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ===== SECTION 4: CARA PESAN ===== */}
      <section id="cara-pesan" className="bg-cream scroll-mt-20" style={{ padding: "80px 48px" }}>
        <div className="mx-auto max-w-[900px]">
          <div className="mb-14 text-center">
            <p className="eyebrow">Proses Mudah</p>
            <h2 className="section-title mt-3">Cara Pesan</h2>
            <div className="divider-rose" />
          </div>
          <div className="relative grid grid-cols-1 gap-8 md:grid-cols-4 md:gap-6">
            {/* Connector line */}
            <div className="absolute left-[12%] right-[12%] top-[22px] hidden h-px bg-bdr md:block" />
            {STEPS.map((step) => {
              const Icon = step.icon
              return (
                <div key={step.no} className="relative flex flex-col items-center text-center md:items-start md:text-left">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="font-display text-5xl font-light text-rg-light">
                      {step.no}
                    </span>
                    <div className="relative flex h-11 w-11 items-center justify-center border border-rg bg-warm">
                      <Icon className="h-5 w-5 text-rg" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-normal text-deep">
                    {step.title}
                  </h3>
                  <p className="mt-2 font-body text-[12px] font-light leading-[1.65] text-muted-br">
                    {step.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== SECTION 5: TESTIMONI ===== */}
      <section className="bg-warm" style={{ padding: "80px 48px" }}>
        <div className="mx-auto max-w-[900px]">
          <div className="mb-12 text-center">
            <p className="eyebrow">Kata Mereka</p>
            <h2 className="section-title mt-3">Apa Kata Mereka</h2>
            <div className="divider-rose" />
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {(testimonials.length > 0
              ? testimonials
              : [
                  {
                    customerName: "Rina & Bagas",
                    city: "Makassar",
                    rating: 5,
                    review:
                      "Undangannya elegan, hasil cetak rapi dan premium. Pengiriman cepat!",
                  },
                ]
            )
              .slice(0, 3)
              .map((t, i) => (
                <div
                  key={t.id || i}
                  className="flex flex-col border border-bdr bg-warm p-7"
                >
                  <div className="mb-4 flex gap-[3px]" style={{ letterSpacing: "3px" }}>
                    {[...Array(t.rating || 5)].map((_, j) => (
                      <Star key={j} className="h-[13px] w-[13px] fill-rg text-rg" />
                    ))}
                  </div>
                  <p className="flex-1 font-display text-base font-normal italic leading-[1.65] text-deep">
                    &ldquo;{t.review}&rdquo;
                  </p>
                  <div className="mt-6 border-t border-bdr pt-4">
                    <p className="font-body text-[11px] font-medium uppercase tracking-[0.1em] text-rg">
                      {t.customerName}
                    </p>
                    <p className="font-body text-[11px] font-light text-muted-br">
                      {t.city}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* ===== SECTION 6: CTA BANNER ===== */}
      <section style={{ background: "var(--deep-brown)", padding: "80px 48px" }}>
        <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">
          <p className="eyebrow text-rg-light">Siap Memesan?</p>
          <h2 className="mt-4 font-display text-[36px] font-normal leading-tight text-warm md:text-[42px]">
            Wujudkan Undangan
            <br />
            <span className="italic text-rg">Impianmu</span> Sekarang
          </h2>
          <p className="mt-4 font-body text-[13px] font-light tracking-[0.04em] text-rg-light">
            Cetak berkualitas tinggi · Pengiriman seluruh Indonesia · QRIS Mandiri
          </p>
          <Button
            onClick={() => navigate("katalog")}
            className="mt-8 h-12 border border-warm bg-warm px-8 text-deep hover:bg-rg-light hover:text-deep hover:border-rg-light"
          >
            Mulai Pesan <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <div className="mt-5 flex items-center gap-3">
            <span className="h-px w-8 bg-white/20" />
            <span className="font-body text-[10px] uppercase tracking-[0.12em] text-white/30">
              atau
            </span>
            <span className="h-px w-8 bg-white/20" />
          </div>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 border-b border-rg pb-0.5 font-body text-[12px] font-light text-rg-light hover:text-rg"
          >
            Hubungi kami via WhatsApp
          </a>
        </div>
      </section>
    </div>
  )
}
