import { useMemo, useState } from 'react'
import { BellRing, Search, Trophy, Users, Zap } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TeamCard } from '@/components/teams/TeamCard'
import { EmptyState } from '@/components/common/EmptyState'
import { useTeamList, useTeamStore } from '@/store/teams'
import { useSubscriptionStore } from '@/store/subscriptions'
import { useNotificationStore } from '@/store/notifications'
import { useAuthStore } from '@/store/auth'

export default function TeamsPage() {
  const teams = useTeamList()
  const loading = useTeamStore((s) => s.loading)
  const error = useTeamStore((s) => s.error)
  const subs = useSubscriptionStore((s) => s.byTeamId)
  const unread = useNotificationStore((s) => s.unreadCount)
  const name = useAuthStore((s) => s.user?.name.split(' ')[0])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'following'>('all')

  const followingCount = Object.keys(subs).length
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return teams.filter(
      (t) =>
        (filter === 'all' || subs[t.id]) &&
        (!q || [t.name, t.shortName, t.city, t.captain].some((v) => v?.toLowerCase().includes(q))),
    )
  }, [teams, subs, query, filter])

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0b1a4a] via-[#102a72] to-[#0a3d8f] text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-24 right-[-6rem] size-[26rem] rounded-full border-[40px] border-sky-400/20" />
        <div className="pointer-events-none absolute top-10 right-24 size-28 rounded-full bg-sky-400/70 blur-[2px]" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 size-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/15">
            <Zap className="size-3.5 text-amber-300" /> Live team updates in about a second
          </p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Teams</h1>
          <p className="mt-2 max-w-xl text-white/70">
            {name ? `Welcome back, ${name}. ` : ''}Follow a whole team or only the fields you care about: captain, points,
            squad, news and more.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {[
              { icon: Trophy, label: 'Teams', value: teams.length || '—' },
              { icon: Users, label: 'Following', value: followingCount },
              { icon: BellRing, label: 'Unread updates', value: unread },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2.5 ring-1 ring-white/10 backdrop-blur">
                <s.icon className="size-4 text-sky-300" />
                <span className="text-xl font-bold tabular-nums">{s.value}</span>
                <span className="text-xs text-white/65">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as 'all' | 'following')}>
            <TabsList className="h-9">
              <TabsTrigger value="all" className="px-3">
                All teams
              </TabsTrigger>
              <TabsTrigger value="following" className="px-3">
                Following
                <span className="rounded-full bg-primary/10 px-1.5 text-[11px] font-semibold text-primary">{followingCount}</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search team, city or captain"
              className="h-9 bg-card pl-9"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border bg-card">
                <Skeleton className="h-36 rounded-none" />
                <div className="space-y-3 p-4">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-9 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyState icon={Trophy} title={error} text="Check that the API server is running, then refresh." />
        ) : visible.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((t) => (
              <TeamCard key={t.id} team={t} />
            ))}
          </div>
        ) : filter === 'following' && !query ? (
          <EmptyState
            icon={BellRing}
            title="You're not following any team yet"
            text="Hit Subscribe on a team to get its changes live, and find them in your inbox later."
          />
        ) : (
          <EmptyState icon={Search} title="No teams match your search" text="Try a different name, city or captain." />
        )}
      </div>
    </>
  )
}
