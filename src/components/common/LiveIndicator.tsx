import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useConnectionStore } from '@/store/connection'
import { cn } from '@/lib/utils'

const LABEL = { connected: 'Live', connecting: 'Connecting', disconnected: 'Offline' }
const HINT = {
  connected: 'Connected. Updates arrive in real time.',
  connecting: 'Connecting to the live feed…',
  disconnected: 'Disconnected. Missed updates load when you reconnect.',
}

export function LiveIndicator({ className }: { className?: string }) {
  const status = useConnectionStore((s) => s.status)
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className={cn(
              'inline-flex cursor-default items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
              status === 'connected' && 'bg-emerald-50 text-emerald-700',
              status === 'connecting' && 'bg-amber-50 text-amber-700',
              status === 'disconnected' && 'bg-slate-100 text-slate-500',
              className,
            )}
          />
        }
      >
        <span className="relative flex size-2">
          {status === 'connected' && (
            <span className="animate-live-ping absolute inline-flex size-full rounded-full bg-emerald-500" />
          )}
          <span
            className={cn(
              'relative inline-flex size-2 rounded-full',
              status === 'connected' && 'bg-emerald-500',
              status === 'connecting' && 'bg-amber-500',
              status === 'disconnected' && 'bg-slate-400',
            )}
          />
        </span>
        {LABEL[status]}
      </TooltipTrigger>
      <TooltipContent>{HINT[status]}</TooltipContent>
    </Tooltip>
  )
}
