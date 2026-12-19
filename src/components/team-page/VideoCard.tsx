import { Play } from 'lucide-react'
import { formatDuration, shortAgo } from '@/lib/format'
import type { TeamTheme } from '@/lib/team'
import type { Video } from '@/lib/types'

export function VideoCard({ video, theme, onPlay }: { video: Video; theme: TeamTheme; onPlay: () => void }) {
  return (
    <button
      type="button"
      onClick={onPlay}
      className="group overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div
        className="relative flex aspect-video items-center justify-center overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${theme.dark}, ${theme.color})` }}
      >
        {video.thumbnailUrl && (
          <img src={video.thumbnailUrl} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        )}
        <span className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/25" />
        <span className="relative flex size-12 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition-transform group-hover:scale-110">
          <Play className="ml-0.5 size-5 fill-current" />
        </span>
        {video.durationSec != null && (
          <span className="absolute right-2 bottom-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
            {formatDuration(video.durationSec)}
          </span>
        )}
      </div>
      <div className="p-3.5">
        {video.category && (
          <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">{video.category}</p>
        )}
        <p className="mt-1 line-clamp-2 font-semibold leading-snug">{video.title}</p>
        <p className="mt-1.5 text-xs text-muted-foreground">{shortAgo(video.publishedAt)}</p>
      </div>
    </button>
  )
}
