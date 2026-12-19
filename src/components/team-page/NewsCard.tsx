import { formatDate } from '@/lib/format'
import type { TeamTheme } from '@/lib/team'
import type { NewsItem } from '@/lib/types'

export function NewsCard({
  item,
  theme,
  onOpen,
  showSummary = true,
}: {
  item: NewsItem
  theme: TeamTheme
  onOpen: () => void
  showSummary?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div
        className="team-stripes relative flex aspect-[16/8] items-end overflow-hidden p-4"
        style={{ backgroundColor: theme.color, color: theme.text }}
      >
        {item.coverUrl ? (
          <img src={item.coverUrl} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <span className="relative text-xl font-extrabold tracking-tight uppercase">{item.category ?? 'News'}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        {item.category && <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">{item.category}</p>}
        <p className="mt-1 line-clamp-2 font-semibold leading-snug group-hover:text-primary">{item.title}</p>
        {showSummary && item.summary && <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{item.summary}</p>}
        <p className="mt-auto pt-2 text-xs text-muted-foreground">{formatDate(item.publishedAt)}</p>
      </div>
    </button>
  )
}
