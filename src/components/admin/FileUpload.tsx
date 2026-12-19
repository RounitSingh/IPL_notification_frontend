import { useRef, useState } from 'react'
import { FileVideo, ImagePlus, Loader2, Upload, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { errorMessage, uploadFile } from '@/lib/api'
import { cn } from '@/lib/utils'

type Props = {
  value: string | null | undefined
  onChange: (url: string | null) => void
  kind?: 'image' | 'video'
  className?: string
}

export function FileUpload({ value, onChange, kind = 'image', className }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<number | null>(null)

  const pick = async (file: File | undefined) => {
    if (!file) return
    setProgress(0)
    try {
      const url = await uploadFile(file, setProgress)
      onChange(url)
    } catch (err) {
      toast.error(errorMessage(err, 'Upload failed'))
    } finally {
      setProgress(null)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted/50">
        {value && kind === 'image' ? (
          <img src={value} alt="" className="size-full object-cover" />
        ) : value ? (
          <FileVideo className="size-6 text-primary" />
        ) : kind === 'image' ? (
          <ImagePlus className="size-5 text-muted-foreground" />
        ) : (
          <FileVideo className="size-5 text-muted-foreground" />
        )}
        {progress !== null && (
          <span className="absolute inset-0 flex items-center justify-center bg-background/80 text-xs font-semibold">
            {progress}%
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()} disabled={progress !== null}>
            {progress !== null ? <Loader2 className="animate-spin" /> : <Upload />}
            {value ? 'Replace' : 'Upload'}
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
              <X /> Remove
            </Button>
          )}
        </div>
        <p className="truncate text-xs text-muted-foreground">
          {value ? value.split('/').pop() : kind === 'image' ? 'JPG, PNG, WebP or SVG up to 10 MB' : 'MP4 up to 100 MB'}
        </p>
      </div>
      <input
        ref={input}
        type="file"
        hidden
        accept={kind === 'image' ? 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml' : 'video/mp4'}
        onChange={(e) => pick(e.target.files?.[0])}
      />
    </div>
  )
}
