"use client"
import { Heart, Award, Truck, Leaf, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useView } from "@/hooks/useView"
import { useSettings } from "@/hooks/useSettings"

const VALUES = [
  {
    icon: Award,
    title: "Kualitas Premium",
    desc: "Kertas pilihan dan finishing rapi untuk hasil cetak terbaik.",
  },
  {
    icon: Truck,
    title: "Kirim ke Seluruh Indonesia",
    desc: "Bekerja sama dengan ekspedisi terpercaya untuk pengiriman aman.",
  },
  {
    icon: Heart,
    title: "Dibuat dengan Hati",
    desc: "Setiap undangan diperiksa detailnya sebelum dikirim ke Anda.",
  },
  {
    icon: Leaf,
    title: "Ramah Lingkungan",
    desc: "Menggunakan kertas dari sumber yang bertanggung jawab.",
  },
]

export function AboutView() {
  const navigate = useView((s) => s.navigate)
  const settings = useSettings()

  return (
    <div className="bg-warm">
      {/* Header */}
      <section className="bg-cream px-5 py-16 text-center md:px-12 md:py-20">
        <p className="eyebrow">Tentang Kami</p>
        <h1 className="mt-3 font-display text-[44px] font-normal text-deep md:text-[52px]">
          Sopan Print
        </h1>
        <div className="divider-rose" />
        <p className="mx-auto mt-5 max-w-xl font-display text-lg italic text-rg">
          {settings.tagline || "Cetak Kenangan, Kirim Kebahagiaan"}
        </p>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-[760px] px-5 py-16 md:px-12">
        <p className="font-display text-2xl font-normal leading-[1.5] text-deep">
          Berbasis di {settings.location || "Bulukumba, Sulawesi Selatan"},
          Sopan Print hadir untuk membantu pasangan mempersiapkan momen
          terindah dalam hidup mereka melalui undangan pernikahan yang elegan
          dan bermakna.
        </p>
        <p className="mt-6 font-body text-[14px] font-light leading-[1.8] text-mid">
          Kami percaya bahwa undangan pernikahan bukan sekadar lembaran kertas —
          ia adalah kesan pertama yang Anda berikan kepada tamu undangan. Karena
          itu, setiap desain kami dibuat dengan teliti, menggunakan kertas
          berkualitas, dan dicetak dengan teknologi modern untuk menghasilkan
          warna yang tajam dan tahan lama.
        </p>
        <p className="mt-4 font-body text-[14px] font-light leading-[1.8] text-mid">
          Dari memilih desain hingga undangan tiba di rumah Anda, kami
          memastikan prosesnya mudah, transparan, dan menyenangkan. Pesan
          online, bayar dengan QRIS, dan terima undangan langsung di depan
          pintu.
        </p>
      </section>

      {/* Values */}
      <section className="bg-cream px-5 py-16 md:px-12">
        <div className="mx-auto max-w-[900px]">
          <div className="mb-12 text-center">
            <p className="eyebrow">Nilai Kami</p>
            <h2 className="section-title mt-3">Mengapa Sopan Print</h2>
            <div className="divider-rose" />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {VALUES.map((v) => {
              const Icon = v.icon
              return (
                <div
                  key={v.title}
                  className="flex gap-4 border border-bdr bg-warm p-6"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-rg">
                    <Icon className="h-5 w-5 text-rg" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-normal text-deep">
                      {v.title}
                    </h3>
                    <p className="mt-1 font-body text-[13px] font-light leading-[1.6] text-mid">
                      {v.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: "var(--deep-brown)", padding: "80px 48px" }}>
        <div className="mx-auto flex max-w-[680px] flex-col items-center text-center">
          <Users className="h-10 w-10 text-rg" />
          <h2 className="mt-4 font-display text-[34px] font-normal text-warm md:text-[40px]">
            Bergabung dengan ratusan
            <br />
            <span className="italic text-rg">pasangan bahagia</span>
          </h2>
          <p className="mt-3 max-w-md font-body text-[13px] font-light text-rg-light">
            Percayakan undangan pernikahan Anda kepada kami. Lihat katalog
            koleksi kami dan mulai pesanan hari ini.
          </p>
          <Button
            onClick={() => navigate("katalog")}
            className="mt-7 h-12 border border-warm bg-warm px-8 text-deep hover:bg-rg-light hover:text-deep hover:border-rg-light"
          >
            Lihat Katalog
          </Button>
        </div>
      </section>
    </div>
  )
}
