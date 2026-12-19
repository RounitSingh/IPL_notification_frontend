import { create } from 'zustand'
import { api } from '@/lib/api'
import type { ChangeLogEntry } from '@/lib/types'

type Waiter = { teamId: string; resolve: (e: ChangeLogEntry | null) => void; timer: ReturnType<typeof setTimeout> }

type ChangeLogState = {
  entries: ChangeLogEntry[]
  loading: boolean
  fetch: (teamId?: string) => Promise<void>
  receive: (entry: ChangeLogEntry) => void
  /** Resolves with the next outbox event for this team (or null after a timeout). */
  waitForChange: (teamId: string, timeoutMs?: number) => Promise<ChangeLogEntry | null>
}

let waiters: Waiter[] = []

export const useChangeLogStore = create<ChangeLogState>()((set) => ({
  entries: [],
  loading: false,

  fetch: async (teamId) => {
    set({ loading: true })
    try {
      const { data } = await api.get<{ changes: ChangeLogEntry[] }>('/admin/changes', {
        params: { limit: 40, ...(teamId && { teamId }) },
      })
      set({ entries: data.changes })
    } finally {
      set({ loading: false })
    }
  },

  receive: (entry) => {
    set((s) => ({ entries: [entry, ...s.entries.filter((e) => e.id !== entry.id)].slice(0, 100) }))
    const match = waiters.find((w) => w.teamId === entry.teamId)
    if (match) {
      clearTimeout(match.timer)
      waiters = waiters.filter((w) => w !== match)
      match.resolve(entry)
    }
  },

  waitForChange: (teamId, timeoutMs = 4000) =>
    new Promise((resolve) => {
      const waiter: Waiter = {
        teamId,
        resolve,
        timer: setTimeout(() => {
          waiters = waiters.filter((w) => w !== waiter)
          resolve(null)
        }, timeoutMs),
      }
      waiters.push(waiter)
    }),
}))
