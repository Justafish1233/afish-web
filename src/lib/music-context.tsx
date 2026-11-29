import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react'
import { assetUrl } from './content'
import type { MusicTrack } from './content-schema'
import { getSpotifyEmbedInfo, parseDurationSeconds } from './music'

interface SpotifyPlaybackUpdateEvent {
  data: {
    position: number
    duration: number
    isBuffering: boolean
    isPaused: boolean
    playingURI?: string
  }
}

interface SpotifyEmbedController {
  loadUri: (uri: string, preferVideo?: boolean, startAt?: number) => void
  play: () => void
  pause: () => void
  togglePlay: () => void
  seek: (seconds: number) => void
  destroy?: () => void
  addListener: (
    event: 'ready' | 'playback_update',
    callback: (event: SpotifyPlaybackUpdateEvent) => void,
  ) => void
  removeListener?: (
    event: 'ready' | 'playback_update',
    callback: (event: SpotifyPlaybackUpdateEvent) => void,
  ) => void
}

interface SpotifyIframeApi {
  createController: (
    element: HTMLElement,
    options: {
      uri: string
      width?: string | number
      height?: string | number
      theme?: string
    },
    callback: (controller: SpotifyEmbedController) => void,
  ) => void
}

declare global {
  interface Window {
    SpotifyIframeApi?: SpotifyIframeApi
    onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void
  }
}

type SlotBox = {
  left: number
  top: number
  width: number
  height: number
}

type MusicPlayerContextValue = {
  tracks: MusicTrack[]
  activeIndex: number
  activeTrack: MusicTrack | undefined
  playing: boolean
  positionSec: number
  durationSec: number
  audioStatus: string
  spotifyReady: boolean
  selectTrack: (index: number) => void
  stepTrack: (delta: number) => void
  togglePlay: () => void
  seek: (seconds: number) => void
  registerSpotifySlot: (element: HTMLDivElement | null) => void
  stageProps: {
    hasSpotify: boolean
    isActiveVisible: boolean
    style: CSSProperties
    hostContainerRef: RefObject<HTMLDivElement | null>
  }
}

const MusicPlayerContext = createContext<MusicPlayerContextValue | null>(null)

const SPOTIFY_IFRAME_API_URL = 'https://open.spotify.com/embed/iframe-api/v1'

let spotifyApiPromise: Promise<SpotifyIframeApi> | null = null

function loadSpotifyIframeApi(): Promise<SpotifyIframeApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('SSR unavailable'))
  }
  if (window.SpotifyIframeApi) {
    return Promise.resolve(window.SpotifyIframeApi)
  }
  if (spotifyApiPromise) {
    return spotifyApiPromise
  }

  spotifyApiPromise = new Promise<SpotifyIframeApi>((resolve, reject) => {
    const previousReady = window.onSpotifyIframeApiReady
    window.onSpotifyIframeApiReady = (api) => {
      window.SpotifyIframeApi = api
      previousReady?.(api)
      resolve(api)
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SPOTIFY_IFRAME_API_URL}"]`,
    )
    if (!existing) {
      const script = document.createElement('script')
      script.src = SPOTIFY_IFRAME_API_URL
      script.async = true
      script.onerror = () => {
        spotifyApiPromise = null
        reject(new Error('Failed to load Spotify IFrame API'))
      }
      document.body.appendChild(script)
    }
  })

  return spotifyApiPromise
}

export function MusicPlayerProvider({
  tracks,
  contentColRef,
  children,
}: {
  tracks: MusicTrack[]
  contentColRef: RefObject<HTMLDivElement | null>
  children: ReactNode
}) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const hostContainerRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<SpotifyEmbedController | null>(null)
  const tracksRef = useRef(tracks)
  tracksRef.current = tracks

  const [activeIndex, setActiveIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [positionSec, setPositionSec] = useState(0)
  const [spotifyDurationSec, setSpotifyDurationSec] = useState<number | null>(
    null,
  )
  const [audioDurationSec, setAudioDurationSec] = useState<number | null>(null)
  const [audioStatus, setAudioStatus] = useState('選一首歌播放')
  const [spotifyReady, setSpotifyReady] = useState(false)
  const [slotEl, setSlotEl] = useState<HTMLDivElement | null>(null)
  const [slotBox, setSlotBox] = useState<SlotBox | null>(null)

  const playingRef = useRef(playing)
  playingRef.current = playing

  const activeTrack = tracks[activeIndex] ?? tracks[0]
  const activeSpotify = activeTrack ? getSpotifyEmbedInfo(activeTrack.src) : null
  const firstSpotify = useMemo(() => {
    for (const track of tracks) {
      const info = getSpotifyEmbedInfo(track.src)
      if (info) return info
    }
    return null
  }, [tracks])

  const fallbackDuration = parseDurationSeconds(activeTrack?.duration)
  const durationSec = activeSpotify
    ? spotifyDurationSec && spotifyDurationSec > 0
      ? spotifyDurationSec
      : fallbackDuration
    : audioDurationSec && audioDurationSec > 0
      ? audioDurationSec
      : fallbackDuration

  useEffect(() => {
    const container = hostContainerRef.current
    if (!container || !firstSpotify) return

    let disposed = false
    let localController: SpotifyEmbedController | null = null

    container.replaceChildren()
    const mountTarget = document.createElement('div')
    container.appendChild(mountTarget)

    const handlePlaybackUpdate = (event: SpotifyPlaybackUpdateEvent) => {
      if (disposed) return
      const { position, duration, isPaused, playingURI } = event.data
      setPlaying(!isPaused)
      if (Number.isFinite(position)) {
        setPositionSec(Math.max(0, position / 1000))
      }
      if (Number.isFinite(duration) && duration > 0) {
        setSpotifyDurationSec(duration / 1000)
      }
      if (playingURI) {
        const idx = tracksRef.current.findIndex((item) => {
          const info = getSpotifyEmbedInfo(item.src)
          return info?.uri === playingURI
        })
        if (idx !== -1) {
          setActiveIndex((current) => (current === idx ? current : idx))
        }
      }
    }

    const handleReady = () => {
      if (!disposed) setSpotifyReady(true)
    }

    void loadSpotifyIframeApi()
      .then((api) => {
        if (disposed) return
        api.createController(
          mountTarget,
          {
            uri: firstSpotify.uri,
            width: '100%',
            height: firstSpotify.isCollection ? 352 : 152,
            theme: '0',
          },
          (controller) => {
            if (disposed) {
              controller.destroy?.()
              return
            }
            localController = controller
            controllerRef.current = controller
            controller.addListener('ready', handleReady)
            controller.addListener('playback_update', handlePlaybackUpdate)
            setSpotifyReady(true)
          },
        )
      })
      .catch(() => {
        if (!disposed) setSpotifyReady(false)
      })

    return () => {
      disposed = true
      if (localController) {
        localController.removeListener?.('ready', handleReady)
        localController.removeListener?.('playback_update', handlePlaybackUpdate)
        localController.destroy?.()
      }
      controllerRef.current = null
      container.replaceChildren()
    }
  }, [firstSpotify])

  const measureSlot = useCallback(() => {
    const col = contentColRef.current
    if (!col || !slotEl) {
      setSlotBox(null)
      return
    }
    const colRect = col.getBoundingClientRect()
    const sRect = slotEl.getBoundingClientRect()
    if (sRect.width === 0 || sRect.height === 0) {
      return
    }
    setSlotBox({
      left: sRect.left - colRect.left,
      top: sRect.top - colRect.top,
      width: sRect.width,
      height: sRect.height,
    })
  }, [contentColRef, slotEl])

  useLayoutEffect(() => {
    measureSlot()
    if (!slotEl || !contentColRef.current) return

    const rafId = window.requestAnimationFrame(measureSlot)
    void document.fonts?.ready.then(measureSlot)

    const observer = new ResizeObserver(() => {
      measureSlot()
    })
    observer.observe(slotEl)
    observer.observe(contentColRef.current)
    window.addEventListener('resize', measureSlot)

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('resize', measureSlot)
    }
  }, [measureSlot, slotEl, contentColRef])

  const selectTrack = useCallback(
    (nextIndex: number) => {
      const target = tracks[nextIndex]
      if (!target) return

      const wasPlaying = playingRef.current
      setActiveIndex(nextIndex)
      setPositionSec(0)
      setSpotifyDurationSec(null)
      setAudioDurationSec(null)

      const spotifyInfo = getSpotifyEmbedInfo(target.src)
      if (spotifyInfo) {
        if (audioRef.current) {
          audioRef.current.pause()
        }
        const controller = controllerRef.current
        if (controller) {
          controller.loadUri(spotifyInfo.uri)
          if (wasPlaying) {
            window.setTimeout(() => {
              controller.play()
            }, 180)
          }
        }
        return
      }

      if (wasPlaying && controllerRef.current) {
        controllerRef.current.pause()
      }
      const audio = audioRef.current
      if (!audio) return
      audio.src = assetUrl(target.src)
      setAudioStatus(`正在播放：${target.title} — ${target.artist}`)
      void audio.play().catch(() => {
        setAudioStatus('無法播放這首歌，請確認音檔路徑與格式。')
        setPlaying(false)
      })
    },
    [tracks],
  )

  const stepTrack = useCallback(
    (delta: number) => {
      if (tracks.length === 0) return
      const nextIndex = (activeIndex + delta + tracks.length) % tracks.length
      selectTrack(nextIndex)
    },
    [activeIndex, tracks.length, selectTrack],
  )

  const togglePlay = useCallback(() => {
    if (!activeTrack) return
    if (activeSpotify) {
      controllerRef.current?.togglePlay()
      return
    }
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      setPlaying(false)
    } else {
      if (!audio.src) {
        audio.src = assetUrl(activeTrack.src)
      }
      void audio
        .play()
        .then(() => {
          setPlaying(true)
          setAudioStatus(`正在播放：${activeTrack.title} — ${activeTrack.artist}`)
        })
        .catch(() => {
          setAudioStatus('無法播放這首歌，請確認音檔路徑與格式。')
          setPlaying(false)
        })
    }
  }, [activeTrack, activeSpotify, playing])

  const seek = useCallback(
    (seconds: number) => {
      setPositionSec(seconds)
      if (activeSpotify) {
        controllerRef.current?.seek(Math.floor(seconds))
        return
      }
      if (audioRef.current) {
        audioRef.current.currentTime = seconds
      }
    },
    [activeSpotify],
  )

  const isActiveVisible = Boolean(slotBox && activeSpotify)
  const stageStyle: CSSProperties = isActiveVisible && slotBox
    ? {
        position: 'absolute',
        left: slotBox.left,
        top: slotBox.top,
        width: slotBox.width,
        height: slotBox.height,
        opacity: 1,
        pointerEvents: 'auto',
        zIndex: 2,
      }
    : {
        position: 'fixed',
        left: '-9999px',
        top: 0,
        width: 300,
        height: 152,
        opacity: 0,
        pointerEvents: 'none',
        zIndex: -1,
      }

  const value = useMemo<MusicPlayerContextValue>(
    () => ({
      tracks,
      activeIndex,
      activeTrack,
      playing,
      positionSec,
      durationSec,
      audioStatus,
      spotifyReady,
      selectTrack,
      stepTrack,
      togglePlay,
      seek,
      registerSpotifySlot: setSlotEl,
      stageProps: {
        hasSpotify: Boolean(firstSpotify),
        isActiveVisible,
        style: stageStyle,
        hostContainerRef,
      },
    }),
    [
      tracks,
      activeIndex,
      activeTrack,
      playing,
      positionSec,
      durationSec,
      audioStatus,
      spotifyReady,
      selectTrack,
      stepTrack,
      togglePlay,
      seek,
      firstSpotify,
      isActiveVisible,
      stageStyle,
    ],
  )

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        onLoadedMetadata={(event) => {
          const val = event.currentTarget.duration
          if (Number.isFinite(val) && val > 0) {
            setAudioDurationSec(val)
          }
        }}
        onTimeUpdate={(event) => {
          setPositionSec(event.currentTarget.currentTime)
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => {
          if (!activeSpotify) setPlaying(false)
        }}
        onEnded={() => stepTrack(1)}
        onError={() => {
          setAudioStatus('無法播放這首歌，請確認音檔路徑與格式。')
          setPlaying(false)
        }}
      />
    </MusicPlayerContext.Provider>
  )
}

export function SpotifyEmbedStage() {
  const { stageProps } = useMusicPlayer()
  if (!stageProps.hasSpotify) return null

  return (
    <div
      className="spotify-persistent-stage"
      style={stageProps.style}
      aria-hidden={!stageProps.isActiveVisible}
    >
      <div ref={stageProps.hostContainerRef} className="spotify-api-host" />
    </div>
  )
}

export function useMusicPlayer(): MusicPlayerContextValue {
  const ctx = useContext(MusicPlayerContext)
  if (!ctx) {
    throw new Error('useMusicPlayer must be used within MusicPlayerProvider')
  }
  return ctx
}
