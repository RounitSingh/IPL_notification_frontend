import { useEffect, useState } from 'react'
import { Activity, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useChangeLogStore } from '@/store/changeLog'
import { shortAgo } from '@/lib/format'
import { cn } from '@/lib/utils'

const OP_STYLE: Record<string, string> = {
  insert: 'bg-emerald-50 text-emerald-700',
  update: 'bg-blue-50 text-blue-700',
  delete: 'bg-red-50 text-red-700',
}

export function ChangeLog({ teamId }: { teamId?: string }) {
  const { entries, loading, fetch } = useChangeLogStore()
  const [allTeams, setAllTeams] = useState(false)
  const scope = allTeams ? undefined : teamId

  useEffect(() => {
    fetch(scope).catch(() => {})
  }, [scope, fetch])

  // Live entries arrive for every team; filter to the selected one unless "All teams" is on.
  const rows = scope ? entries.filter((e) => e.teamId === scope || e.entity === 'matches') : entries

  return (
    <section className="rounded-2xl border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div>
          <h2 className="flex items-center gap-2 font-semibold">
            <Activity className="size-4 text-primary" /> Change log (outbox)
          </h2>
          <p className="text-xs text-muted-foreground">
            Every write, from this screen, the CLI or psql, lands here and fans out to matching subscribers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Switch checked={allTeams} onCheckedChange={setAllTeams} size="sm" /> All teams
          </label>
          <Button variant="ghost" size="icon-sm" onClick={() => fetch(scope)} aria-label="Refresh change log">
            <RefreshCw className={cn(loading && 'animate-spin')} />
          </Button>
        </div>
      </div>
      <div className="max-h-[420px] overflow-y-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-muted/60 backdrop-blur">
            <TableRow>
              <TableHead className="w-20 pl-5">Event</TableHead>
              <TableHead className="w-20">Team</TableHead>
              <TableHead className="w-32">Table</TableHead>
              <TableHead>What changed</TableHead>
              <TableHead className="w-24 text-right">Notified</TableHead>
              <TableHead className="w-20 pr-5 text-right">When</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((e) => (
                <TableRow key={e.id} className="animate-in fade-in-0 slide-in-from-top-1">
                  <TableCell className="pl-5 font-mono text-xs text-muted-foreground">#{e.id}</TableCell>
                  <TableCell className="font-semibold">{e.teamShortName ?? '—'}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5">
                      <code className="text-xs">{e.entity}</code>
                      <span className={cn('rounded px-1.5 py-px text-[10px] font-semibold uppercase', OP_STYLE[e.operation])}>
                        {e.operation}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="max-w-[360px] truncate" title={e.summary}>
                    {e.summary}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
                        e.notified ? 'bg-primary/10 text-primary' : 'text-muted-foreground',
                      )}
                    >
                      {e.notified} {e.notified === 1 ? 'fan' : 'fans'}
                    </span>
                  </TableCell>
                  <TableCell className="pr-5 text-right text-xs text-muted-foreground">{shortAgo(e.changedAt)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                  {loading ? 'Loading…' : 'No changes yet. Save something above and it appears here instantly.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}
