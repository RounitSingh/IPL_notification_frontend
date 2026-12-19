import { create } from 'zustand'
import { api } from '@/lib/api'
import type { Notification } from '@/lib/types'

type InboxResponse = { notifications: Notification[]; unreadCount: number; nextBefore: string | null }

type NotificationState = {
  items: Notification[]
  unreadCount: number
  nextBefore: string | null
  loading: boolean
  loadingMore: boolean
  loaded: boolean
  fetchInbox: () => Promise<void>
  loadMore: () => Promise<void>
  receive: (n: Notification, unreadCount?: number) => void
  setUnreadCount: (count: number) => void
  markRead: (id: string) => Promise<void>
  markAllRead: () => Promise<void>
  reset: () => void
}

export const useNotificationStore = create<NotificationState>()((set, get) => ({
  items: [],
  unreadCount: 0,
  nextBefore: null,
  loading: false,
  loadingMore: false,
  loaded: false,

  fetchInbox: async () => {
    set({ loading: !get().loaded })
    try {
      const { data } = await api.get<InboxResponse>('/notifications', { params: { limit: 30 } })
      set({ items: data.notifications, unreadCount: data.unreadCount, nextBefore: data.nextBefore, loaded: true })
    } finally {
      set({ loading: false })
    }
  },

  loadMore: async () => {
    const { nextBefore, loadingMore } = get()
    if (!nextBefore || loadingMore) return
    set({ loadingMore: true })
    try {
      const { data } = await api.get<InboxResponse>('/notifications', { params: { limit: 30, before: nextBefore } })
      set((s) => {
        const seen = new Set(s.items.map((i) => i.id))
        return {
          items: [...s.items, ...data.notifications.filter((n) => !seen.has(n.id))],
          nextBefore: data.nextBefore,
          unreadCount: data.unreadCount,
        }
      })
    } finally {
      set({ loadingMore: false })
    }
  },

  /** From notification:new: prepend (deduped by id) and bump the count. */
  receive: (n, unreadCount) =>
    set((s) => {
      if (s.items.some((i) => i.id === n.id)) return {}
      return { items: [n, ...s.items], unreadCount: unreadCount ?? s.unreadCount + (n.read ? 0 : 1) }
    }),

  setUnreadCount: (count) => set({ unreadCount: count }),

  markRead: async (id) => {
    const item = get().items.find((i) => i.id === id)
    if (!item || item.read) return
    set((s) => ({
      items: s.items.map((i) => (i.id === id ? { ...i, read: true } : i)),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }))
    try {
      const { data } = await api.patch<{ unreadCount: number }>(`/notifications/${id}/read`)
      set({ unreadCount: data.unreadCount })
    } catch {
      set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, read: false } : i)), unreadCount: s.unreadCount + 1 }))
    }
  },

  markAllRead: async () => {
    const before = get().items
    set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })), unreadCount: 0 }))
    try {
      await api.post('/notifications/read-all')
    } catch {
      set({ items: before })
      await get().fetchInbox()
    }
  },

  reset: () => set({ items: [], unreadCount: 0, nextBefore: null, loaded: false }),
}))
