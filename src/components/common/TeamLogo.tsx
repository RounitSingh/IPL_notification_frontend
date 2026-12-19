import { cn } from '@/lib/utils'
import { teamTheme } from '@/lib/team'
import { useTeamStore } from '@/store/teams'
import type { Team } from '@/lib/types'

type Props = {
  team: Pick<Team, 'shortName' | 'logoUrl'> & { id?: string; primaryColor?: string | null }
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  ring?: boolean
}

const SIZES = {
  xs: 'size-6 text-[9px] rounded-md',
  sm: 'size-8 text-[10px] rounded-lg',
  md: 'size-11 text-xs rounded-xl',
  lg: 'size-16 text-base rounded-full',
  xl: 'size-24 text-xl rounded-full',
}

/** Uploaded logo, or a monogram in the team colour. */
export function TeamLogo({ team, size = 'md', className, ring }: Props) {
  // A bare team reference (e.g. from a match) borrows its colour and logo from the team store.
  const stored = useTeamStore((s) => (team.id ? s.byId[team.id] : undefined))
  const theme = teamTheme({ primaryColor: team.primaryColor ?? stored?.primaryColor ?? null })
  const logoUrl = team.logoUrl ?? stored?.logoUrl
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={team.shortName}
        className={cn(SIZES[size], 'shrink-0 bg-white object-contain p-1', ring && 'ring-2 ring-white/60', className)}
      />
    )
  }
  return (
    <span
      className={cn(
        SIZES[size],
        'flex shrink-0 items-center justify-center font-extrabold tracking-tight',
        ring && 'ring-2 ring-white/50',
        className,
      )}
      style={{ background: theme.color, color: theme.text }}
    >
      {team.shortName}
    </span>
  )
}
