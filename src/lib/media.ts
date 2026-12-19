/** Turn a YouTube/Vimeo page link into an embeddable URL; null for direct files. */
export const embedUrl = (url: string): string | null => {
  try {
    const u = new URL(url, window.location.origin)
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v') ?? u.pathname.split('/').pop()
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null
    }
    if (u.hostname === 'youtu.be') return `https://www.youtube.com/embed${u.pathname}?autoplay=1`
    if (u.hostname.includes('vimeo.com')) return `https://player.vimeo.com/video${u.pathname}?autoplay=1`
  } catch {
    return null
  }
  return null
}

export const isImage = (url: string | null | undefined) => !!url && /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(url)
