import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import FanLogin from '@/pages/FanLogin'
import FanSignup from '@/pages/FanSignup'
import AdminLogin from '@/pages/AdminLogin'
import TeamsPage from '@/pages/TeamsPage'
import NotificationsPage from '@/pages/NotificationsPage'
import { AppLayout } from '@/components/layout/AppLayout'
import { GuestOnly, RequireAdmin, RequireAuth } from '@/components/layout/guards'
import { useAuthStore } from '@/store/auth'
import { Loader2 } from 'lucide-react'

const TeamPage = lazy(() => import('@/pages/TeamPage'))
const AdminPage = lazy(() => import('@/pages/admin/AdminPage'))

const PageFallback = () => (
  <div className="flex justify-center py-24 text-muted-foreground">
    <Loader2 className="size-5 animate-spin" />
  </div>
)

function App() {
  const hydrate = useAuthStore((s) => s.hydrate)
  useEffect(() => {
    hydrate()
  }, [hydrate])

  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><FanLogin /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><FanSignup /></GuestOnly>} />
      <Route path="/admin/login" element={<GuestOnly><AdminLogin /></GuestOnly>} />

      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route index element={<TeamsPage />} />
        <Route path="/teams/:id" element={<Suspense fallback={<PageFallback />}><TeamPage /></Suspense>} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/feed" element={<Navigate to="/notifications" replace />} />
        <Route
          path="/admin"
          element={<RequireAdmin><Suspense fallback={<PageFallback />}><AdminPage /></Suspense></RequireAdmin>}
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
