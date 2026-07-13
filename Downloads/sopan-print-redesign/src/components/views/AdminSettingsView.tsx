"use client"
import { useEffect, useState, useRef } from "react"
import NextImage from "next/image"
import { Save, Loader2, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export function AdminSettingsView() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingQris, setUploadingQris] = useState(false)
  const qrisInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let active = true
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (active) setSettings(d.settings || {})
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const update = (key: string, value: string) => {
    setSettings((s) => ({ ...s, [key]: value }))
  }

  const handleQrisUpload = async (files: FileList | null) => {
    if (!files || !files[0]) return
    setUploadingQris(true)
    const formData = new FormData()
    formData.append("file", files[0])
    formData.append("folder", "products")
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      const data = await res.json()
      if (data.url) {
        update("qris_image_url", data.url)
        toast.success("QRIS diperbarui")
      }
    } finally {
      setUploadingQris(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      })
      if (res.ok) {
        toast.success("Pengaturan disimpan")
      } else {
        toast.error("Gagal menyimpan")
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-normal text-deep">
            Pengaturan
          </h1>
          <p className="mt-1 font-body text-[13px] font-light text-mid">
            Konfigurasi toko dan pembayaran
          </p>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-rg border-rg text-white hover:bg-rg-hover hover:border-rg-hover"
        >
          {saving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Simpan
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* WhatsApp & Kontak */}
        <div className="border border-bdr bg-warm p-6">
          <p className="eyebrow mb-4">Kontak</p>
          <div className="space-y-4">
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Nomor WhatsApp
              </Label>
              <Input
                value={settings.whatsapp_number || ""}
                onChange={(e) => update("whatsapp_number", e.target.value)}
                placeholder="628xxxxxxxxxx"
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Instagram URL
              </Label>
              <Input
                value={settings.instagram_url || ""}
                onChange={(e) => update("instagram_url", e.target.value)}
                placeholder="https://instagram.com/..."
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Alamat Toko
              </Label>
              <Textarea
                value={settings.store_address || ""}
                onChange={(e) => update("store_address", e.target.value)}
                rows={2}
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Jam Operasional
              </Label>
              <Input
                value={settings.store_hours || ""}
                onChange={(e) => update("store_hours", e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="border border-bdr bg-warm p-6">
          <p className="eyebrow mb-4">Pembayaran</p>
          <div className="space-y-4">
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Nama Bank
              </Label>
              <Input
                value={settings.bank_name || ""}
                onChange={(e) => update("bank_name", e.target.value)}
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Nomor Rekening
              </Label>
              <Input
                value={settings.account_number || ""}
                onChange={(e) => update("account_number", e.target.value)}
                className="font-mono"
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Atas Nama
              </Label>
              <Input
                value={settings.account_name || ""}
                onChange={(e) => update("account_name", e.target.value)}
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Ongkos Kirim Default (Rp)
              </Label>
              <Input
                type="number"
                value={settings.shipping_cost_default || "0"}
                onChange={(e) =>
                  update("shipping_cost_default", e.target.value)
                }
              />
            </div>
          </div>
        </div>

        {/* QRIS image */}
        <div className="border border-bdr bg-warm p-6">
          <p className="eyebrow mb-4">Gambar QRIS</p>
          <input
            ref={qrisInputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={(e) => handleQrisUpload(e.target.files)}
          />
          <div className="flex items-start gap-4">
            <div className="relative h-32 w-32 border border-bdr bg-cream">
              {settings.qris_image_url ? (
                <NextImage
                  src={settings.qris_image_url}
                  alt="QRIS"
                  fill
                  className="object-contain p-1"
                  sizes="128px"
                />
              ) : (
                <div className="flex h-full items-center justify-center font-body text-[11px] font-light text-muted-br">
                  Belum ada
                </div>
              )}
            </div>
            <div className="flex-1">
              <Button
                variant="outline"
                onClick={() => qrisInputRef.current?.click()}
                disabled={uploadingQris}
              >
                {uploadingQris ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                Unggah QRIS
              </Button>
              <p className="mt-2 font-body text-[11px] font-light text-muted-br">
                Gambar QRIS akan ditampilkan di halaman pembayaran.
              </p>
            </div>
          </div>
        </div>

        {/* SEO & Brand */}
        <div className="border border-bdr bg-warm p-6">
          <p className="eyebrow mb-4">Brand & SEO</p>
          <div className="space-y-4">
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Nama Toko
              </Label>
              <Input
                value={settings.store_name || ""}
                onChange={(e) => update("store_name", e.target.value)}
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Tagline
              </Label>
              <Input
                value={settings.tagline || ""}
                onChange={(e) => update("tagline", e.target.value)}
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Meta Title
              </Label>
              <Input
                value={settings.meta_title || ""}
                onChange={(e) => update("meta_title", e.target.value)}
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-body text-[11px] uppercase tracking-[0.08em] text-mid">
                Meta Description
              </Label>
              <Textarea
                value={settings.meta_description || ""}
                onChange={(e) => update("meta_description", e.target.value)}
                rows={3}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
