import { CalendarDays, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { TeamLogo } from '@/components/common/TeamLogo'
import { formatDateTime } from '@/lib/format'
import { useTeamStore } from '@/store/teams'
import { cn } from '@/lib/utils'
import type { Match, MatchStatus } from '@/lib/types'

const STATUS_STYLE: Record<MatchStatus, string> = {
  scheduled: 'bg-blue-50 text-blue-700 ring-blue-200',
  live: 'bg-red-50 text-red-700 ring-red-200',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
}

export function MatchStatusBadge({ status }: { status: MatchStatus }) {
  return (
    <Badge className={cn('gap-1.5 capitalize ring-1 ring-inset', STATUS_STYLE[status])}>
      {status === 'live' && <span className="size-1.5 animate-pulse rounded-full bg-red-500" />}
      {status}
    </Badge>
  )
}

export function MatchRow({ match }: { match: Match }) {
  const byId = useTeamStore((s) => s.byId)
  const side = (id: string, ref: Match['homeTeam'], score: string | null, align: 'left' | 'right') => {
    const team = byId[id] ?? ref
    return (
      <div className={cn('flex min-w-0 flex-1 items-center gap-3', align === 'right' && 'flex-row-reverse text-right')}>
        <TeamLogo team={team} size="md" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{ref.name}</p>
          {score && <p className="text-sm font-bold text-foreground/80 tabular-nums">{score}</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5" /> {formatDateTime(match.startsAt)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-3.5" /> {match.venue ?? 'Venue TBC'}
          <MatchStatusBadge status={match.status} />
        </span>
      </div>
      <div className="flex items-center gap-4">
        {side(match.homeTeamId, match.homeTeam, match.homeScore, 'left')}
        <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">VS</span>
        {side(match.awayTeamId, match.awayTeam, match.awayScore, 'right')}
      </div>
      {match.result && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-center text-sm font-medium text-emerald-800">{match.result}</p>
      )}
    </div>
  )
}
