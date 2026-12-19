import { Link } from 'react-router'
import { LinkButton } from '@/components/common/LinkButton'
import { ArrowUpRight, MapPin, Trophy } from 'lucide-react'
import { TeamLogo } from '@/components/common/TeamLogo'
import { SubscribeButton } from './SubscribeButton'
import { teamTheme } from '@/lib/team'
import type { Team } from '@/lib/types'

export function TeamCard({ team }: { team: Team }) {
  const theme = teamTheme(team)
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5">
      <Link
        to={`/teams/${team.id}`}
        className="team-stripes relative flex h-36 items-center justify-center overflow-hidden"
        style={{ backgroundColor: theme.color, color: theme.text }}
      >
        <span
          className="absolute inset-x-0 bottom-0 h-14"
          style={{ background: `linear-gradient(to top, ${theme.dark}66, transparent)` }}
        />
        <TeamLogo
          team={team}
          size="xl"
          className="relative shadow-lg transition-transform duration-300 group-hover:scale-105"
          ring
        />
        {team.titles > 0 && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
            <Trophy className="size-3" /> {team.titles}×
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link to={`/teams/${team.id}`} className="group/title flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-semibold tracking-tight">{team.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
              <MapPin className="size-3 shrink-0" /> {team.city ?? '—'}
            </p>
          </div>
          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/title:translate-x-0.5 group-hover/title:-translate-y-0.5" />
        </Link>

        <dl className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-muted/60 p-2.5 text-center">
          <div>
            <dt className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">Points</dt>
            <dd className="text-base font-bold tabular-nums">{team.stats?.points ?? 0}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">W / L</dt>
            <dd className="text-base font-bold tabular-nums">
              {team.stats?.wins ?? 0}/{team.stats?.losses ?? 0}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">NRR</dt>
            <dd className="text-base font-bold tabular-nums">{Number(team.stats?.netRunRate ?? 0).toFixed(2)}</dd>
          </div>
        </dl>

        <p className="mt-3 truncate text-xs text-muted-foreground">
          Captain <span className="font-medium text-foreground">{team.captain ?? '—'}</span>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <LinkButton to={`/teams/${team.id}`} variant="outline" className="h-9">
            View team
          </LinkButton>
          <SubscribeButton team={team} />
        </div>
      </div>
    </article>
  )
}
