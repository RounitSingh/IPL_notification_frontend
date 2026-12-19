import { Plane } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { ROLE_LABEL, type TeamTheme } from '@/lib/team'
import type { Player } from '@/lib/types'

export function PlayerCard({ player, theme }: { player: Player; theme: TeamTheme }) {
  return (
    <div className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <div
        className="team-stripes relative flex aspect-[6/5] items-end justify-center overflow-hidden"
        style={{ backgroundColor: theme.color, color: theme.text }}
      >
        <span className="absolute top-2.5 left-3 text-xl font-extrabold tabular-nums">{player.jerseyNumber ?? '–'}</span>
        {player.isOverseas && (
          <Tooltip>
            <TooltipTrigger render={<span className="absolute top-3 right-3" />}>
              <Plane className="size-4" />
            </TooltipTrigger>
            <TooltipContent>Overseas player</TooltipContent>
          </Tooltip>
        )}
        {player.photoUrl ? (
          <img
            src={player.photoUrl}
            alt={player.name}
            className="h-[88%] object-contain object-bottom transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <svg viewBox="0 0 100 80" className="h-[78%] transition-transform duration-300 group-hover:scale-105" aria-hidden>
            <circle cx="50" cy="28" r="15" fill={theme.light} opacity="0.85" />
            <path d="M18 80c0-19 14-32 32-32s32 13 32 32z" fill={theme.light} opacity="0.85" />
          </svg>
        )}
      </div>
      <div className="px-3 py-2.5">
        <p className="truncate text-sm font-semibold">{player.name}</p>
        <p className="text-xs text-muted-foreground">{ROLE_LABEL[player.role]}</p>
      </div>
    </div>
  )
}
