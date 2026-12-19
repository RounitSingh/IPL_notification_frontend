import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router'
import { Bell, LogOut, Menu, ShieldCheck, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Logo } from '@/components/common/Logo'
import { LiveIndicator } from '@/components/common/LiveIndicator'
import { NotificationBell } from './NotificationBell'
import { UserMenu } from './UserMenu'
import { useAuthStore } from '@/store/auth'
import { useNotificationStore } from '@/store/notifications'
import { cn } from '@/lib/utils'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'relative inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
    isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  )

function ViewSwitch() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const admin = pathname.startsWith('/admin')
  return (
    <div className="hidden items-center rounded-full bg-muted p-1 text-xs font-medium lg:flex" role="tablist">
      {[
        { label: 'Fan', active: !admin, to: '/' },
        { label: 'Admin', active: admin, to: '/admin' },
      ].map((o) => (
        <button
          key={o.label}
          role="tab"
          aria-selected={o.active}
          onClick={() => navigate(o.to)}
          className={cn(
            'rounded-full px-3.5 py-1.5 transition-all',
            o.active ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function NavBar({ onSignOut }: { onSignOut: () => void }) {
  const isAdmin = useAuthStore((s) => s.user?.role === 'admin')
  const unread = useNotificationStore((s) => s.unreadCount)
  const [mobileOpen, setMobileOpen] = useState(false)

  const links = (
    <>
      <NavLink to="/" end className={linkClass} onClick={() => setMobileOpen(false)}>
        <Trophy className="size-4" /> Teams
      </NavLink>
      <NavLink to="/notifications" className={linkClass} onClick={() => setMobileOpen(false)}>
        <Bell className="size-4" /> Notifications
        {unread > 0 && (
          <span className="rounded-full bg-primary px-1.5 py-px text-[10px] font-bold text-primary-foreground">{unread}</span>
        )}
      </NavLink>
      {isAdmin && (
        <NavLink to="/admin" className={linkClass} onClick={() => setMobileOpen(false)}>
          <ShieldCheck className="size-4" /> Admin
        </NavLink>
      )}
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu />
        </Button>
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 md:flex">{links}</nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {isAdmin && <ViewSwitch />}
          <LiveIndicator className="hidden sm:inline-flex" />
          <NotificationBell />
          <UserMenu onSignOut={onSignOut} />
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72">
          <SheetHeader>
            <SheetTitle>
              <Logo />
            </SheetTitle>
          </SheetHeader>
          <nav className="flex flex-col gap-1 px-4">{links}</nav>
          <div className="mt-auto space-y-3 border-t p-4">
            <LiveIndicator />
            <Button variant="outline" className="w-full" onClick={onSignOut}>
              <LogOut /> Sign out
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  )
}
