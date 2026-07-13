import { db } from "../src/lib/db"
import { hashPassword, slugify } from "../src/lib/utils"

async function main() {
  console.log("🌱 Seeding Sopan Print database...")

  // --- Admin user ---
  const existingAdmin = await db.adminUser.findUnique({
    where: { email: "admin@sopanprint.id" },
  })
  if (!existingAdmin) {
    await db.adminUser.create({
      data: {
        email: "admin@sopanprint.id",
        name: "Admin Sopan Print",
        password: hashPassword("sopan123"),
        role: "admin",
      },
    })
    console.log("✓ Admin user created (admin@sopanprint.id / sopan123)")
  }

  // --- Settings ---
  const settings: Array<[string, string]> = [
    ["whatsapp_number", "6282334225681"],
    ["qris_image_url", "/products/qris.png"],
    ["bank_name", "Bank Mandiri"],
    ["account_number", "1440098765432"],
    ["account_name", "Toko Sopan Utama"],
    ["shipping_cost_default", "25000"],
    ["store_address", "Jl. Poros Bulukumba, Sulawesi Selatan"],
    ["store_hours", "Senin–Sabtu, 08.00–17.00 WITA"],
    ["instagram_url", "https://instagram.com/sopanprint"],
    ["meta_title", "Sopan Print — Cetak Undangan Pernikahan Berkualitas"],
    [
      "meta_description",
      "Cetak undangan pernikahan premium, dikirim ke seluruh Indonesia. Pesan online, terima di rumah.",
    ],
    ["store_name", "Sopan Print"],
    ["tagline", "Cetak Kenangan, Kirim Kebahagiaan"],
    ["location", "Bulukumba, Sulawesi Selatan"],
  ]
  for (const [key, value] of settings) {
    await db.setting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    })
  }
  console.log("✓ Settings seeded")

  // --- Products ---
  const products = [
    {
      name: "Khayangan",
      slug: slugify("Khayangan"),
      description:
        "Undangan pernikahan bernuansa klasik dengan ornamen batik subtle. Material art paper 260gr tebal, finishing hot press dua sisi. Cocok untuk pasangan yang menginginkan kesan anggun dan hangat.",
      pricePer100: 185000,
      minQuantity: 50,
      images: ["/products/produk-1.jpg"],
      category: "pernikahan",
      badge: "Terlaris",
      paperType: "Art Paper 260gr",
      size: "16 x 21 cm",
      sortOrder: 1,
    },
    {
      name: "Anggita",
      slug: slugify("Anggita"),
      description:
        "Desain minimalis modern dengan tipografi serif elegan. Aksen emas tipis pada nama pengantin memberi sentuhan mewah tanpa berlebihan. Material ivory card premium.",
      pricePer100: 225000,
      minQuantity: 50,
      images: ["/products/produk-2.jpg"],
      category: "pernikahan",
      badge: "Baru",
      paperType: "Ivory Card 250gr",
      size: "15 x 21 cm",
      sortOrder: 2,
    },
    {
      name: "Sekar Warna",
      slug: slugify("Sekar Warna"),
      description:
        "Undangan bermotif flora watercolor yang lembut. Pilihan sempurna untuk pernikahan bertema garden atau rustic. Tersedia pita organza sebagai pelengkap.",
      pricePer100: 245000,
      minQuantity: 50,
      images: ["/products/produk-3.jpg"],
      category: "pernikahan",
      badge: null,
      paperType: "Art Carton 230gr",
      size: "17 x 22 cm",
      sortOrder: 3,
    },
    {
      name: "Bumi Aksara",
      slug: slugify("Bumi Aksara"),
      description:
        "Nuansa etnik Nusantara dengan aksen batik parang dan khat kaligrafi. Menggabungkan tradisi dan keanggunan dalam satu lembar undangan.",
      pricePer100: 210000,
      minQuantity: 50,
      images: ["/products/produk-4.jpg"],
      category: "pernikahan",
      badge: null,
      paperType: "Art Paper 260gr",
      size: "16 x 21 cm",
      sortOrder: 4,
    },
    {
      name: "Cendana Putih",
      slug: slugify("Cendana Putih"),
      description:
        "Kesucian putih dengan detail laser cut floral yang halus. Memberi kesan mewah dan eksklusif. Dilengkapi amplop lining warna emas.",
      pricePer100: 295000,
      minQuantity: 50,
      images: ["/products/produk-5.jpg"],
      category: "pernikahan",
      badge: "Premium",
      paperType: "Linen Card 300gr",
      size: "16 x 22 cm",
      sortOrder: 5,
    },
    {
      name: "Ratna Sari",
      slug: slugify("Ratna Sari"),
      description:
        "Desain timeless dengan bingkai klasik dan monogram pengantin. Sentuhan foil emas pada bingkai menambah kesan formal dan berkelas.",
      pricePer100: 265000,
      minQuantity: 50,
      images: ["/products/produk-6.jpg"],
      category: "pernikahan",
      badge: null,
      paperType: "Art Paper 260gr",
      size: "15 x 21 cm",
      sortOrder: 6,
    },
  ]

  for (const p of products) {
    const existing = await db.product.findUnique({ where: { slug: p.slug } })
    if (!existing) {
      await db.product.create({
        data: {
          ...p,
          images: JSON.stringify(p.images),
          isActive: true,
        },
      })
    }
  }
  console.log(`✓ ${products.length} products seeded`)

  // --- Testimonials ---
  const testimonials = [
    {
      customerName: "Rina & Bagas",
      city: "Makassar",
      rating: 5,
      review:
        "Undangannya elegan banget, hasil cetak rapi dan premium. Pengiriman cepat ke Makassar. Terima kasih Sopan Print!",
    },
    {
      customerName: "Dewi & Angga",
      city: "Bulukumba",
      rating: 5,
      review:
        "Pelayanan ramah, desain sesuai keinginan. Tamu-tamu banyak yang memuji undangannya. Recommended!",
    },
    {
      customerName: "Siti & Rahman",
      city: "Bantaeng",
      rating: 5,
      review:
        "Harga terjangkau tapi kualitas juara. Prosesnya gampang, cukup pesan online dan diterima di rumah.",
    },
    {
      customerName: "Putri & Reza",
      city: "Jeneponto",
      rating: 5,
      review:
        "Detail finishingnya bagus, paper tebal dan tidak murahan. Pasti pesan lagi untuk acara keluarga.",
    },
  ]
  for (const t of testimonials) {
    const existing = await db.testimonial.findFirst({
      where: { customerName: t.customerName },
    })
    if (!existing) {
      await db.testimonial.create({
        data: { ...t, isApproved: true },
      })
    }
  }
  console.log(`✓ ${testimonials.length} testimonials seeded`)

  console.log("✅ Seeding selesai!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
