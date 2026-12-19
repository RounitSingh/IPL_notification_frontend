import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { TeamTheme } from '@/lib/team'
import type { NewsItem } from '@/lib/types'

export function NewsStoryDialog({
  storyId,
  theme,
  onClose,
}: {
  storyId: string | null
  theme: TeamTheme
  onClose: () => void
}) {
  // Results are tagged with the id they belong to, so a stale story never shows for a new one.
  const [result, setResult] = useState<{ id: string; story?: NewsItem; error?: string } | null>(null)

  useEffect(() => {
    if (!storyId) return
    let cancelled = false
    api
      .get<{ news: NewsItem }>(`/news/${storyId}`)
      .then(({ data }) => !cancelled && setResult({ id: storyId, story: data.news }))
      .catch(() => !cancelled && setResult({ id: storyId, error: 'This story is no longer available.' }))
    return () => {
      cancelled = true
    }
  }, [storyId])

  const current = result?.id === storyId ? result : null
  const story = current?.story ?? null
  const error = current?.error ?? null

  return (
    <Dialog open={!!storyId} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90svh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
        <div
          className="team-stripes relative flex aspect-[16/6] items-end p-6"
          style={{ backgroundColor: theme.color, color: theme.text }}
        >
          {story?.coverUrl && <img src={story.coverUrl} alt="" className="absolute inset-0 size-full object-cover" />}
          {!story?.coverUrl && (
            <span className="relative text-2xl font-extrabold uppercase">{story?.category ?? 'News'}</span>
          )}
        </div>
        <div className="p-6">
          {!story && !error && (
            <div className="flex justify-center py-10">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          )}
          {error && <p className="py-6 text-center text-sm text-muted-foreground">{error}</p>}
          {story && (
            <>
              <DialogHeader>
                {story.category && (
                  <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">{story.category}</p>
                )}
                <DialogTitle className="text-2xl leading-tight font-bold">{story.title}</DialogTitle>
                <DialogDescription>{formatDate(story.publishedAt ?? story.createdAt)}</DialogDescription>
              </DialogHeader>
              {story.summary && <p className="mt-4 text-base font-medium text-foreground/80">{story.summary}</p>}
              {story.body && (
                <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-foreground/90">
                  {story.body.split(/\n{2,}/).map((para, i) => (
                    <p key={i} className="whitespace-pre-wrap">
                      {para}
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
