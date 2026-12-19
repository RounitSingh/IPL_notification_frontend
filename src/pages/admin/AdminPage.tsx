import { useEffect, useMemo, useState } from 'react'
import { LinkButton } from '@/components/common/LinkButton'
import { useSearchParams } from 'react-router'
import { CalendarDays, ExternalLink, Newspaper, PlaySquare, Plus, Search, Shield, Terminal, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TeamLogo } from '@/components/common/TeamLogo'
import { OverviewEditor } from '@/components/admin/OverviewEditor'
import { SquadManager } from '@/components/admin/SquadManager'
import { ContentManager } from '@/components/admin/ContentManager'
import { MatchesManager } from '@/components/admin/MatchesManager'
import { ChangeLog } from '@/components/admin/ChangeLog'
import { NewTeamDialog } from '@/components/admin/NewTeamDialog'
import { useTeamList, useTeamStore } from '@/store/teams'
import { cn } from '@/lib/utils'

const TABS = [
  { key: 'overview', label: 'Overview', icon: Shield },
  { key: 'squad', label: 'Squad', icon: Users },
  { key: 'news', label: 'News', icon: Newspaper },
  { key: 'videos', label: 'Videos', icon: PlaySquare },
  { key: 'matches', label: 'Matches', icon: CalendarDays },
] as const

export default function AdminPage() {
  const teams = useTeamList()
  const loaded = useTeamStore((s) => s.loaded)
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [newTeam, setNewTeam] = useState(false)

  const selectedId = params.get('team') ?? teams[0]?.id
  const tab = params.get('tab') ?? 'overview'
  const team = teams.find((t) => t.id === selectedId) ?? teams[0]
  const select = (id: string, t = tab) => setParams({ team: id, tab: t }, { replace: true })

  useEffect(() => {
    if (loaded && team && params.get('team') !== team.id) select(team.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, team?.id])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? teams.filter((t) => t.name.toLowerCase().includes(q) || t.shortName.toLowerCase().includes(q)) : teams
  }, [teams, query])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Admin · manage teams</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Edit a team's overview, squad, news, videos and matches. Each save goes through the trigger and outbox to matching subscribers.
          </p>
        </div>
        <div className="hidden items-center gap-2 rounded-lg border bg-card px-3 py-2 font-mono text-xs text-muted-foreground lg:flex">
          <Terminal className="size-3.5" /> npm run admin -- set MI captain "Name"
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Team list */}
        <aside className="h-fit rounded-2xl border bg-card p-2 shadow-sm lg:sticky lg:top-20">
          <div className="relative p-1.5">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a team" className="h-9 pl-9" />
          </div>
          <nav className="mt-1 flex gap-1 overflow-x-auto lg:max-h-[60vh] lg:flex-col lg:overflow-y-auto">
            {!loaded
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="m-1 h-10 rounded-lg" />)
              : filtered.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => select(t.id)}
                    className={cn(
                      'flex shrink-0 items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition-colors',
                      t.id === team?.id ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-muted',
                    )}
                  >
                    <TeamLogo team={t} size="xs" />
                    <span className="truncate">{t.name}</span>
                  </button>
                ))}
          </nav>
          <div className="border-t p-1.5 pt-2">
            <Button variant="ghost" className="w-full justify-start" onClick={() => setNewTeam(true)}>
              <Plus /> New team
            </Button>
          </div>
        </aside>

        <div className="min-w-0 space-y-6">
          {!team ? (
            <Skeleton className="h-96 rounded-2xl" />
          ) : (
            <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <TeamLogo team={team} size="md" />
                  <div>
                    <h2 className="text-lg font-bold">{team.name}</h2>
                    <p className="text-xs text-muted-foreground">
                      {team.shortName} · {team.city ?? '—'}
                    </p>
                  </div>
                </div>
                <LinkButton to={`/teams/${team.id}`} variant="outline" size="sm">
                  <ExternalLink /> View page
                </LinkButton>
              </div>

              <Tabs value={tab} onValueChange={(v) => select(team.id, v as string)} className="mt-5 gap-6">
                <div className="scrollbar-thin overflow-x-auto border-b">
                  <TabsList variant="line" className="h-10 gap-1 p-0">
                    {TABS.map((t) => (
                      <TabsTrigger key={t.key} value={t.key} className="h-10 flex-none px-3 after:!bg-primary data-active:font-semibold">
                        <t.icon className="size-4" /> {t.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
                <TabsContent value="overview">
                  <OverviewEditor key={`${team.id}-${team.updatedAt}`} team={team} onDeleted={() => setParams({}, { replace: true })} />
                </TabsContent>
                <TabsContent value="squad">
                  <SquadManager key={team.id} team={team} />
                </TabsContent>
                <TabsContent value="news">
                  <ContentManager key={`news-${team.id}`} team={team} kind="news" />
                </TabsContent>
                <TabsContent value="videos">
                  <ContentManager key={`videos-${team.id}`} team={team} kind="videos" />
                </TabsContent>
                <TabsContent value="matches">
                  <MatchesManager key={team.id} team={team} />
                </TabsContent>
              </Tabs>
            </section>
          )}

          <ChangeLog teamId={team?.id} />
        </div>
      </div>

      <NewTeamDialog open={newTeam} onOpenChange={setNewTeam} onCreated={(t) => select(t.id, 'overview')} />
    </div>
  )
}
