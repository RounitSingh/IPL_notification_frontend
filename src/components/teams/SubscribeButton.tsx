import { useState } from 'react'
import { BellPlus, BellRing } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SubscribeDialog } from './SubscribeDialog'
import { useSubscriptionStore } from '@/store/subscriptions'
import { cn } from '@/lib/utils'
import type { Team } from '@/lib/types'

type Props = { team: Team; className?: string; variant?: 'card' | 'banner' }

export function SubscribeButton({ team, className, variant = 'card' }: Props) {
  const sub = useSubscriptionStore((s) => s.byTeamId[team.id])
  const [open, setOpen] = useState(false)
  const label = sub
    ? variant === 'banner'
      ? 'Edit subscription'
      : sub.fields.length
        ? `${sub.fields.length} field${sub.fields.length > 1 ? 's' : ''}`
        : 'Following'
    : 'Subscribe'

  return (
    <>
      <Button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setOpen(true)
        }}
        variant={sub ? 'outline' : 'default'}
        className={cn(
          'h-9 px-3.5',
          variant === 'banner' && 'h-10 border-0 bg-white px-4 font-semibold text-slate-900 shadow-sm hover:bg-white/90',
          variant === 'card' && sub && 'border-primary/40 bg-primary/5 text-primary hover:bg-primary/10',
          className,
        )}
      >
        {sub ? <BellRing /> : <BellPlus />}
        {label}
      </Button>
      <SubscribeDialog team={team} open={open} onOpenChange={setOpen} />
    </>
  )
}
