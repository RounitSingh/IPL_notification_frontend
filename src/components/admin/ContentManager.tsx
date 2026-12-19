import { useCallback, useEffect, useState } from 'react'
import { Eye, EyeOff, FileText, Link2, Loader2, Newspaper, Pencil, PlaySquare, Plus, Send, Trash2, Upload } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { Field } from './Field'
import { FileUpload } from './FileUpload'
import { saveAndReport } from './report'
import { api } from '@/lib/api'
import { formatDate, formatDuration, parseDuration } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ContentStatus, NewsItem, Team, Video } from '@/lib/types'

type Kind = 'news' | 'videos'
type Item = (NewsItem & { status: ContentStatus }) | Video

type Draft = {
  category: string
  title: string
  summary: string
  body: string
  coverUrl: string | null
  videoUrl: string
  videoSource: 'upload' | 'link'
  thumbnailUrl: string | null
  duration: string
}

const blank: Draft = {
  category: '',
  title: '',
  summary: '',
  body: '',
  coverUrl: null,
  videoUrl: '',
  videoSource: 'link',
  thumbnailUrl: null,
  duration: '',
}

const COPY = {
  news: { noun: 'story', Noun: 'Story', icon: Newspaper, categories: ['News', 'Press release', 'Auction', 'Injury update'] },
  videos: { noun: 'video', Noun: 'Video', icon: PlaySquare, categories: ['Highlights', 'Interview', 'Behind the scenes', 'Training'] },
}

type DialogProps = {
  kind: Kind
  team: Team
  item: Item | null
  open: boolean
  onOpenChange: (o: boolean) => void
  onSaved: () => void
}

function ContentDialog({ open, onOpenChange, ...rest }: DialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] gap-5 overflow-y-auto p-6 sm:max-w-2xl">
        <ContentForm {...rest} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

const toDraft = (kind: Kind, item: Item | null): Draft => {
  if (!item) return blank
  if (kind === 'news') {
    const n = item as NewsItem
    return { ...blank, category: n.category ?? '', title: n.title, summary: n.summary ?? '', body: n.body ?? '', coverUrl: n.coverUrl }
  }
  const v = item as Video
  return {
    ...blank,
    category: v.category ?? '',
    title: v.title,
    videoUrl: v.videoUrl,
    videoSource: v.videoUrl.startsWith('/uploads/') ? 'upload' : 'link',
    thumbnailUrl: v.thumbnailUrl,
    duration: v.durationSec != null ? formatDuration(v.durationSec) : '',
  }
}

function ContentForm({
  kind,
  team,
  item,
  onSaved,
  onClose,
}: Omit<DialogProps, 'open' | 'onOpenChange'> & { onClose: () => void }) {
  const copy = COPY[kind]
  const [d, setD] = useState<Draft>(() => toDraft(kind, item))
  const [busy, setBusy] = useState<ContentStatus | null>(null)

  const durationOk = d.duration === '' || parseDuration(d.duration) !== null
  const valid = d.title.trim().length >= 3 && (kind === 'news' || (d.videoUrl.trim() && durationOk))

  const submit = async (status: ContentStatus) => {
    setBusy(status)
    const body =
      kind === 'news'
        ? {
            category: d.category.trim() || null,
            title: d.title.trim(),
            summary: d.summary.trim() || null,
            body: d.body || null,
            coverUrl: d.coverUrl,
            status,
          }
        : {
            category: d.category.trim() || null,
            title: d.title.trim(),
            videoUrl: d.videoUrl.trim(),
            thumbnailUrl: d.thumbnailUrl,
            durationSec: parseDuration(d.duration),
            status,
          }
    const label = status === 'published' ? `${copy.Noun} published` : 'Draft saved'
    const ok = await saveAndReport(
      team.id,
      () => (item ? api.patch(`/admin/${kind}/${item.id}`, body) : api.post(`/admin/teams/${team.id}/${kind}`, body)),
      label,
    )
    setBusy(null)
    if (ok) {
      onSaved()
      onClose()
    }
  }

  return (
    <>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            {item ? `Edit ${copy.noun}` : `New ${copy.noun}`} · {team.shortName}
          </DialogTitle>
          <DialogDescription>
            Drafts stay quiet. Fans following {team.shortName} {kind} are notified when you publish.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Title" className="sm:col-span-2">
            <Input value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} className="h-10" autoFocus />
          </Field>
          <Field label="Category">
            <Input
              value={d.category}
              onChange={(e) => setD({ ...d, category: e.target.value })}
              list={`${kind}-categories`}
              className="h-10"
              placeholder={copy.categories[0]}
            />
            <datalist id={`${kind}-categories`}>
              {copy.categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
        </div>

        {kind === 'news' ? (
          <>
            <Field label="Summary" hint="Shown on the story card.">
              <Textarea value={d.summary} onChange={(e) => setD({ ...d, summary: e.target.value })} rows={2} />
            </Field>
            <Field label="Story" hint="Leave a blank line between paragraphs.">
              <Textarea value={d.body} onChange={(e) => setD({ ...d, body: e.target.value })} rows={8} />
            </Field>
            <Field label="Cover image">
              <FileUpload value={d.coverUrl} onChange={(url) => setD({ ...d, coverUrl: url })} />
            </Field>
          </>
        ) : (
          <>
            <Field label="Video">
              <div className="mb-2 inline-flex rounded-lg bg-muted p-1 text-xs font-medium">
                {(
                  [
                    { key: 'link', label: 'Paste a link', icon: Link2 },
                    { key: 'upload', label: 'Upload MP4', icon: Upload },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    onClick={() => setD({ ...d, videoSource: o.key })}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5',
                      d.videoSource === o.key ? 'bg-background shadow-sm' : 'text-muted-foreground',
                    )}
                  >
                    <o.icon className="size-3.5" /> {o.label}
                  </button>
                ))}
              </div>
              {d.videoSource === 'link' ? (
                <Input
                  value={d.videoUrl}
                  onChange={(e) => setD({ ...d, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=… or a direct .mp4 link"
                  className="h-10"
                />
              ) : (
                <FileUpload kind="video" value={d.videoUrl || null} onChange={(url) => setD({ ...d, videoUrl: url ?? '' })} />
              )}
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Thumbnail" className="sm:col-span-2">
                <FileUpload value={d.thumbnailUrl} onChange={(url) => setD({ ...d, thumbnailUrl: url })} />
              </Field>
              <Field label="Duration" hint="mm:ss">
                <Input
                  value={d.duration}
                  onChange={(e) => setD({ ...d, duration: e.target.value })}
                  placeholder="4:12"
                  className="h-10"
                  aria-invalid={!durationOk}
                />
              </Field>
            </div>
          </>
        )}

        <DialogFooter className="-mx-6 -mb-6 px-6">
          <Button variant="outline" onClick={onClose} disabled={!!busy}>
            Cancel
          </Button>
          <Button variant="secondary" onClick={() => submit('draft')} disabled={!valid || !!busy}>
            {busy === 'draft' ? <Loader2 className="animate-spin" /> : <FileText />}
            {item?.status === 'published' ? 'Unpublish & save' : 'Save draft'}
          </Button>
          <Button onClick={() => submit('published')} disabled={!valid || !!busy}>
            {busy === 'published' ? <Loader2 className="animate-spin" /> : <Send />}
            {item?.status === 'published' ? 'Update' : 'Publish'}
          </Button>
        </DialogFooter>
    </>
  )
}

export function ContentManager({ team, kind }: { team: Team; kind: Kind }) {
  const copy = COPY[kind]
  const [items, setItems] = useState<Item[] | null>(null)
  const [editing, setEditing] = useState<Item | null>(null)
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState<Item | null>(null)

  const load = useCallback(async () => {
    const { data } = await api.get<Record<Kind, Item[]>>(`/admin/teams/${team.id}/${kind}`)
    setItems(data[kind])
  }, [team.id, kind])

  useEffect(() => {
    let cancelled = false
    api
      .get<Record<Kind, Item[]>>(`/admin/teams/${team.id}/${kind}`)
      .then(({ data }) => !cancelled && setItems(data[kind]))
      .catch(() => !cancelled && setItems([]))
    return () => {
      cancelled = true
    }
  }, [team.id, kind])

  const toggle = async (item: Item) => {
    const status: ContentStatus = item.status === 'published' ? 'draft' : 'published'
    await saveAndReport(
      team.id,
      () => api.patch(`/admin/${kind}/${item.id}`, { status }),
      status === 'published' ? `${copy.Noun} published` : `${copy.Noun} unpublished`,
    )
    load()
  }

  const remove = async () => {
    if (!deleting) return
    await saveAndReport(team.id, () => api.delete(`/admin/${kind}/${deleting.id}`), `${copy.Noun} deleted`)
    load()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {items ? `${items.filter((i) => i.status === 'published').length} published · ${items.filter((i) => i.status === 'draft').length} drafts` : ' '}
        </p>
        <Button
          onClick={() => {
            setEditing(null)
            setOpen(true)
          }}
        >
          <Plus /> New {copy.noun}
        </Button>
      </div>

      {!items ? (
        <Skeleton className="h-48 rounded-xl" />
      ) : items.length ? (
        <ul className="divide-y overflow-hidden rounded-xl border">
          {items.map((item) => {
            const thumb = kind === 'news' ? (item as NewsItem).coverUrl : (item as Video).thumbnailUrl
            return (
              <li key={item.id} className="flex items-center gap-4 bg-card px-4 py-3 transition-colors hover:bg-muted/40">
                <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                  {thumb ? <img src={thumb} alt="" className="size-full object-cover" /> : <copy.icon className="size-5 text-muted-foreground" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium">{item.title}</p>
                    <Badge
                      className={
                        item.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 ring-inset'
                          : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200 ring-inset'
                      }
                    >
                      {item.status === 'published' ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {[
                      item.category,
                      item.status === 'published' ? `Published ${formatDate(item.publishedAt)}` : `Created ${formatDate(item.createdAt)}`,
                      kind === 'videos' && (item as Video).durationSec != null ? formatDuration((item as Video).durationSec) : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="outline" size="sm" onClick={() => toggle(item)}>
                    {item.status === 'published' ? <EyeOff /> : <Eye />}
                    <span className="hidden sm:inline">{item.status === 'published' ? 'Unpublish' : 'Publish'}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Edit"
                    onClick={() => {
                      setEditing(item)
                      setOpen(true)
                    }}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete"
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => setDeleting(item)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <EmptyState icon={copy.icon} title={`No ${kind === 'news' ? 'stories' : 'videos'} yet`} text={`Create a ${copy.noun}, save it as a draft, then publish when it's ready.`} />
      )}

      <ContentDialog kind={kind} team={team} item={editing} open={open} onOpenChange={setOpen} onSaved={load} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete "${deleting?.title}"?`}
        description={`The ${copy.noun} disappears from the team page right away.`}
        confirmLabel="Delete"
        destructive
        onConfirm={remove}
      />
    </div>
  )
}
