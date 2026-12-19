import { useState } from 'react'
import { LinkButton } from '@/components/common/LinkButton'
import { Bell, BellOff, CheckCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { NotificationItem } from '@/components/notifications/NotificationItem'
import { useNotificationStore } from '@/store/notifications'

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const items = useNotificationStore((s) => s.items)
  const unread = useNotificationStore((s) => s.unreadCount)
  const markRead = useNotificationStore((s) => s.markRead)
  const markAllRead = useNotificationStore((s) => s.markAllRead)
  const latest = items.slice(0, 8)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon-lg" className="relative rounded-full" aria-label="Notifications" />}
      >
        <Bell className="size-[18px]" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-background">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[380px] gap-0 p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-xs text-muted-foreground">{unread ? `${unread} unread` : 'You are all caught up'}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => markAllRead()} disabled={!unread}>
            <CheckCheck /> Mark all read
          </Button>
        </div>
        {latest.length ? (
          <ScrollArea className="max-h-[380px]">
            <div className="space-y-0.5 p-1.5">
              {latest.map((n) => (
                <NotificationItem key={n.id} notification={n} compact onRead={markRead} />
              ))}
            </div>
          </ScrollArea>
        ) : (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <BellOff className="size-6 text-muted-foreground" />
            <p className="text-sm font-medium">No notifications yet</p>
            <p className="text-xs text-muted-foreground">Subscribe to a team and changes will show up here live.</p>
          </div>
        )}
        <div className="border-t p-1.5">
          <LinkButton
            to="/notifications"
            onClick={() => setOpen(false)}
            variant="ghost"
            className="w-full justify-center text-primary"
          >
            View all notifications
          </LinkButton>
        </div>
      </PopoverContent>
    </Popover>
  )
}
