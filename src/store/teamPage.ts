import { create } from 'zustand'
import { api } from '@/lib/api'
import type { Match, NewsItem, SquadResponse, TeamOverview, Video } from '@/lib/types'

type TeamPageState = {
  teamId: string | null
  overview: TeamOverview | null
  squad: SquadResponse | null
  matches: Match[] | null
  news: NewsItem[] | null
  videos: Video[] | null
  season: number | null
  loading: boolean
  error: string | null
  open: (teamId: string) => Promise<void>
  fetchOverview: () => Promise<void>
  fetchSquad: (season?: number | null) => Promise<void>
  fetchMatches: () => Promise<void>
  fetchNews: () => Promise<void>
  fetchVideos: () => Promise<void>
  /** From team:content: refresh whatever that entity feeds. */
  applyContent: (entity: string) => void
}

const empty = { overview: null, squad: null, matches: null, news: null, videos: null, season: null, error: null }

export const useTeamPageStore = create<TeamPageState>()((set, get) => ({
  teamId: null,
  loading: false,
  ...empty,

  open: async (teamId) => {
    if (get().teamId !== teamId) set({ teamId, ...empty })
    set({ loading: !get().overview })
    try {
      await get().fetchOverview()
    } catch {
      set({ error: 'Team not found' })
    } finally {
      set({ loading: false })
    }
  },

  fetchOverview: async () => {
    const id = get().teamId
    if (!id) return
    const { data } = await api.get<TeamOverview>(`/teams/${id}`)
    if (get().teamId === id) set({ overview: data })
  },

  fetchSquad: async (season) => {
    const id = get().teamId
    if (!id) return
    const s = season === undefined ? get().season : season
    const { data } = await api.get<SquadResponse>(`/teams/${id}/players`, { params: s ? { season: s } : {} })
    if (get().teamId === id) set({ squad: data, season: data.season })
  },

  fetchMatches: async () => {
    const id = get().teamId
    if (!id) return
    const { data } = await api.get<{ matches: Match[] }>(`/teams/${id}/matches`)
    if (get().teamId === id) set({ matches: data.matches })
  },

  fetchNews: async () => {
    const id = get().teamId
    if (!id) return
    const { data } = await api.get<{ news: NewsItem[] }>(`/teams/${id}/news`, { params: { limit: 24 } })
    if (get().teamId === id) set({ news: data.news })
  },

  fetchVideos: async () => {
    const id = get().teamId
    if (!id) return
    const { data } = await api.get<{ videos: Video[] }>(`/teams/${id}/videos`, { params: { limit: 24 } })
    if (get().teamId === id) set({ videos: data.videos })
  },

  applyContent: (entity) => {
    const s = get()
    s.fetchOverview().catch(() => {})
    if (entity === 'players' && s.squad) s.fetchSquad().catch(() => {})
    if (entity === 'matches' && s.matches) s.fetchMatches().catch(() => {})
    if (entity === 'news' && s.news) s.fetchNews().catch(() => {})
    if (entity === 'videos' && s.videos) s.fetchVideos().catch(() => {})
  },
}))
