"use client"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Lock, Mail, Store } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { useView } from "@/hooks/useView"
import { useAdminAuth } from "@/hooks/useAdminAuth"
import { adminLoginSchema, type AdminLoginInput } from "@/lib/validations"

export function AdminLoginView() {
  const navigate = useView((s) => s.navigate)
  const { check } = useAdminAuth()
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginInput>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: "", password: "" },
  })

  const onSubmit = async (data: AdminLoginInput) => {
    setSubmitting(true)
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (!res.ok) {
        toast.error(result.error || "Gagal masuk")
        return
      }
      await check()
      toast.success(`Selamat datang, ${result.session.name}`)
      navigate("admin-dashboard")
    } catch {
      toast.error("Terjadi kesalahan")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-foreground px-4">
      <div className="w-full max-w-md border border-background/10 bg-background p-8 md:p-10">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center border border-foreground">
            <Store className="h-6 w-6 text-foreground" />
          </div>
          <h1 className="font-display text-3xl font-medium text-foreground">
            Admin Sopan Print
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Masuk untuk mengelola toko Anda
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <Label className="mb-1.5 block text-sm">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="email"
                {...register("email")}
                placeholder="admin@sopanprint.id"
                className="h-11 pl-10"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="password"
                {...register("password")}
                placeholder="••••••••"
                className="h-11 pl-10"
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>
          <Button
            type="submit"
            disabled={submitting}
            className="h-12 bg-foreground text-background hover:bg-gold hover:text-foreground"
          >
            {submitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Masuk
          </Button>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center">
          <button
            onClick={() => navigate("home")}
            className="mt-3 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            ← Kembali ke Toko
          </button>
        </div>
      </div>
    </div>
  )
}