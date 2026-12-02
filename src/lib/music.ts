export const SPOTIFY_PLAYLIST_URL =
  'https://open.spotify.com/playlist/2a7Wq1lKxJjsEsTnyt0Y9o'

export const YOUTUBE_MUSIC_PLAYLIST_URL =
  'https://music.youtube.com/playlist?list=PLUP28qq2XFUI&si=S6v8ZdmshT8rBiPO&drli=1'

export type SpotifyEmbedInfo = {
  id: string
  uri: string
  url: string
  isCollection: boolean
}

export type YouTubeEmbedInfo = {
  videoId?: string
  listId?: string
  url: string
  thumbnailUrl?: string
  isCollection: boolean
}

export function getSpotifyEmbedInfo(src: string): SpotifyEmbedInfo | null {
  const match =
    /^https?:\/\/open\.spotify\.com\/(track|album|playlist)\/([A-Za-z0-9]+)/i.exec(
      src,
    )
  if (!match) return null
  const kind = match[1].toLowerCase()
  const id = match[2]
  return {
    id,
    uri: `spotify:${kind}:${id}`,
    url: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`,
    isCollection: kind === 'playlist' || kind === 'album',
  }
}

export function getYouTubeEmbedInfo(src: string): YouTubeEmbedInfo | null {
  try {
    const parsed = new URL(src)
    const host = parsed.hostname.toLowerCase()
    const isYouTube =
      host === 'youtu.be' ||
      host === 'youtube.com' ||
      host.endsWith('.youtube.com')
    if (!isYouTube) return null

    const listId = parsed.searchParams.get('list') ?? undefined
    let videoId = parsed.searchParams.get('v') ?? undefined

    if (!videoId && host === 'youtu.be') {
      const seg = parsed.pathname.replace(/^\/+/, '').split('/')[0]
      if (seg) videoId = seg
    }
    if (!videoId && parsed.pathname.startsWith('/embed/')) {
      const seg = parsed.pathname.replace('/embed/', '').split('/')[0]
      if (seg && seg !== 'videoseries') videoId = seg
    }

    if (videoId) {
      return {
        videoId,
        listId,
        url: `https://www.youtube.com/embed/${videoId}?enablejsapi=1&rel=0`,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
        isCollection: false,
      }
    }
    if (listId) {
      return {
        listId,
        url: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}&enablejsapi=1&rel=0`,
        isCollection: true,
      }
    }
    return null
  } catch {
    return null
  }
}

export function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const total = Math.floor(sec)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

export function parseDurationSeconds(duration?: string): number {
  if (!duration) return 180
  const parts = duration.split(':').map(Number)
  if (parts.some((part) => Number.isNaN(part))) return 180
  if (parts.length === 2) return Math.max(1, parts[0] * 60 + parts[1])
  if (parts.length === 3) {
    return Math.max(1, parts[0] * 3600 + parts[1] * 60 + parts[2])
  }
  return 180
}
