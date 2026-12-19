import { useEffect, useState, type ReactNode } from 'react'
import { LinkButton } from '@/components/common/LinkButton'
import { Link, useParams, useSearchParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Crown,
  Building2,
  MapPin,
  Newspaper,
  PlaySquare,
  Trophy,
  UserRound,
  Users,
  Shield,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TeamLogo } from '@/components/common/TeamLogo'
import { EmptyState } from '@/components/common/EmptyState'
import { SubscribeButton } from '@/components/teams/SubscribeButton'
import { PlayerCard } from '@/components/team-page/PlayerCard'
import { VideoCard } from '@/components/team-page/VideoCard'
import { NewsCard } from '@/components/team-page/NewsCard'
import { MatchRow } from '@/components/team-page/MatchRow'
import { VideoPlayerDialog } from '@/components/team-page/VideoPlayerDialog'
import { NewsStoryDialog } from '@/components/team-page/NewsStoryDialog'
import { useTeamPageStore } from '@/store/teamPage'
import { useSubscriptionStore } from '@/store/subscriptions'
import { useTeamStore } from '@/store/teams'
import { joinTeamRoom } from '@/lib/socket'
import { ROLE_GROUP_LABEL, ROLE_ORDER, teamTheme, topicLabel, type TeamTheme } from '@/lib/team'
import type { Video } from '@/lib/types'

const TABS = ['overview', 'squad', 'matches', 'news', 'videos'] as const
type Tab = (typeof TABS)[number]

function Section({ title, onMore, children }: { title: string; onMore?: () => void; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        {onMore && (
          <Button variant="outline" size="sm" className="rounded-full px-3" onClick={onMore}>
            More <ArrowRight />
          </Button>
        )}
      </div>
      {children}
    </section>
  )
}

const CardGrid = ({ children, cols = 4 }: { children: ReactNode; cols?: 3 | 4 | 5 }) => (
  <div
    className={
      cols === 5
        ? 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5'
        : cols === 3
          ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'
          : 'grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4'
    }
  >
    {children}
  </div>
)

const GridSkeleton = ({ n = 4, h = 'h-48' }: { n?: number; h?: string }) => (
  <CardGrid>
    {Array.from({ length: n }).map((_, i) => (
      <Skeleton key={i} className={`${h} rounded-2xl`} />
    ))}
  </CardGrid>
)

export default function TeamPage() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const tab = (TABS.includes(params.get('tab') as Tab) ? params.get('tab') : 'overview') as Tab
  const setTab = (t: Tab) => setParams(t === 'overview' ? {} : { tab: t }, { replace: true })

  const store = useTeamPageStore()
  const { overview, squad, matches, news, videos, loading, error } = store
  const liveTeam = useTeamStore((s) => s.byId[id])
  const sub = useSubscriptionStore((s) => s.byTeamId[id])
  const team = overview?.team.id === id ? { ...overview.team, ...(liveTeam ?? {}) } : liveTeam

  const [playing, setPlaying] = useState<Video | null>(null)
  const [storyId, setStoryId] = useState<string | null>(null)

  useEffect(() => {
    store.open(id)
    return joinTeamRoom(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  // Load each tab lazily the first time it is shown.
  useEffect(() => {
    if (store.teamId !== id) return
    if (tab === 'squad' && !squad) store.fetchSquad().catch(() => {})
    if (tab === 'matches' && !matches) store.fetchMatches().catch(() => {})
    if (tab === 'news' && !news) store.fetchNews().catch(() => {})
    if (tab === 'videos' && !videos) store.fetchVideos().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, id, store.teamId, squad, matches, news, videos])

  if (error && !team) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={Shield}
          title="Team not found"
          text="It may have been removed by an admin."
          action={
            <LinkButton to="/">
              <ArrowLeft /> All teams
            </LinkButton>
          }
        />
      </div>
    )
  }

  const theme: TeamTheme = teamTheme(team)
  const titleYears = team?.titleYears ?? []

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="size-4" /> All teams
      </Link>

      {/* Banner */}
      {!team || loading ? (
        <Skeleton className="mt-4 h-48 rounded-3xl" />
      ) : (
        <header
          className="team-stripes relative mt-4 overflow-hidden rounded-3xl p-6 shadow-sm sm:p-8"
          style={{ backgroundColor: theme.color, color: theme.text }}
        >
          <div className="pointer-events-none absolute -right-16 -bottom-24 size-72 rounded-full bg-white/10" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{team.name}</h1>
              {titleYears.length > 0 ? (
                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium opacity-90">
                  <Trophy className="size-4" /> Champions {titleYears.join(', ')}
                </p>
              ) : (
                <p className="mt-2 text-sm opacity-80">Still chasing a first title</p>
              )}
              <p className="mt-1.5 flex items-center gap-1.5 text-sm opacity-80">
                <MapPin className="size-4" /> {[team.city, team.homeGround].filter(Boolean).join(' · ')}
              </p>
              {sub && (
                <p className="mt-4 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-black/15 px-3 py-1 text-xs font-medium">
                  Following:{' '}
                  {sub.fields.length ? sub.fields.map(topicLabel).join(', ') : 'everything'}
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-row-reverse items-center justify-between gap-4 sm:flex-col sm:items-end">
              <TeamLogo team={team} size="xl" ring className="shadow-xl" />
              <SubscribeButton team={team} variant="banner" />
            </div>
          </div>
        </header>
      )}

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="mt-6 gap-6">
        <div className="scrollbar-thin overflow-x-auto border-b">
          <TabsList variant="line" className="h-11 gap-2 p-0">
            {[
              { key: 'overview', label: 'Overview', icon: Shield },
              { key: 'squad', label: 'Squad', icon: Users },
              { key: 'matches', label: 'Matches', icon: CalendarDays },
              { key: 'news', label: 'News', icon: Newspaper },
              { key: 'videos', label: 'Videos', icon: PlaySquare },
            ].map((t) => (
              <TabsTrigger
                key={t.key}
                value={t.key}
                className="h-11 flex-none px-3 text-[15px] after:!bg-primary data-active:font-semibold"
              >
                <t.icon className="size-4" /> {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-10">
          {!overview || !team ? (
            <GridSkeleton h="h-20" />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { label: 'Captain', value: team.captain, icon: Crown },
                  { label: 'Coach', value: team.coach, icon: UserRound },
                  { label: 'Owner', value: team.owner, icon: Building2 },
                  { label: 'Venue', value: team.homeGround, icon: MapPin },
                ].map((f) => (
                  <div key={f.label} className="flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-sm">
                    <span
                      className="flex size-9 shrink-0 items-center justify-center rounded-xl"
                      style={{ background: theme.light, color: theme.dark }}
                    >
                      <f.icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{f.label}</p>
                      <p className="font-semibold leading-snug">{f.value || '—'}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  { label: 'Played', value: team.stats?.matches ?? 0 },
                  { label: 'Won', value: team.stats?.wins ?? 0 },
                  { label: 'Lost', value: team.stats?.losses ?? 0 },
                  { label: 'Points', value: team.stats?.points ?? 0, highlight: true },
                  { label: 'Net run rate', value: Number(team.stats?.netRunRate ?? 0).toFixed(3) },
                ].map((s) => (
                  <div
                    key={s.label}
                    className={
                      s.highlight
                        ? 'rounded-2xl bg-primary p-4 text-primary-foreground shadow-sm shadow-primary/20'
                        : 'rounded-2xl border bg-card p-4 shadow-sm'
                    }
                  >
                    <p className={s.highlight ? 'text-xs text-primary-foreground/75' : 'text-xs text-muted-foreground'}>{s.label}</p>
                    <p className="mt-1 text-2xl font-bold tabular-nums">{s.value}</p>
                  </div>
                ))}
              </div>

              <Section title="Squad" onMore={() => setTab('squad')}>
                {overview.players.length ? (
                  <CardGrid>
                    {overview.players.map((p) => (
                      <PlayerCard key={p.id} player={p} theme={theme} />
                    ))}
                  </CardGrid>
                ) : (
                  <EmptyState icon={Users} title="No squad announced yet" />
                )}
              </Section>

              <Section title="Videos" onMore={() => setTab('videos')}>
                {overview.videos.length ? (
                  <CardGrid>
                    {overview.videos.map((v) => (
                      <VideoCard key={v.id} video={v} theme={theme} onPlay={() => setPlaying(v)} />
                    ))}
                  </CardGrid>
                ) : (
                  <EmptyState icon={PlaySquare} title="No videos yet" />
                )}
              </Section>

              <Section title="News" onMore={() => setTab('news')}>
                {overview.news.length ? (
                  <CardGrid>
                    {overview.news.map((n) => (
                      <NewsCard key={n.id} item={n} theme={theme} showSummary={false} onOpen={() => setStoryId(n.id)} />
                    ))}
                  </CardGrid>
                ) : (
                  <EmptyState icon={Newspaper} title="No news yet" />
                )}
              </Section>
            </>
          )}
        </TabsContent>

        {/* Squad */}
        <TabsContent value="squad" className="space-y-8">
          {!squad ? (
            <GridSkeleton n={8} h="h-56" />
          ) : !squad.season ? (
            <EmptyState icon={Users} title="No squad announced yet" text="Players appear here once an admin adds them." />
          ) : (
            <>
              <div className="flex items-center gap-3">
                <Select
                  value={String(squad.season)}
                  onValueChange={(v) => store.fetchSquad(Number(v))}
                  items={squad.seasons.map((s) => ({ value: String(s), label: `Season ${s}` }))}
                >
                  <SelectTrigger className="h-9 rounded-full bg-card px-4 font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {squad.seasons.map((s) => (
                      <SelectItem key={s} value={String(s)}>
                        Season {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-sm text-muted-foreground">
                  {ROLE_ORDER.reduce((n, r) => n + squad.groups[r].length, 0)} players
                </span>
              </div>
              {ROLE_ORDER.filter((r) => squad.groups[r].length).map((role) => (
                <section key={role} className="space-y-3">
                  <h3 className="flex items-center gap-2 font-bold">
                    {ROLE_GROUP_LABEL[role]}
                    <span className="rounded-full bg-muted px-2 text-xs font-semibold text-muted-foreground">
                      {squad.groups[role].length}
                    </span>
                  </h3>
                  <CardGrid cols={5}>
                    {squad.groups[role].map((p) => (
                      <PlayerCard key={p.id} player={p} theme={theme} />
                    ))}
                  </CardGrid>
                </section>
              ))}
            </>
          )}
        </TabsContent>

        {/* Matches */}
        <TabsContent value="matches">
          {!matches ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : matches.length ? (
            <div className="space-y-3">
              {matches.map((m) => (
                <MatchRow key={m.id} match={m} />
              ))}
            </div>
          ) : (
            <EmptyState icon={CalendarDays} title="No fixtures yet" text="Fixtures and results show up here." />
          )}
        </TabsContent>

        {/* News */}
        <TabsContent value="news">
          {!news ? (
            <GridSkeleton n={4} h="h-64" />
          ) : news.length ? (
            <CardGrid cols={3}>
              {news.map((n) => (
                <NewsCard key={n.id} item={n} theme={theme} onOpen={() => setStoryId(n.id)} />
              ))}
            </CardGrid>
          ) : (
            <EmptyState icon={Newspaper} title="No stories published yet" />
          )}
        </TabsContent>

        {/* Videos */}
        <TabsContent value="videos">
          {!videos ? (
            <GridSkeleton n={4} h="h-56" />
          ) : videos.length ? (
            <CardGrid cols={3}>
              {videos.map((v) => (
                <VideoCard key={v.id} video={v} theme={theme} onPlay={() => setPlaying(v)} />
              ))}
            </CardGrid>
          ) : (
            <EmptyState icon={PlaySquare} title="No videos published yet" />
          )}
        </TabsContent>
      </Tabs>

      <VideoPlayerDialog video={playing} onClose={() => setPlaying(null)} />
      <NewsStoryDialog storyId={storyId} theme={theme} onClose={() => setStoryId(null)} />
    </div>
  )
}
