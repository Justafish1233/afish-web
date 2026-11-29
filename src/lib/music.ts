export const SPOTIFY_PLAYLIST_URL =
  'https://open.spotify.com/playlist/2a7Wq1lKxJjsEsTnyt0Y9o'

export type SpotifyEmbedInfo = {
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
  return {
    url: `https://open.spotify.com/embed/${kind}/${match[2]}?utm_source=generator&theme=0`,
    isCollection: kind === 'playlist' || kind === 'album',
  }
}
