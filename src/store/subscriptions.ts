import { create } from 'zustand'
import { api } from '@/lib/api'
import type { Subscription } from '@/lib/types'

type SubscriptionState = {
  byTeamId: Record<string, Subscription>
  loaded: boolean
  fetch: () => Promise<void>
  subscribe: (teamId: string, fields: string[]) => Promise<Subscription>
  updateFields: (teamId: string, fields: string[]) => Promise<Subscription>
  unsubscribe: (teamId: string) => Promise<void>
  reset: () => void
}

export const useSubscriptionStore = create<SubscriptionState>()((set, get) => ({
  byTeamId: {},
  loaded: false,

  fetch: async () => {
    const { data } = await api.get<{ subscriptions: Subscription[] }>('/subscriptions')
    set({ byTeamId: Object.fromEntries(data.subscriptions.map((s) => [s.teamId, s])), loaded: true })
  },

  /** Upsert on (user, team): subscribes, or replaces the topic list. */
  subscribe: async (teamId, fields) => {
    const { data } = await api.post<{ subscription: Subscription }>('/subscriptions', { teamId, fields })
    set((s) => ({ byTeamId: { ...s.byTeamId, [teamId]: data.subscription } }))
    return data.subscription
  },

  updateFields: async (teamId, fields) => {
    const current = get().byTeamId[teamId]
    if (!current) return get().subscribe(teamId, fields)
    const { data } = await api.patch<{ subscription: Subscription }>(`/subscriptions/${current.id}`, { fields })
    set((s) => ({ byTeamId: { ...s.byTeamId, [teamId]: data.subscription } }))
    return data.subscription
  },

  unsubscribe: async (teamId) => {
    const current = get().byTeamId[teamId]
    if (!current) return
    await api.delete(`/subscriptions/${current.id}`)
    set((s) => {
      const byTeamId = { ...s.byTeamId }
      delete byTeamId[teamId]
      return { byTeamId }
    })
  },

  reset: () => set({ byTeamId: {}, loaded: false }),
}))
