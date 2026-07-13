"use client"
import { useState } from "react"
import { MessageCircle, X } from "lucide-react"
import { useSettings, buildWhatsAppLink } from "@/hooks/useSettings"

export function WhatsAppButton() {
  const settings = useSettings()
  const [open, setOpen] = useState(false)
  const waNumber = settings.whatsapp_number || "6282334225681"
  const link = buildWhatsAppLink(
    waNumber,
    "Halo Sopan Print, saya ingin bertanya tentang cetak undangan pernikahan."
  )

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="mb-1 w-72 border border-bdr bg-warm shadow-md animate-fade-slide">
          <div className="flex items-center justify-between bg-rg px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              <div>
                <p className="font-display text-base font-medium">Chat WhatsApp</p>
                <p className="font-body text-[10px] tracking-wide opacity-90">
                  Biasanya dibalas cepat
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Tutup"
              className="p-1 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-4">
            <p className="mb-3 font-body text-[13px] font-light text-mid">
              Punya pertanyaan tentang undangan? Hubungi kami langsung via WhatsApp.
            </p>
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 bg-rg px-4 py-2.5 font-body text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-rg-hover"
            >
              <MessageCircle className="h-4 w-4" />
              Mulai Chat
            </a>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Hubungi via WhatsApp"
        className="flex h-[52px] w-[52px] items-center justify-center bg-rg text-white shadow-lg hover:bg-rg-hover transition-colors active:scale-[0.98]"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-7 w-7" />}
      </button>
    </div>
  )
}
