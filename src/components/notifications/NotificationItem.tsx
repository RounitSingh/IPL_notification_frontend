import { ArrowRight, Check, Newspaper, PlaySquare, CalendarDays, Users, PencilLine, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { display, shortAgo } from '@/lib/format'
import { topicLabel } from '@/lib/team'
import { useTeamStore } from '@/store/teams'
import { TeamLogo } from '@/components/common/TeamLogo'
import { cn } from '@/lib/utils'
import type { Notification } from '@/lib/types'

const CONTENT_ICON: Record<string, typeof Users> = {
  squad: Users,
  news: Newspaper,
  videos: PlaySquare,
  matches: CalendarDays,
}

type Props = {
  notification: Notification
  compact?: boolean
  onRead?: (id: string) => void
}

export function NotificationItem({ notification: n, compact, onRead }: Props) {
  const team = useTeamStore((s) => (n.teamId ? s.byId[n.teamId] : undefined))
  const fields = [...new Set(n.changes.map((c) => c.field))]
  const isContent = fields.length > 0 && fields.every((f) => f in CONTENT_ICON)
  const Icon = isContent ? CONTENT_ICON[fields[0]!]! : n.operation === 'delete' ? Trash2 : PencilLine
  const fieldChanges = n.changes.filter((c) => !(c.field in CONTENT_ICON))
  // For content notifications the message already says it all; strip the "CSK news: " prefix.
  const headline = isContent ? n.message.replace(/^\S+ \w+: /, '') : null

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onRead?.(n.id)}
      onKeyDown={(e) => e.key === 'Enter' && onRead?.(n.id)}
      className={cn(
        'group relative flex cursor-pointer gap-3 rounded-xl border bg-card text-left transition-colors hover:border-primary/30 hover:bg-primary/[0.02]',
        compact ? 'border-transparent p-2.5 hover:border-transparent hover:bg-muted/70' : 'p-4',
        !n.read && !compact && 'border-primary/20 bg-primary/[0.03]',
      )}
    >
      <div className="relative self-start">
        {team ? (
          <TeamLogo team={team} size={compact ? 'sm' : 'md'} />
        ) : (
          <span className={cn('flex items-center justify-center rounded-xl bg-muted', compact ? 'size-8' : 'size-11')}>
            <Icon className="size-4 text-muted-foreground" />
          </span>
        )}
        <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-background shadow-sm ring-1 ring-border">
          <Icon className="size-3 text-primary" />
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className={cn('truncate font-semibold', compact ? 'text-[13px]' : 'text-sm')}>
            {team?.shortName ?? n.teamName ?? 'Update'}
            <span className="font-normal text-muted-foreground"> · {fields.map(topicLabel).join(', ') || n.operation}</span>
          </p>
          <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
            {shortAgo(n.createdAt)}
            {!n.read && <span className="size-2 rounded-full bg-primary" aria-label="Unread" />}
          </span>
        </div>

        {headline ? (
          <p className={cn('mt-0.5 text-muted-foreground', compact ? 'line-clamp-2 text-xs' : 'text-sm')}>{headline}</p>
        ) : compact ? (
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
            {fieldChanges.map((c) => `${display(c.oldValue)} → ${display(c.newValue)}`).join(' · ')}
          </p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {fieldChanges.map((c) => (
              <div key={c.field} className="flex items-center gap-2 rounded-lg bg-muted/70 px-2.5 py-1.5 text-xs">
                <span className="font-medium text-foreground">{topicLabel(c.field)}</span>
                <span className="text-muted-foreground line-through decoration-slate-400/70">{display(c.oldValue)}</span>
                <ArrowRight className="size-3 text-muted-foreground" />
                <span className="font-semibold text-emerald-700">{display(c.newValue)}</span>
              </div>
            ))}
          </div>
        )}

        {!compact && (
          <div className="mt-3 flex items-center gap-3 text-xs">
            {n.teamId && (
              <Link
                to={`/teams/${n.teamId}`}
                onClick={(e) => e.stopPropagation()}
                className="font-medium text-primary hover:underline"
              >
                Open team page
              </Link>
            )}
            {!n.read && (
              <span className="inline-flex items-center gap-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                <Check className="size-3" /> Click to mark as read
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
