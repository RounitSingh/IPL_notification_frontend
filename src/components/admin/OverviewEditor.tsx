import { useMemo, useState } from 'react'
import { Loader2, RotateCcw, Save, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Field } from './Field'
import { FileUpload } from './FileUpload'
import { saveAndReport } from './report'
import { api } from '@/lib/api'
import { useTeamStore } from '@/store/teams'
import type { Team } from '@/lib/types'

type Form = {
  captain: string
  coach: string
  owner: string
  homeGround: string
  city: string
  titles: string
  titleYears: string
  primaryColor: string
  logoUrl: string | null
  matches: string
  wins: string
  losses: string
  points: string
  netRunRate: string
}

const toForm = (t: Team): Form => ({
  captain: t.captain ?? '',
  coach: t.coach ?? '',
  owner: t.owner ?? '',
  homeGround: t.homeGround ?? '',
  city: t.city ?? '',
  titles: String(t.titles ?? 0),
  titleYears: (t.titleYears ?? []).join(', '),
  primaryColor: t.primaryColor ?? '#1d4ed8',
  logoUrl: t.logoUrl,
  matches: String(t.stats?.matches ?? 0),
  wins: String(t.stats?.wins ?? 0),
  losses: String(t.stats?.losses ?? 0),
  points: String(t.stats?.points ?? 0),
  netRunRate: String(t.stats?.netRunRate ?? 0),
})

const TEXT_FIELDS = ['captain', 'coach', 'owner', 'homeGround', 'city'] as const
const STAT_FIELDS = ['matches', 'wins', 'losses', 'points', 'netRunRate'] as const

/** Build a PATCH body holding only what changed; stats are sent as a partial object. */
const buildPatch = (team: Team, f: Form) => {
  const patch: Record<string, unknown> = {}
  for (const k of TEXT_FIELDS) {
    const v = f[k].trim()
    if (v !== (team[k] ?? '')) patch[k] = v || null
  }
  if (Number(f.titles) !== team.titles) patch.titles = Number(f.titles)
  const years = f.titleYears
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
  if (JSON.stringify(years) !== JSON.stringify(team.titleYears ?? [])) patch.titleYears = years
  if (f.primaryColor.toLowerCase() !== (team.primaryColor ?? '').toLowerCase()) patch.primaryColor = f.primaryColor
  if ((f.logoUrl ?? null) !== (team.logoUrl ?? null)) patch.logoUrl = f.logoUrl
  const stats: Record<string, number> = {}
  for (const k of STAT_FIELDS) {
    if (Number(f[k]) !== Number(team.stats?.[k] ?? 0)) stats[k] = Number(f[k])
  }
  if (Object.keys(stats).length) patch.stats = stats
  return patch
}

const invalid = (f: Form) => {
  const ints = ['titles', 'matches', 'wins', 'losses'] as const
  if (ints.some((k) => !/^\d+$/.test(f[k]))) return 'Titles, matches, wins and losses must be whole numbers'
  if (!/^-?\d+$/.test(f.points)) return 'Points must be a whole number'
  if (Number.isNaN(Number(f.netRunRate))) return 'Net run rate must be a number'
  if (f.titleYears.split(/[\s,]+/).filter(Boolean).some((y) => !/^\d{4}$/.test(y)))
    return 'Title years must be 4-digit years separated by commas'
  return null
}

export function OverviewEditor({ team, onDeleted }: { team: Team; onDeleted: () => void }) {
  const applyTeamUpdate = useTeamStore((s) => s.applyTeamUpdate)
  const [form, setForm] = useState<Form>(() => toForm(team))
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  // The parent keys this editor on team id + updatedAt, so it re-mounts (and re-syncs) when the team changes.

  const patch = useMemo(() => buildPatch(team, form), [team, form])
  const changedKeys = new Set([...Object.keys(patch), ...Object.keys((patch.stats as object) ?? {})])
  const dirty = Object.keys(patch).length
  const changeCount = changedKeys.size - (patch.stats ? 1 : 0)
  const error = invalid(form)

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const save = async () => {
    if (error || !dirty) return
    setSaving(true)
    const res = await saveAndReport(team.id, () => api.patch<{ team: Team }>(`/admin/teams/${team.id}`, patch), 'Saved')
    if (res) applyTeamUpdate(team.id, res.data.team)
    setSaving(false)
  }

  const remove = async () => {
    await api.delete(`/admin/teams/${team.id}`)
    applyTeamUpdate(team.id, null)
    onDeleted()
  }

  const input = (k: keyof Form, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <Field label={label} htmlFor={`f-${k}`} changed={changedKeys.has(k)}>
      <Input id={`f-${k}`} value={String(form[k] ?? '')} onChange={set(k)} className="h-10" {...props} />
    </Field>
  )

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {input('captain', 'Captain')}
        {input('coach', 'Coach')}
        {input('owner', 'Owner')}
        {input('homeGround', 'Venue')}
        {input('city', 'City')}
        {input('titles', 'Titles', { inputMode: 'numeric' })}
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold">Points table</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {input('matches', 'Played', { inputMode: 'numeric' })}
          {input('wins', 'Wins', { inputMode: 'numeric' })}
          {input('losses', 'Losses', { inputMode: 'numeric' })}
          {input('points', 'Points', { inputMode: 'numeric' })}
          {input('netRunRate', 'Net run rate', { inputMode: 'decimal' })}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {input('titleYears', 'Title years', { placeholder: '2010, 2011, 2018' })}
        <Field label="Team colour" changed={changedKeys.has('primaryColor')}>
          <div className="flex gap-2">
            <input
              type="color"
              value={form.primaryColor}
              onChange={set('primaryColor')}
              className="h-10 w-12 cursor-pointer rounded-lg border bg-background p-1"
              aria-label="Pick team colour"
            />
            <Input value={form.primaryColor} onChange={set('primaryColor')} className="h-10 font-mono" />
          </div>
        </Field>
        <Field label="Logo" changed={changedKeys.has('logoUrl')}>
          <FileUpload value={form.logoUrl} onChange={(url) => setForm((f) => ({ ...f, logoUrl: url }))} />
        </Field>
      </div>

      <Separator />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className={error ? 'text-sm text-red-600' : 'text-sm text-muted-foreground'}>
          {error ?? (dirty ? `${changeCount} unsaved change${changeCount > 1 ? 's' : ''}` : 'No unsaved changes')}
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setConfirmDelete(true)}>
            <Trash2 /> Delete team
          </Button>
          <Button variant="outline" className="h-10" onClick={() => setForm(toForm(team))} disabled={!dirty || saving}>
            <RotateCcw /> Reset
          </Button>
          <Button className="h-10 px-5" onClick={save} disabled={!dirty || !!error || saving}>
            {saving ? <Loader2 className="animate-spin" /> : <Save />}
            Save changes
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete ${team.name}?`}
        description="This removes the team with its squad, news, videos, fixtures and every fan's subscription to it. Notification history is kept."
        confirmLabel="Delete team"
        destructive
        onConfirm={remove}
      />
    </div>
  )
}
