import { useMemo, useState } from 'react'
import { LinkButton } from '@/components/common/LinkButton'
import { Link } from 'react-router'
import { BellOff, BellRing, CheckCheck, Inbox, Loader2, Settings2, Wifi, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { NotificationItem } from '@/components/notifications/NotificationItem'
import { EmptyState } from '@/components/common/EmptyState'
import { TeamLogo } from '@/components/common/TeamLogo'
import { SubscribeDialog } from '@/components/teams/SubscribeDialog'
import { useNotificationStore } from '@/store/notifications'
import { useSubscriptionStore } from '@/store/subscriptions'
import { useTeamStore } from '@/store/teams'
import { useConnectionStore } from '@/store/connection'
import { topicLabel } from '@/lib/team'
import type { Notification, Team } from '@/lib/types'

const dayLabel = (iso: string) => {
  const d = new Date(iso)
  const today = new Date()
  const yesterday = new Date(Date.now() - 86_400_000)
  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
}

export default function NotificationsPage() {
  const { items, unreadCount, loading, nextBefore, loadingMore, loadMore, markRead, markAllRead } =
    useNotificationStore()
  const subs = useSubscriptionStore((s) => s.byTeamId)
  const teams = useTeamStore((s) => s.byId)
  const status = useConnectionStore((s) => s.status)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [editing, setEditing] = useState<Team | null>(null)

  const groups = useMemo(() => {
    const list = filter === 'unread' ? items.filter((i) => !i.read) : items
    const out: { label: string; items: Notification[] }[] = []
    for (const n of list) {
      const label = dayLabel(n.createdAt)
      const last = out.at(-1)
      if (last?.label === label) last.items.push(n)
      else out.push({ label, items: [n] })
    }
    return out
  }, [items, filter])

  const subscriptions = Object.values(subs)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Notifications</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every change to the teams you follow. Anything that happened while you were away is kept here.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as 'all' | 'unread')}>
            <TabsList className="h-9">
              <TabsTrigger value="all" className="px-3">
                All
              </TabsTrigger>
              <TabsTrigger value="unread" className="px-3">
                Unread
                {unreadCount > 0 && (
                  <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
                    {unreadCount}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" className="h-9" onClick={() => markAllRead()} disabled={!unreadCount}>
            <CheckCheck /> Mark all read
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))}
            </div>
          ) : groups.length ? (
            <div className="space-y-8">
              {groups.map((g) => (
                <section key={g.label}>
                  <h2 className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{g.label}</h2>
                  <div className="space-y-2.5">
                    {g.items.map((n) => (
                      <NotificationItem key={n.id} notification={n} onRead={markRead} />
                    ))}
                  </div>
                </section>
              ))}
              {nextBefore && filter === 'all' && (
                <div className="flex justify-center">
                  <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
                    {loadingMore && <Loader2 className="animate-spin" />} Load older
                  </Button>
                </div>
              )}
            </div>
          ) : filter === 'unread' ? (
            <EmptyState icon={CheckCheck} title="All caught up" text="No unread notifications." />
          ) : (
            <EmptyState
              icon={Inbox}
              title="No notifications yet"
              text="Subscribe to a team. When an admin changes something you follow, it lands here instantly."
              action={<LinkButton to="/">Browse teams</LinkButton>}
            />
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span
                className={
                  status === 'connected'
                    ? 'flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600'
                    : 'flex size-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500'
                }
              >
                {status === 'connected' ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}
              </span>
              <div>
                <p className="text-sm font-semibold">{status === 'connected' ? 'Live feed connected' : 'Live feed offline'}</p>
                <p className="text-xs text-muted-foreground">
                  {status === 'connected' ? 'New changes appear as toasts.' : 'Reconnecting. Nothing will be lost.'}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card shadow-sm">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <BellRing className="size-4 text-primary" /> Following
              </p>
              <span className="text-xs text-muted-foreground">{subscriptions.length} teams</span>
            </div>
            {subscriptions.length ? (
              <ul className="divide-y">
                {subscriptions.map((s) => {
                  const team = teams[s.teamId]
                  if (!team) return null
                  return (
                    <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                      <TeamLogo team={team} size="sm" />
                      <div className="min-w-0 flex-1">
                        <Link to={`/teams/${team.id}`} className="block truncate text-sm font-medium hover:text-primary">
                          {team.name}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">
                          {s.fields.length ? s.fields.map(topicLabel).join(', ') : 'Everything'}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon-sm" onClick={() => setEditing(team)} aria-label="Edit subscription">
                        <Settings2 />
                      </Button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                <BellOff className="size-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">You don't follow any team yet.</p>
                <LinkButton to="/" size="sm" variant="outline">
                  Find a team
                </LinkButton>
              </div>
            )}
          </div>
        </aside>
      </div>

      {editing && <SubscribeDialog team={editing} open={!!editing} onOpenChange={(o) => !o && setEditing(null)} />}
    </div>
  )
}
