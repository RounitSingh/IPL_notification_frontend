import { create } from 'zustand'
import { api } from '@/lib/api'
import type { Team } from '@/lib/types'

type TeamState = {
  byId: Record<string, Team>
  order: string[]
  subscribableFields: string[]
  loading: boolean
  loaded: boolean
  error: string | null
  fetchTeams: () => Promise<void>
  applyTeamUpdate: (teamId: string, team: Team | null) => void
  reset: () => void
}

const sortIds = (byId: Record<string, Team>) =>
  Object.values(byId)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((t) => t.id)

export const useTeamStore = create<TeamState>()((set, get) => ({
  byId: {},
  order: [],
  subscribableFields: [],
  loading: false,
  loaded: false,
  error: null,

  fetchTeams: async () => {
    set({ loading: !get().loaded, error: null })
    try {
      const { data } = await api.get<{ teams: Team[]; subscribableTopics: string[] }>('/teams')
      const byId = Object.fromEntries(data.teams.map((t) => [t.id, t]))
      set({ byId, order: sortIds(byId), subscribableFields: data.subscribableTopics, loaded: true })
    } catch {
      set({ error: 'Could not load teams' })
    } finally {
      set({ loading: false })
    }
  },

  /** From the team:updated socket event: refresh one card in place, or drop a deleted team. */
  applyTeamUpdate: (teamId, team) =>
    set((s) => {
      const byId = { ...s.byId }
      if (team) byId[teamId] = team
      else delete byId[teamId]
      return { byId, order: sortIds(byId) }
    }),

  reset: () => set({ byId: {}, order: [], loaded: false }),
}))

export const useTeamList = () => {
  const byId = useTeamStore((s) => s.byId)
  const order = useTeamStore((s) => s.order)
  return order.map((id) => byId[id]!).filter(Boolean)
}
