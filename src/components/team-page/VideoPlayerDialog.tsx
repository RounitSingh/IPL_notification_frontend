import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { embedUrl } from '@/lib/media'
import { shortAgo } from '@/lib/format'
import type { Video } from '@/lib/types'

export function VideoPlayerDialog({ video, onClose }: { video: Video | null; onClose: () => void }) {
  const embed = video ? embedUrl(video.videoUrl) : null
  return (
    <Dialog open={!!video} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
        {video && (
          <>
            <div className="aspect-video bg-black">
              {embed ? (
                <iframe
                  src={embed}
                  title={video.title}
                  className="size-full"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video src={video.videoUrl} poster={video.thumbnailUrl ?? undefined} controls autoPlay className="size-full" />
              )}
            </div>
            <DialogHeader className="p-5">
              {video.category && (
                <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">{video.category}</p>
              )}
              <DialogTitle className="text-lg font-semibold">{video.title}</DialogTitle>
              <DialogDescription>{shortAgo(video.publishedAt)}</DialogDescription>
            </DialogHeader>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
