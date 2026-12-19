import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { NavBar } from './NavBar'
import { useAuthStore } from '@/store/auth'
import { useTeamStore } from '@/store/teams'
import { useSubscriptionStore } from '@/store/subscriptions'
import { useNotificationStore } from '@/store/notifications'
import { connectSocket, disconnectSocket, setSocketNavigator } from '@/lib/socket'

export function AppLayout() {
  const token = useAuthStore((s) => s.token)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  useEffect(() => {
    setSocketNavigator(navigate)
  }, [navigate])

  // Socket lifecycle: connect once we have a token; load teams, subscriptions and the inbox.
  useEffect(() => {
    if (!token) return
    connectSocket(token)
    useTeamStore.getState().fetchTeams()
    useSubscriptionStore.getState().fetch().catch(() => {})
    useNotificationStore.getState().fetchInbox().catch(() => {})
    return () => {
      disconnectSocket()
    }
  }, [token])

  const signOut = () => {
    disconnectSocket()
    logout()
    useTeamStore.getState().reset()
    useSubscriptionStore.getState().reset()
    useNotificationStore.getState().reset()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-svh bg-background">
      <NavBar onSignOut={signOut} />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
