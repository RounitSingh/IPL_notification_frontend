import { useCallback, useEffect, useState } from 'react'
import { Loader2, Pencil, Plane, Plus, Trash2, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { Field } from './Field'
import { FileUpload } from './FileUpload'
import { saveAndReport } from './report'
import { api } from '@/lib/api'
import { ROLE_LABEL, ROLE_ORDER } from '@/lib/team'
import type { Player, PlayerRole, SquadResponse, Team } from '@/lib/types'

const CURRENT_SEASON = 2027
const ROLE_ITEMS = ROLE_ORDER.map((r) => ({ value: r, label: ROLE_LABEL[r] }))

type Draft = {
  name: string
  role: PlayerRole
  jerseyNumber: string
  nationality: string
  isOverseas: boolean
  photoUrl: string | null
}

const blank: Draft = { name: '', role: 'batter', jerseyNumber: '', nationality: '', isOverseas: false, photoUrl: null }

type DialogProps = {
  open: boolean
  onOpenChange: (o: boolean) => void
  player: Player | null
  season: number
  team: Team
  onSaved: () => void
}

function PlayerDialog({ open, onOpenChange, ...rest }: DialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 p-6 sm:max-w-lg">
        <PlayerForm {...rest} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function PlayerForm({
  player,
  season,
  team,
  onSaved,
  onClose,
}: Omit<DialogProps, 'open' | 'onOpenChange'> & { onClose: () => void }) {
  const [d, setD] = useState<Draft>(() =>
    player
      ? {
          name: player.name,
          role: player.role,
          jerseyNumber: player.jerseyNumber?.toString() ?? '',
          nationality: player.nationality ?? '',
          isOverseas: player.isOverseas,
          photoUrl: player.photoUrl,
        }
      : blank,
  )
  const [busy, setBusy] = useState(false)

  const valid = d.name.trim().length >= 2 && (d.jerseyNumber === '' || /^\d{1,3}$/.test(d.jerseyNumber))

  const submit = async () => {
    setBusy(true)
    const body = {
      name: d.name.trim(),
      role: d.role,
      jerseyNumber: d.jerseyNumber === '' ? null : Number(d.jerseyNumber),
      nationality: d.nationality.trim() || null,
      isOverseas: d.isOverseas,
      photoUrl: d.photoUrl,
    }
    const ok = await saveAndReport(
      team.id,
      (): Promise<unknown> =>
        player
          ? api.patch(`/admin/players/${player.id}`, body)
          : api.post(`/admin/teams/${team.id}/players`, { ...body, season }),
      player ? 'Player updated' : 'Player added',
    )
    setBusy(false)
    if (ok) {
      onSaved()
      onClose()
    }
  }

  return (
    <>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            {player ? `Edit ${player.name}` : `Add player to the ${season} squad`}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" className="sm:col-span-2">
            <Input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} className="h-10" autoFocus />
          </Field>
          <Field label="Role">
            <Select value={d.role} onValueChange={(v) => setD({ ...d, role: v as PlayerRole })} items={ROLE_ITEMS}>
              <SelectTrigger className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLE_ITEMS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Jersey number">
            <Input
              value={d.jerseyNumber}
              inputMode="numeric"
              onChange={(e) => setD({ ...d, jerseyNumber: e.target.value })}
              className="h-10"
              aria-invalid={d.jerseyNumber !== '' && !/^\d{1,3}$/.test(d.jerseyNumber)}
            />
          </Field>
          <Field label="Nationality">
            <Input value={d.nationality} onChange={(e) => setD({ ...d, nationality: e.target.value })} className="h-10" />
          </Field>
          <Field label="Overseas player">
            <label className="flex h-10 items-center gap-3 rounded-lg border px-3 text-sm">
              <Switch checked={d.isOverseas} onCheckedChange={(v) => setD({ ...d, isOverseas: v })} />
              <Plane className="size-4 text-muted-foreground" /> {d.isOverseas ? 'Yes' : 'No'}
            </label>
          </Field>
          <Field label="Photo" className="sm:col-span-2">
            <FileUpload value={d.photoUrl} onChange={(url) => setD({ ...d, photoUrl: url })} />
          </Field>
        </div>
        <DialogFooter className="-mx-6 -mb-6 px-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!valid || busy}>
            {busy && <Loader2 className="animate-spin" />}
            {player ? 'Save player' : 'Add player'}
          </Button>
        </DialogFooter>
    </>
  )
}

export function SquadManager({ team }: { team: Team }) {
  const [data, setData] = useState<SquadResponse | null>(null)
  const [season, setSeason] = useState<number | null>(null)
  const [extraSeasons, setExtraSeasons] = useState<number[]>([])
  const [editing, setEditing] = useState<Player | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState<Player | null>(null)

  const load = useCallback(
    async (s: number | null) => {
      const { data } = await api.get<SquadResponse>(`/teams/${team.id}/players`, { params: s ? { season: s } : {} })
      setData(data)
      setSeason(s ?? data.season ?? CURRENT_SEASON)
    },
    [team.id],
  )

  useEffect(() => {
    let cancelled = false
    api
      .get<SquadResponse>(`/teams/${team.id}/players`)
      .then(({ data }) => {
        if (cancelled) return
        setData(data)
        setSeason(data.season ?? CURRENT_SEASON)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [team.id])

  const seasons = [...new Set([...(data?.seasons ?? []), ...extraSeasons, season ?? CURRENT_SEASON])].sort((a, b) => b - a)
  const nextSeason = Math.max(CURRENT_SEASON, ...seasons) + 1
  const players = data ? ROLE_ORDER.flatMap((r) => data.groups[r]) : []

  const remove = async () => {
    if (!deleting) return
    await saveAndReport(team.id, () => api.delete(`/admin/players/${deleting.id}`), 'Player removed')
    load(season)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Select
            value={String(season ?? CURRENT_SEASON)}
            onValueChange={(v) => load(Number(v))}
            items={seasons.map((s) => ({ value: String(s), label: `Season ${s}` }))}
          >
            <SelectTrigger className="h-9 min-w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {seasons.map((s) => (
                <SelectItem key={s} value={String(s)}>
                  Season {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setExtraSeasons((x) => [...x, nextSeason])
              load(nextSeason)
            }}
          >
            <Plus /> Season {nextSeason}
          </Button>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setDialogOpen(true)
          }}
        >
          <Plus /> Add player
        </Button>
      </div>

      {!data ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : players.length ? (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-14 pl-4">#</TableHead>
                <TableHead>Player</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="hidden sm:table-cell">Nationality</TableHead>
                <TableHead className="w-24 pr-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {players.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="pl-4 font-bold tabular-nums">{p.jerseyNumber ?? '–'}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      {p.photoUrl ? (
                        <img src={p.photoUrl} alt="" className="size-8 rounded-full object-cover" />
                      ) : (
                        <span className="flex size-8 items-center justify-center rounded-full bg-muted">
                          <Users className="size-3.5 text-muted-foreground" />
                        </span>
                      )}
                      <span className="font-medium">{p.name}</span>
                      {p.isOverseas && <Plane className="size-3.5 text-muted-foreground" aria-label="Overseas" />}
                    </div>
                  </TableCell>
                  <TableCell>{ROLE_LABEL[p.role]}</TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">{p.nationality ?? '—'}</TableCell>
                  <TableCell className="pr-4 text-right">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Edit ${p.name}`}
                      onClick={() => {
                        setEditing(p)
                        setDialogOpen(true)
                      }}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => setDeleting(p)}
                    >
                      <Trash2 />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <EmptyState icon={Users} title={`No players in the ${season} squad`} text="Add the first player to start this season's squad." />
      )}

      <PlayerDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        player={editing}
        season={season ?? CURRENT_SEASON}
        team={team}
        onSaved={() => load(season)}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Remove ${deleting?.name}?`}
        description="Squad subscribers are told the player was removed."
        confirmLabel="Remove player"
        destructive
        onConfirm={remove}
      />
    </div>
  )
}
