import { useState } from 'react'
import { BellOff, BellRing, Check, ChevronDown, ListChecks, Loader2, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { TeamLogo } from '@/components/common/TeamLogo'
import { errorMessage } from '@/lib/api'
import { PRIMARY_TOPICS, topicLabel } from '@/lib/team'
import { useSubscriptionStore } from '@/store/subscriptions'
import { useTeamStore } from '@/store/teams'
import { cn } from '@/lib/utils'
import type { Team } from '@/lib/types'

type Props = { team: Team; open: boolean; onOpenChange: (open: boolean) => void }

function TopicCheckbox({ topic, checked, onToggle }: { topic: string; checked: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={cn(
        'flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-all',
        checked ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'hover:border-foreground/20 hover:bg-muted/50',
      )}
    >
      <span
        className={cn(
          'flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors',
          checked ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-background',
        )}
      >
        {checked && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium">{topicLabel(topic)}</span>
        <code className="block truncate text-[11px] text-muted-foreground">{topic}</code>
      </span>
    </button>
  )
}

function SubscribeForm({ team, onClose }: { team: Team; onClose: () => void }) {
  const existing = useSubscriptionStore((s) => s.byTeamId[team.id])
  const subscribe = useSubscriptionStore((s) => s.subscribe)
  const unsubscribe = useSubscriptionStore((s) => s.unsubscribe)
  const allTopics = useTeamStore((s) => s.subscribableFields)

  // Mounted fresh each time the dialog opens, so initial state comes from the current subscription.
  const initialFields = existing?.fields ?? []
  const [mode, setMode] = useState<'all' | 'pick'>(existing && initialFields.length ? 'pick' : 'all')
  const [picked, setPicked] = useState<string[]>(initialFields)
  const [showMore, setShowMore] = useState(initialFields.some((f) => !PRIMARY_TOPICS.includes(f)))
  const [busy, setBusy] = useState<'save' | 'remove' | null>(null)

  const extraTopics = (allTopics.length ? allTopics : PRIMARY_TOPICS).filter((t) => !PRIMARY_TOPICS.includes(t))
  const toggle = (t: string) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))
  const canSave = mode === 'all' || picked.length > 0

  const save = async () => {
    setBusy('save')
    try {
      const fields = mode === 'all' ? [] : picked
      await subscribe(team.id, fields)
      toast.success(
        fields.length
          ? `Subscribed to ${team.name} (${fields.join(', ')}).`
          : `Subscribed to everything about ${team.name}.`,
      )
      onClose()
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save subscription'))
    } finally {
      setBusy(null)
    }
  }

  const remove = async () => {
    setBusy('remove')
    try {
      await unsubscribe(team.id)
      toast.success(`Unsubscribed from ${team.name}.`)
      onClose()
    } catch (err) {
      toast.error(errorMessage(err, 'Could not unsubscribe'))
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
        <DialogHeader className="flex-row items-center gap-3">
          <TeamLogo team={team} size="md" />
          <div className="space-y-1">
            <DialogTitle className="text-lg font-semibold">
              {existing ? 'Edit subscription' : 'Subscribe to'} {team.name}
            </DialogTitle>
            <DialogDescription>Choose what you want to hear about. Updates arrive live and wait for you when you're offline.</DialogDescription>
          </div>
        </DialogHeader>

        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { key: 'all' as const, icon: Sparkles, title: 'Everything about this team', text: 'Every change, every story' },
            { key: 'pick' as const, icon: ListChecks, title: 'Only what I pick', text: 'Choose specific fields' },
          ].map((o) => (
            <button
              key={o.key}
              type="button"
              onClick={() => setMode(o.key)}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all',
                mode === o.key ? 'border-primary bg-primary/5 ring-1 ring-primary/40' : 'hover:bg-muted/50',
              )}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-lg',
                  mode === o.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                )}
              >
                <o.icon className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{o.title}</span>
                <span className="block text-xs text-muted-foreground">{o.text}</span>
              </span>
            </button>
          ))}
        </div>

        {mode === 'pick' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {PRIMARY_TOPICS.map((t) => (
                <TopicCheckbox key={t} topic={t} checked={picked.includes(t)} onToggle={() => toggle(t)} />
              ))}
            </div>
            {extraTopics.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setShowMore((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <ChevronDown className={cn('size-3.5 transition-transform', showMore && 'rotate-180')} />
                  {showMore ? 'Fewer fields' : `More fields (${extraTopics.length})`}
                </button>
                {showMore && (
                  <div className="grid grid-cols-2 gap-2">
                    {extraTopics.map((t) => (
                      <TopicCheckbox key={t} topic={t} checked={picked.includes(t)} onToggle={() => toggle(t)} />
                    ))}
                  </div>
                )}
              </>
            )}
            <p className="text-xs text-muted-foreground">
              {picked.length ? `${picked.length} selected.` : 'Pick at least one field.'} A parent like{' '}
              <code>stats</code> also covers <code>stats.points</code>.
            </p>
          </div>
        )}

        <DialogFooter className="-mx-6 -mb-6 px-6 sm:justify-between">
          {existing ? (
            <Button variant="ghost" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={remove} disabled={!!busy}>
              {busy === 'remove' ? <Loader2 className="animate-spin" /> : <BellOff />}
              Unsubscribe
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onClose()} disabled={!!busy}>
              Cancel
            </Button>
            <Button onClick={save} disabled={!canSave || !!busy} className="min-w-24">
              {busy === 'save' ? <Loader2 className="animate-spin" /> : <BellRing />}
              Save
            </Button>
          </div>
        </DialogFooter>
    </>
  )
}

export function SubscribeDialog({ team, open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 p-6 sm:max-w-xl">
        <SubscribeForm team={team} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
