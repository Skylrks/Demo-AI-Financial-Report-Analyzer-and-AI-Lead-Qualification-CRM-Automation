"use client"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { MessageCircle, MapPin, Clock, Mail, Loader2, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { useSettings, buildWhatsAppLink } from "@/hooks/useSettings"

export function ContactView() {
  const settings = useSettings()
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ name: string; email: string; message: string }>()

  const onSubmit = async (data: {
    name: string
    email: string
    message: string
  }) => {
    setSubmitting(true)
    const waLink = buildWhatsAppLink(
      settings.whatsapp_number || "6282334225681",
      `Halo Sopan Print, saya ${data.name} (${data.email}). ${data.message}`
    )
    window.open(waLink, "_blank")
    setTimeout(() => {
      setSubmitting(false)
      toast.success("Pesan Anda akan diteruskan via WhatsApp")
      reset()
    }, 800)
  }

  const contactItems = [
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: settings.whatsapp_number || "62 823 3422 5681",
      href: buildWhatsAppLink(
        settings.whatsapp_number || "6282334225681",
        "Halo Sopan Print, saya ingin bertanya."
      ),
    },
    {
      icon: MapPin,
      label: "Alamat",
      value: settings.store_address || "Bulukumba, Sulawesi Selatan",
    },
    {
      icon: Clock,
      label: "Jam Operasional",
      value: settings.store_hours || "Senin–Sabtu, 08.00–17.00 WITA",
    },
    {
      icon: Mail,
      label: "Email",
      value: "admin@sopanprint.id",
    },
  ]

  return (
    <div className="bg-warm">
      {/* Header */}
      <section className="bg-cream px-5 py-16 text-center md:px-12 md:py-20">
        <p className="eyebrow">Hubungi Kami</p>
        <h1 className="mt-3 font-display text-[44px] font-normal text-deep">
          Kami Siap Membantu
        </h1>
        <div className="divider-rose" />
        <p className="mx-auto mt-4 max-w-md font-body text-sm font-light text-mid">
          Ada pertanyaan tentang produk atau pesanan? Sampaikan kepada kami.
        </p>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-[1100px] px-5 py-16 md:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          {/* Contact info */}
          <div className="flex flex-col gap-4">
            {contactItems.map((item) => {
              const Icon = item.icon
              const content = (
                <div className="flex gap-4 border border-bdr bg-warm p-5 transition-colors hover:border-rg-light">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-rg">
                    <Icon className="h-5 w-5 text-rg" />
                  </div>
                  <div>
                    <p className="eyebrow">{item.label}</p>
                    <p className="mt-1 font-body text-[14px] font-medium text-deep">
                      {item.value}
                    </p>
                  </div>
                </div>
              )
              return item.href ? (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {content}
                </a>
              ) : (
                <div key={item.label}>{content}</div>
              )
            })}
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4 border border-bdr bg-cream p-7"
          >
            <p className="eyebrow">Kirim Pesan</p>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Nama
              </Label>
              <Input
                {...register("name", { required: "Nama wajib diisi" })}
                placeholder="Nama lengkap"
              />
              {errors.name && (
                <p className="mt-1 font-body text-[11px] text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Email / No. HP
              </Label>
              <Input
                {...register("email", { required: "Kontak wajib diisi" })}
                placeholder="email@contoh.com atau 08xx"
              />
              {errors.email && (
                <p className="mt-1 font-body text-[11px] text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Pesan
              </Label>
              <Textarea
                {...register("message", { required: "Pesan wajib diisi" })}
                placeholder="Tuliskan pertanyaan atau permintaan Anda"
                rows={5}
              />
              {errors.message && (
                <p className="mt-1 font-body text-[11px] text-destructive">
                  {errors.message.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              disabled={submitting}
              className="h-12 bg-rg border-rg text-white hover:bg-rg-hover hover:border-rg-hover"
            >
              {submitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Kirim via WhatsApp
            </Button>
            <p className="font-body text-[11px] font-light text-muted-br">
              Pesan akan diteruskan ke WhatsApp admin kami untuk respons cepat.
            </p>
          </form>
        </div>
      </section>
    </div>
  )
}
