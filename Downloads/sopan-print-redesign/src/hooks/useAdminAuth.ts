import { create } from "zustand"

interface AdminSession {
  id: string
  email: string
  name: string
}

interface AdminAuthState {
  session: AdminSession | null
  loading: boolean
  setSession: (s: AdminSession | null) => void
  setLoading: (b: boolean) => void
  check: () => Promise<void>
  logout: () => Promise<void>
}

export const useAdminAuth = create<AdminAuthState>((set) => ({
  session: null,
  loading: true,
  setSession: (session) => set({ session }),
  setLoading: (loading) => set({ loading }),
  check: async () => {
    try {
      set({ loading: true })
      const res = await fetch("/api/auth/session")
      const data = await res.json()
      set({ session: data.session, loading: false })
    } catch {
      set({ session: null, loading: false })
    }
  },
  logout: async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } catch {
      // ignore
    }
    set({ session: null })
  },
}))
