import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuthStore } from '@/store/auth'
import { FullPageLoader } from '@/components/common/FullPageLoader'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { token, hydrated } = useAuthStore()
  const location = useLocation()
  if (!hydrated) return <FullPageLoader />
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user)
  if (user?.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { token, hydrated, user } = useAuthStore()
  if (!hydrated) return <FullPageLoader />
  if (token) return <Navigate to={user?.role === 'admin' ? '/admin' : '/'} replace />
  return children
}
