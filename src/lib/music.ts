export const SPOTIFY_PLAYLIST_URL =
  'https://open.spotify.com/playlist/2a7Wq1lKxJjsEsTnyt0Y9o'

export type SpotifyEmbedInfo = {
  id: string
  uri: string
  url: string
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
