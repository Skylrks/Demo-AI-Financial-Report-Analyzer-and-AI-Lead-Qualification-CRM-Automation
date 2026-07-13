"use client"
import { MessageCircle, Instagram, MapPin, Clock, Mail } from "lucide-react"
import { useView } from "@/hooks/useView"
import { useSettings, buildWhatsAppLink } from "@/hooks/useSettings"
import type { ViewName } from "@/types"

export function Footer() {
  const navigate = useView((s) => s.navigate)
  const settings = useSettings()
  const waLink = buildWhatsAppLink(
    settings.whatsapp_number || "6282334225681",
    "Halo Sopan Print, saya ingin bertanya tentang undangan."
  )

  const nav: Array<{ label: string; view: ViewName }> = [
    { label: "Beranda", view: "home" },
    { label: "Katalog", view: "katalog" },
    { label: "Tentang", view: "tentang" },
    { label: "Kontak", view: "kontak" },
  ]
  const services: Array<{ label: string; view: ViewName }> = [
    { label: "Undangan Pernikahan", view: "katalog" },
    { label: "Cara Pesan", view: "home" },
    { label: "Lacak Pesanan", view: "lacak" },
    { label: "Keranjang", view: "checkout" },
  ]

  return (
    <footer className="mt-auto" style={{ background: "#180A04" }}>
      <div className="mx-auto max-w-[1280px] px-5 py-14 md:px-12 md:py-[52px]">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4 md:gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <h3 className="font-display text-[22px] font-medium tracking-[0.04em]">
              <span className="text-warm">Sopan</span>{" "}
              <span className="text-rg">Print</span>
            </h3>
            <p className="mt-2 font-display text-[13px] italic text-white/30">
              {settings.tagline || "Cetak Kenangan, Kirim Kebahagiaan"}
            </p>
            <div className="mt-5 space-y-2">
              <p className="flex items-start gap-2 font-body text-[12px] font-light text-white/25">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {settings.store_address || "Bulukumba, Sulawesi Selatan"}
              </p>
              <p className="flex items-start gap-2 font-body text-[12px] font-light text-white/25">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {settings.store_hours || "Senin–Sabtu, 08.00–17.00 WITA"}
              </p>
            </div>
          </div>

          {/* Navigasi */}
          <div>
            <h4 className="font-body text-[10px] font-medium uppercase tracking-[0.16em] text-rg-light">
              Navigasi
            </h4>
            <ul className="mt-5 space-y-3">
              {nav.map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => navigate(item.view)}
                    className="font-body text-[12px] font-light text-white/38 transition-colors hover:text-rg-light"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Layanan */}
          <div>
            <h4 className="font-body text-[10px] font-medium uppercase tracking-[0.16em] text-rg-light">
              Layanan
            </h4>
            <ul className="mt-5 space-y-3">
              {services.map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => navigate(item.view)}
                    className="font-body text-[12px] font-light text-white/38 transition-colors hover:text-rg-light"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Jam Operasional */}
          <div>
            <h4 className="font-body text-[10px] font-medium uppercase tracking-[0.16em] text-rg-light">
              Jam Operasional
            </h4>
            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-body text-[12px] font-light text-white/38 transition-colors hover:text-rg-light"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Bisnis
                </a>
              </li>
              {settings.instagram_url && (
                <li>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-body text-[12px] font-light text-white/38 transition-colors hover:text-rg-light"
                  >
                    <Instagram className="h-3.5 w-3.5" /> Instagram
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2 font-body text-[12px] font-light text-white/38">
                <Mail className="h-3.5 w-3.5" /> admin@sopanprint.id
              </li>
              <li className="pt-2 font-body text-[12px] font-light text-white/38">
                QRIS · Bank Mandiri
              </li>
            </ul>
            <button
              onClick={() => navigate("admin-login")}
              className="mt-6 font-body text-[10px] uppercase tracking-[0.12em] text-white/20 transition-colors hover:text-rg"
            >
              Login Admin
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-7 md:flex-row">
          <p className="font-body text-[11px] font-light text-white/18">
            © {new Date().getFullYear()} Sopan Print. Hak cipta dilindungi.
          </p>
          <p className="font-body text-[11px] font-light text-white/18">
            Dibuat dengan dedikasi di Bulukumba, Sulawesi Selatan
          </p>
        </div>
      </div>
    </footer>
  )
}
