// The socket lives outside React and writes straight into the Zustand stores.
import { io, type Socket } from 'socket.io-client'
import { toast } from 'sonner'
import { useNotificationStore } from '@/store/notifications'
import { useTeamStore } from '@/store/teams'
import { useConnectionStore } from '@/store/connection'
import { useChangeLogStore } from '@/store/changeLog'
import { useTeamPageStore } from '@/store/teamPage'
import { useAuthStore } from '@/store/auth'
import { topicLabel } from './team'
import type { ChangeLogEntry, Notification, Team } from './types'

let socket: Socket | null = null
let navigateTo: (path: string) => void = (path) => window.location.assign(path)
const joinedTeams = new Set<string>()

export const setSocketNavigator = (fn: (path: string) => void) => {
  navigateTo = fn
}

export const connectSocket = (token: string) => {
  if (socket) {
    if ((socket.auth as { token?: string }).token === token) return socket
    disconnectSocket()
  }
  const setStatus = useConnectionStore.getState().setStatus
  setStatus('connecting')

  socket = io(import.meta.env.VITE_SOCKET_URL ?? '/', {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnectionDelayMax: 10_000,
  })

  socket.on('connect', () => {
    setStatus('connected')
    // Anything stored while we were offline (or disconnected) shows up now.
    useNotificationStore.getState().fetchInbox().catch(() => {})
    joinedTeams.forEach((id) => socket?.emit('team:join', id))
  })

  socket.on('disconnect', () => setStatus('disconnected'))
  socket.io.on('reconnect_attempt', () => setStatus('connecting'))

  socket.on('connect_error', (err) => {
    setStatus('disconnected')
    if (err.message === 'Unauthorized') {
      useAuthStore.getState().logout()
    }
  })

  socket.on('notification:new', (payload: { notification: Notification; unreadCount?: number }) => {
    const n = payload.notification
    useNotificationStore.getState().receive(n, payload.unreadCount)
    const topics = [...new Set(n.changes.map((c) => topicLabel(c.field)))].join(', ')
    toast(n.teamName ? `${n.teamName}${topics ? ` · ${topics}` : ''}` : 'New update', {
      description: n.message,
      action: { label: 'View', onClick: () => navigateTo('/notifications') },
    })
  })

  socket.on('notification:unread-count', ({ count }: { count: number }) => {
    useNotificationStore.getState().setUnreadCount(count)
  })

  socket.on('team:updated', ({ teamId, team }: { teamId: string; team: Team | null }) => {
    useTeamStore.getState().applyTeamUpdate(teamId, team)
    const page = useTeamPageStore.getState()
    if (page.teamId === teamId) page.fetchOverview().catch(() => {})
  })

  socket.on('team:content', ({ teamId, entity }: { teamId: string; entity: string }) => {
    const page = useTeamPageStore.getState()
    if (page.teamId === teamId) page.applyContent(entity)
  })

  socket.on('admin:change', (entry: ChangeLogEntry) => {
    useChangeLogStore.getState().receive(entry)
  })

  return socket
}

export const disconnectSocket = () => {
  socket?.removeAllListeners()
  socket?.disconnect()
  socket = null
  joinedTeams.clear()
  useConnectionStore.getState().setStatus('disconnected')
}

/** Join room team:<id> so an open team page updates without a reload. */
export const joinTeamRoom = (teamId: string) => {
  joinedTeams.add(teamId)
  socket?.emit('team:join', teamId)
  return () => {
    joinedTeams.delete(teamId)
    socket?.emit('team:leave', teamId)
  }
}
