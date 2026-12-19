import { Link } from 'react-router'
import { cn } from '@/lib/utils'

export function Logo({ className, to = '/' }: { className?: string; to?: string }) {
  return (
    <Link to={to} className={cn('flex items-center gap-2.5', className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 text-[11px] font-extrabold tracking-tight text-white shadow-sm shadow-blue-600/30">
        IPL
      </span>
      <span className="text-[15px] font-bold tracking-tight">IPL Live</span>
    </Link>
  )
}
