import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, configureApi } from '@/lib/api'
import type { User } from '@/lib/types'

type AuthState = {
  user: User | null
  token: string | null
  hydrated: boolean
  login: (email: string, password: string) => Promise<User>
  register: (name: string, email: string, password: string) => Promise<User>
  logout: () => void
  hydrate: () => Promise<void>
}

type AuthResponse = { token: string; user: User }

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      hydrated: false,

      login: async (email, password) => {
        const { data } = await api.post<AuthResponse>('/auth/login', { email, password })
        set({ token: data.token, user: data.user })
        return data.user
      },

      register: async (name, email, password) => {
        const { data } = await api.post<AuthResponse>('/auth/register', { name, email, password })
        set({ token: data.token, user: data.user })
        return data.user
      },

      logout: () => set({ user: null, token: null }),

      /** Re-validate a persisted token on start-up. */
      hydrate: async () => {
        if (!get().token) {
          set({ hydrated: true })
          return
        }
        try {
          const { data } = await api.get<{ user: User }>('/auth/me')
          set({ user: data.user, hydrated: true })
        } catch {
          set({ user: null, token: null, hydrated: true })
        }
      },
    }),
    { name: 'ipl-live-auth', partialize: (s) => ({ user: s.user, token: s.token }) },
  ),
)

configureApi({
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: () => useAuthStore.getState().logout(),
})
