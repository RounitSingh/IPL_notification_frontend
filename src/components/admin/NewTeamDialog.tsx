import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field } from './Field'
import { api, errorMessage } from '@/lib/api'
import { useTeamStore } from '@/store/teams'
import type { Team } from '@/lib/types'

export function NewTeamDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onCreated: (team: Team) => void
}) {
  const applyTeamUpdate = useTeamStore((s) => s.applyTeamUpdate)
  const [f, setF] = useState({ name: '', shortName: '', city: '', homeGround: '', captain: '', coach: '', primaryColor: '#1d4ed8' })
  const [busy, setBusy] = useState(false)
  const valid = f.name.trim().length >= 2 && /^[A-Za-z]{2,10}$/.test(f.shortName.trim())

  const submit = async () => {
    setBusy(true)
    try {
      const body = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim() || null]))
      const { data } = await api.post<{ team: Team }>('/admin/teams', body)
      applyTeamUpdate(data.team.id, data.team)
      toast.success(`${data.team.name} created.`)
      onCreated(data.team)
      onOpenChange(false)
      setF({ name: '', shortName: '', city: '', homeGround: '', captain: '', coach: '', primaryColor: '#1d4ed8' })
    } catch (err) {
      toast.error(errorMessage(err, 'Could not create team'))
    } finally {
      setBusy(false)
    }
  }

  const input = (k: keyof typeof f, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <Field label={label}>
      <Input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="h-10" {...props} />
    </Field>
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">New team</DialogTitle>
          <DialogDescription>Squad, news, videos and fixtures can be added once the team exists.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">{input('name', 'Team name', { autoFocus: true })}</div>
          {input('shortName', 'Short name', { placeholder: 'e.g. CSK', maxLength: 10 })}
          <Field label="Team colour">
            <div className="flex gap-2">
              <input
                type="color"
                value={f.primaryColor}
                onChange={(e) => setF({ ...f, primaryColor: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border bg-background p-1"
              />
              <Input value={f.primaryColor} onChange={(e) => setF({ ...f, primaryColor: e.target.value })} className="h-10 font-mono" />
            </div>
          </Field>
          {input('city', 'City')}
          {input('homeGround', 'Venue')}
          {input('captain', 'Captain')}
          {input('coach', 'Coach')}
        </div>
        <DialogFooter className="-mx-6 -mb-6 px-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!valid || busy}>
            {busy && <Loader2 className="animate-spin" />} Create team
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
