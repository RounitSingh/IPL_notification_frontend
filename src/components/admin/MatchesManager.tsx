import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Loader2, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { TeamLogo } from '@/components/common/TeamLogo'
import { MatchStatusBadge } from '@/components/team-page/MatchRow'
import { Field } from './Field'
import { saveAndReport } from './report'
import { api } from '@/lib/api'
import { formatDateTime, toLocalInput } from '@/lib/format'
import { useTeamList } from '@/store/teams'
import type { Match, MatchStatus, Team } from '@/lib/types'

const STATUS_ITEMS = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'live', label: 'Live' },
  { value: 'completed', label: 'Completed' },
]

type Draft = {
  opponentId: string
  side: 'home' | 'away'
  season: string
  startsAt: string
  venue: string
  status: MatchStatus
  homeScore: string
  awayScore: string
  result: string
}

type DialogProps = {
  team: Team
  match: Match | null
  open: boolean
  onOpenChange: (o: boolean) => void
  onSaved: () => void
}

function MatchDialog({ open, onOpenChange, ...rest }: DialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] gap-5 overflow-y-auto p-6 sm:max-w-xl">
        <MatchForm {...rest} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function MatchForm({
  team,
  match,
  onSaved,
  onClose,
}: Omit<DialogProps, 'open' | 'onOpenChange'> & { onClose: () => void }) {
  const teams = useTeamList().filter((t) => t.id !== team.id)
  const [d, setD] = useState<Draft>(() => {
    if (match) {
      const home = match.homeTeamId === team.id
      return {
        opponentId: home ? match.awayTeamId : match.homeTeamId,
        side: home ? 'home' : 'away',
        season: String(match.season),
        startsAt: toLocalInput(match.startsAt),
        venue: match.venue ?? '',
        status: match.status,
        homeScore: match.homeScore ?? '',
        awayScore: match.awayScore ?? '',
        result: match.result ?? '',
      }
    }
    return {
      opponentId: teams[0]?.id ?? '',
      side: 'home',
      season: '2027',
      startsAt: '',
      venue: team.homeGround ?? '',
      status: 'scheduled',
      homeScore: '',
      awayScore: '',
      result: '',
    }
  })
  const [busy, setBusy] = useState(false)
  const opponent = teams.find((t) => t.id === d.opponentId)
  const homeTeam = d.side === 'home' ? team : opponent
  const awayTeam = d.side === 'home' ? opponent : team
  const valid = !!d.opponentId && /^\d{4}$/.test(d.season)

  const submit = async () => {
    setBusy(true)
    const body = {
      season: Number(d.season),
      homeTeamId: d.side === 'home' ? team.id : d.opponentId,
      awayTeamId: d.side === 'home' ? d.opponentId : team.id,
      venue: d.venue.trim() || null,
      startsAt: d.startsAt ? new Date(d.startsAt).toISOString() : null,
      status: d.status,
      homeScore: d.homeScore.trim() || null,
      awayScore: d.awayScore.trim() || null,
      result: d.result.trim() || null,
    }
    // The outbox row is keyed on the home team, so wait for that one.
    const ok = await saveAndReport(
      body.homeTeamId,
      () => (match ? api.patch(`/admin/matches/${match.id}`, body) : api.post('/admin/matches', body)),
      match ? 'Match updated' : 'Fixture created',
    )
    setBusy(false)
    if (ok) {
      onSaved()
      onClose()
    }
  }

  const teamItems = teams.map((t) => ({ value: t.id, label: t.name }))

  return (
    <>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">{match ? 'Edit match' : 'New fixture'}</DialogTitle>
        </DialogHeader>

        <div className="flex items-center justify-center gap-4 rounded-xl bg-muted/60 p-4">
          {homeTeam && <TeamLogo team={homeTeam} size="md" />}
          <span className="text-sm font-semibold">
            {homeTeam?.shortName ?? '?'} <span className="text-muted-foreground">v</span> {awayTeam?.shortName ?? '?'}
          </span>
          {awayTeam && <TeamLogo team={awayTeam} size="md" />}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Opponent">
            <Select value={d.opponentId} onValueChange={(v) => setD({ ...d, opponentId: v as string })} items={teamItems}>
              <SelectTrigger className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {teamItems.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label={`${team.shortName} plays`}>
            <Select
              value={d.side}
              onValueChange={(v) => {
                const side = v as 'home' | 'away'
                const venue = side === 'home' ? team.homeGround : opponent?.homeGround
                setD({ ...d, side, venue: venue ?? d.venue })
              }}
              items={[
                { value: 'home', label: 'At home' },
                { value: 'away', label: 'Away' },
              ]}
            >
              <SelectTrigger className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="home">At home</SelectItem>
                <SelectItem value="away">Away</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Starts at">
            <Input type="datetime-local" value={d.startsAt} onChange={(e) => setD({ ...d, startsAt: e.target.value })} className="h-10" />
          </Field>
          <Field label="Season">
            <Input value={d.season} onChange={(e) => setD({ ...d, season: e.target.value })} className="h-10" inputMode="numeric" />
          </Field>
          <Field label="Venue" className="sm:col-span-2">
            <Input value={d.venue} onChange={(e) => setD({ ...d, venue: e.target.value })} className="h-10" />
          </Field>
        </div>

        <div className="space-y-4 rounded-xl border p-4">
          <p className="text-sm font-semibold">Status and result</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Status">
              <Select value={d.status} onValueChange={(v) => setD({ ...d, status: v as MatchStatus })} items={STATUS_ITEMS}>
                <SelectTrigger className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_ITEMS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label={`${homeTeam?.shortName ?? 'Home'} score`}>
              <Input value={d.homeScore} onChange={(e) => setD({ ...d, homeScore: e.target.value })} placeholder="182/6 (20)" className="h-10" />
            </Field>
            <Field label={`${awayTeam?.shortName ?? 'Away'} score`}>
              <Input value={d.awayScore} onChange={(e) => setD({ ...d, awayScore: e.target.value })} placeholder="176/9 (20)" className="h-10" />
            </Field>
          </div>
          <Field label="Result">
            <Input
              value={d.result}
              onChange={(e) => setD({ ...d, result: e.target.value })}
              placeholder={`${homeTeam?.shortName ?? 'CSK'} won by 6 runs`}
              className="h-10"
            />
          </Field>
        </div>

        <DialogFooter className="-mx-6 -mb-6 px-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!valid || busy}>
            {busy && <Loader2 className="animate-spin" />}
            {match ? 'Save match' : 'Create fixture'}
          </Button>
        </DialogFooter>
    </>
  )
}

export function MatchesManager({ team }: { team: Team }) {
  const [matches, setMatches] = useState<Match[] | null>(null)
  const [editing, setEditing] = useState<Match | null>(null)
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState<Match | null>(null)

  const load = useCallback(async () => {
    const { data } = await api.get<{ matches: Match[] }>(`/teams/${team.id}/matches`)
    setMatches(data.matches)
  }, [team.id])

  useEffect(() => {
    let cancelled = false
    api
      .get<{ matches: Match[] }>(`/teams/${team.id}/matches`)
      .then(({ data }) => !cancelled && setMatches(data.matches))
      .catch(() => !cancelled && setMatches([]))
    return () => {
      cancelled = true
    }
  }, [team.id])

  const remove = async () => {
    if (!deleting) return
    await saveAndReport(deleting.homeTeamId, () => api.delete(`/admin/matches/${deleting.id}`), 'Fixture removed')
    load()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{matches ? `${matches.length} fixtures` : ' '}</p>
        <Button
          onClick={() => {
            setEditing(null)
            setOpen(true)
          }}
        >
          <Plus /> New fixture
        </Button>
      </div>

      {!matches ? (
        <Skeleton className="h-48 rounded-xl" />
      ) : matches.length ? (
        <ul className="divide-y overflow-hidden rounded-xl border">
          {matches.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-4 bg-card px-4 py-3 hover:bg-muted/40">
              <div className="flex items-center gap-1">
                <TeamLogo team={m.homeTeam} size="sm" />
                <TeamLogo team={m.awayTeam} size="sm" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {m.homeTeam.name} <span className="text-muted-foreground">v</span> {m.awayTeam.name}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="size-3" /> {formatDateTime(m.startsAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3" /> {m.venue ?? 'TBC'}
                  </span>
                  {m.result && <span className="font-medium text-emerald-700">{m.result}</span>}
                </p>
              </div>
              <MatchStatusBadge status={m.status} />
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Edit match"
                  onClick={() => {
                    setEditing(m)
                    setOpen(true)
                  }}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Delete match"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setDeleting(m)}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={CalendarDays} title="No fixtures yet" text="Create a fixture, then enter scores and the result as the match goes." />
      )}

      <MatchDialog team={team} match={editing} open={open} onOpenChange={setOpen} onSaved={load} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Remove this fixture?"
        description={deleting ? `${deleting.homeTeam.name} v ${deleting.awayTeam.name}` : undefined}
        confirmLabel="Remove"
        destructive
        onConfirm={remove}
      />
    </div>
  )
}
