"use client"
import { useEffect, useState } from "react"

type SettingsMap = Record<string, string>

let cache: SettingsMap | null = null
let fetchPromise: Promise<SettingsMap> | null = null

async function fetchSettings(): Promise<SettingsMap> {
  if (cache) return cache
  if (fetchPromise) return fetchPromise
  fetchPromise = fetch("/api/settings")
    .then((r) => r.json())
    .then((d) => {
      cache = d.settings || {}
      return cache as SettingsMap
    })
    .catch(() => {
      cache = {}
      return {}
    })
  return fetchPromise
}

export function useSettings() {
  const [settings, setSettings] = useState<SettingsMap>(cache || {})

  useEffect(() => {
    let mounted = true
    fetchSettings().then((s) => {
      if (mounted) setSettings(s)
    })
    return () => {
      mounted = false
    }
  }, [])

  return settings
}

export function getSettingsSync(): SettingsMap {
  return cache || {}
}

export function buildWhatsAppLink(number: string, message?: string): string {
  const clean = (number || "").replace(/[^0-9]/g, "")
  const base = `https://wa.me/${clean}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
