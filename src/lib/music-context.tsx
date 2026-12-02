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
import {
  getSpotifyEmbedInfo,
  getYouTubeEmbedInfo,
  parseDurationSeconds,
} from './music'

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

interface YTPlayer {
  loadVideoById: (videoId: string) => void
  cueVideoById: (videoId: string) => void
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  getCurrentTime: () => number
  getDuration: () => number
  destroy?: () => void
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId?: string
      width?: string | number
      height?: string | number
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: (event: { target: YTPlayer }) => void
        onStateChange?: (event: { data: number; target: YTPlayer }) => void
        onError?: (event: { data: number }) => void
      }
    },
  ) => YTPlayer
}

declare global {
  interface Window {
    SpotifyIframeApi?: SpotifyIframeApi
    onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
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
  shuffle: boolean
  repeat: boolean
  positionSec: number
  durationSec: number
  audioStatus: string
  spotifyReady: boolean
  spotifyFallback: boolean
  analyserNode: AnalyserNode | null
  selectTrack: (index: number, autoPlay?: boolean) => void
  stepTrack: (delta: number) => void
  togglePlay: () => void
  toggleShuffle: () => void
  toggleRepeat: () => void
  seek: (seconds: number) => void
  registerSpotifySlot: (element: HTMLDivElement | null) => void
  stageProps: {
    hasSpotify: boolean
    hasYouTube: boolean
    activeEmbedUrl: string | null
    activeEmbedKind: 'youtube' | 'spotify' | null
    activeTrackLabel: string
    isCollection: boolean
    isActiveVisible: boolean
    spotifyFallback: boolean
    ytFallback: boolean
    style: CSSProperties
    hostContainerRef: RefObject<HTMLDivElement | null>
    ytHostContainerRef: RefObject<HTMLDivElement | null>
  }
}

const MusicPlayerContext = createContext<MusicPlayerContextValue | null>(null)

const SPOTIFY_IFRAME_API_URL = 'https://open.spotify.com/embed/iframe-api/v1'
const YOUTUBE_IFRAME_API_URL = 'https://www.youtube.com/iframe_api'

let spotifyApiPromise: Promise<SpotifyIframeApi> | null = null
let youtubeApiPromise: Promise<YTNamespace> | null = null

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('SSR unavailable'))
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT)
  }
  if (youtubeApiPromise) {
    return youtubeApiPromise
  }

  youtubeApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady
    let settled = false
    const finish = () => {
      if (!settled && window.YT?.Player) {
        settled = true
        resolve(window.YT)
      }
    }

    window.onYouTubeIframeAPIReady = () => {
      previousReady?.()
      finish()
    }

    const pollId = window.setInterval(() => {
      if (window.YT?.Player) {
        window.clearInterval(pollId)
        finish()
      }
    }, 100)
    window.setTimeout(() => window.clearInterval(pollId), 12000)

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${YOUTUBE_IFRAME_API_URL}"]`,
    )
    if (!existing) {
      const script = document.createElement('script')
      script.src = YOUTUBE_IFRAME_API_URL
      script.async = true
      script.onerror = () => {
        window.clearInterval(pollId)
        youtubeApiPromise = null
        if (!settled) {
          settled = true
          reject(new Error('Failed to load YouTube IFrame API'))
        }
      }
      document.body.appendChild(script)
    }
  })

  return youtubeApiPromise
}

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
  const ytHostContainerRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<SpotifyEmbedController | null>(null)
  const ytPlayerRef = useRef<YTPlayer | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const sourceConnectedRef = useRef(false)

  const tracksRef = useRef(tracks)
  tracksRef.current = tracks

  const [activeIndex, setActiveIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [positionSec, setPositionSec] = useState(0)
  const [spotifyDurationSec, setSpotifyDurationSec] = useState<number | null>(
    null,
  )
  const [ytDurationSec, setYtDurationSec] = useState<number | null>(null)
  const [audioDurationSec, setAudioDurationSec] = useState<number | null>(null)
  const [audioStatus, setAudioStatus] = useState('選一首歌播放')
  const [spotifyReady, setSpotifyReady] = useState(false)
  const [spotifyFallback, setSpotifyFallback] = useState(false)
  const [ytReady, setYtReady] = useState(false)
  const [ytFallback, setYtFallback] = useState(false)
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null)
  const [slotEl, setSlotEl] = useState<HTMLDivElement | null>(null)
  const [slotBox, setSlotBox] = useState<SlotBox | null>(null)

  const playingRef = useRef(playing)
  playingRef.current = playing
  const preservePlayingUntilRef = useRef(0)
  const pendingPlayOnReadyRef = useRef(false)
  const pendingYtPlayOnReadyRef = useRef(false)
  const lastSpotifyTickAtRef = useRef(0)
  const pausedPositionRef = useRef(0)
  const resumeTargetSecRef = useRef<number | null>(null)
  const resumeGuardUntilRef = useRef(0)
  const stepTrackRef = useRef<(delta: number, autoPlay?: boolean) => void>(() => {})

  const activeTrack = tracks[activeIndex] ?? tracks[0]
  const activeSpotify = activeTrack ? getSpotifyEmbedInfo(activeTrack.src) : null
  const activeYouTube = activeTrack ? getYouTubeEmbedInfo(activeTrack.src) : null
  const firstSpotify = useMemo(() => {
    for (const track of tracks) {
      const info = getSpotifyEmbedInfo(track.src)
      if (info) return info
    }
    return null
  }, [tracks])
  const firstYouTube = useMemo(() => {
    for (const track of tracks) {
      const info = getYouTubeEmbedInfo(track.src)
      if (info) return info
    }
    return null
  }, [tracks])

  const fallbackDuration = parseDurationSeconds(activeTrack?.duration)
  const durationSec = activeYouTube
    ? ytDurationSec && ytDurationSec > 0
      ? ytDurationSec
      : fallbackDuration
    : activeSpotify
      ? spotifyDurationSec && spotifyDurationSec > 0
        ? spotifyDurationSec
        : fallbackDuration
      : audioDurationSec && audioDurationSec > 0
        ? audioDurationSec
        : fallbackDuration

  const ensureAudioAnalyser = useCallback(() => {
    const audio = audioRef.current
    if (!audio || typeof window === 'undefined') return
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return

    if (!audioCtxRef.current) {
      const ctx = new AudioCtx()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 256
      analyser.smoothingTimeConstant = 0.62
      audioCtxRef.current = ctx
      analyserRef.current = analyser
      setAnalyserNode(analyser)
    }

    const ctx = audioCtxRef.current
    const analyser = analyserRef.current
    if (ctx && analyser && !sourceConnectedRef.current) {
      const source = ctx.createMediaElementSource(audio)
      source.connect(analyser)
      analyser.connect(ctx.destination)
      sourceConnectedRef.current = true
    }

    if (ctx && ctx.state === 'suspended') {
      void ctx.resume()
    }
  }, [])

  useEffect(() => {
    const container = hostContainerRef.current
    if (!container || !firstSpotify) return

    let disposed = false
    let localController: SpotifyEmbedController | null = null
    let fallbackTimer: number | null = null

    container.replaceChildren()
    const mountTarget = document.createElement('div')
    container.appendChild(mountTarget)

    fallbackTimer = window.setTimeout(() => {
      if (!disposed && !controllerRef.current) {
        setSpotifyFallback(true)
      }
    }, 6000)

    const handlePlaybackUpdate = (event: SpotifyPlaybackUpdateEvent) => {
      if (disposed) return
      const { position, duration, isPaused, playingURI } = event.data
      const now = performance.now()
      lastSpotifyTickAtRef.current = now

      if (isPaused && now < preservePlayingUntilRef.current) {
        // Ignore transient pause emitted while switching tracks with loadUri
      } else {
        setPlaying(!isPaused)
      }

      if (Number.isFinite(position)) {
        const nextSec = Math.max(0, position / 1000)
        const targetSec = resumeTargetSecRef.current
        if (targetSec !== null && now < resumeGuardUntilRef.current) {
          if (!isPaused && nextSec < 1 && targetSec >= 1) {
            controllerRef.current?.seek(Math.floor(targetSec))
            setPositionSec(targetSec)
            pausedPositionRef.current = targetSec
          } else {
            resumeTargetSecRef.current = null
            setPositionSec(nextSec)
            pausedPositionRef.current = nextSec
          }
        } else if (isPaused && nextSec === 0 && pausedPositionRef.current > 0.5) {
          // Keep last known progress when paused if embed emits 0
        } else {
          setPositionSec(nextSec)
          pausedPositionRef.current = nextSec
        }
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
      if (disposed) return
      setSpotifyReady(true)
      setSpotifyFallback(false)
      if (pendingPlayOnReadyRef.current) {
        pendingPlayOnReadyRef.current = false
        controllerRef.current?.play()
      }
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
            if (fallbackTimer !== null) {
              window.clearTimeout(fallbackTimer)
              fallbackTimer = null
            }
            localController = controller
            controllerRef.current = controller
            controller.addListener('ready', handleReady)
            controller.addListener('playback_update', handlePlaybackUpdate)
            setSpotifyReady(true)
            setSpotifyFallback(false)
            if (pendingPlayOnReadyRef.current) {
              pendingPlayOnReadyRef.current = false
              controller.play()
            }
          },
        )
      })
      .catch(() => {
        if (!disposed) {
          setSpotifyReady(false)
          setSpotifyFallback(true)
        }
      })

    return () => {
      disposed = true
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer)
      }
      if (localController) {
        localController.removeListener?.('ready', handleReady)
        localController.removeListener?.('playback_update', handlePlaybackUpdate)
        localController.destroy?.()
      }
      controllerRef.current = null
      container.replaceChildren()
    }
  }, [firstSpotify])

  // Smoothly interpolate Spotify progress between periodic playback_update events
  useEffect(() => {
    if (!playing || !activeSpotify) return
    const timer = window.setInterval(() => {
      const now = performance.now()
      if (now - lastSpotifyTickAtRef.current < 240) return
      setPositionSec((prev) => Math.min(durationSec, prev + 0.25))
    }, 250)
    return () => window.clearInterval(timer)
  }, [playing, activeSpotify, durationSec])

  useEffect(() => {
    const container = ytHostContainerRef.current
    if (!container || !firstYouTube) return

    let disposed = false
    let localPlayer: YTPlayer | null = null
    let fallbackTimer: number | null = null

    container.replaceChildren()
    const mountTarget = document.createElement('div')
    container.appendChild(mountTarget)

    fallbackTimer = window.setTimeout(() => {
      if (!disposed && !ytPlayerRef.current) {
        setYtFallback(true)
      }
    }, 12000)

    void loadYouTubeIframeApi()
      .then((api) => {
        if (disposed) return
        localPlayer = new api.Player(mountTarget, {
          videoId: firstYouTube.videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (disposed) return
              if (fallbackTimer !== null) {
                window.clearTimeout(fallbackTimer)
                fallbackTimer = null
              }
              ytPlayerRef.current = event.target
              setYtReady(true)
              setYtFallback(false)
              setAudioStatus('')
              const dur = event.target.getDuration()
              if (Number.isFinite(dur) && dur > 0) {
                setYtDurationSec(dur)
              }
              if (pendingYtPlayOnReadyRef.current) {
                pendingYtPlayOnReadyRef.current = false
                event.target.playVideo()
              }
            },
            onStateChange: (event) => {
              if (disposed) return
              if (event.data === 1) {
                setAudioStatus('')
                setPlaying(true)
                const dur = event.target.getDuration()
                if (Number.isFinite(dur) && dur > 0) {
                  setYtDurationSec(dur)
                }
                const cur = event.target.getCurrentTime()
                if (Number.isFinite(cur) && cur >= 0) {
                  setPositionSec(cur)
                }
              } else if (event.data === 2) {
                setPlaying(false)
                const cur = event.target.getCurrentTime()
                if (Number.isFinite(cur) && cur >= 0) {
                  setPositionSec(cur)
                }
              } else if (event.data === 0) {
                stepTrackRef.current(1, true)
              }
            },
            onError: (event) => {
              if (!disposed) {
                setAudioStatus(
                  `無法在內嵌播放器播放（代碼 ${event.data}），請點右上角 YT Music 開啟`,
                )
                setPlaying(false)
              }
            },
          },
        })
      })
      .catch(() => {
        if (!disposed) {
          setYtReady(false)
          setYtFallback(true)
        }
      })

    return () => {
      disposed = true
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer)
      }
      localPlayer?.destroy?.()
      ytPlayerRef.current = null
      container.replaceChildren()
    }
  }, [firstYouTube])

  useEffect(() => {
    if (!playing || !activeYouTube) return
    const timer = window.setInterval(() => {
      const player = ytPlayerRef.current
      if (!player) return
      const cur = player.getCurrentTime()
      const dur = player.getDuration()
      if (Number.isFinite(cur) && cur >= 0) {
        setPositionSec(cur)
      }
      if (Number.isFinite(dur) && dur > 0) {
        setYtDurationSec(dur)
      }
    }, 250)
    return () => window.clearInterval(timer)
  }, [playing, activeYouTube])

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
    (nextIndex: number, autoPlay?: boolean) => {
      const target = tracks[nextIndex]
      if (!target) return

      const shouldPlay = autoPlay ?? playingRef.current
      pausedPositionRef.current = 0
      resumeTargetSecRef.current = null
      resumeGuardUntilRef.current = 0
      setActiveIndex(nextIndex)
      setPositionSec(0)
      setSpotifyDurationSec(null)
      setYtDurationSec(null)
      setAudioDurationSec(null)

      const ytInfo = getYouTubeEmbedInfo(target.src)
      if (ytInfo) {
        if (audioRef.current) {
          audioRef.current.pause()
        }
        if (controllerRef.current && playingRef.current) {
          controllerRef.current.pause()
        }
        const player = ytPlayerRef.current
        if (player && ytReady && ytInfo.videoId) {
          if (shouldPlay) {
            player.loadVideoById(ytInfo.videoId)
          } else {
            player.cueVideoById(ytInfo.videoId)
          }
        } else if (shouldPlay) {
          pendingYtPlayOnReadyRef.current = true
        }
        return
      }

      const spotifyInfo = getSpotifyEmbedInfo(target.src)
      if (spotifyInfo) {
        if (audioRef.current) {
          audioRef.current.pause()
        }
        if (ytPlayerRef.current && playingRef.current) {
          ytPlayerRef.current.pauseVideo()
        }
        const controller = controllerRef.current
        if (controller) {
          if (shouldPlay) {
            preservePlayingUntilRef.current = performance.now() + 1200
            pendingPlayOnReadyRef.current = true
          }
          controller.loadUri(spotifyInfo.uri)
          if (shouldPlay) {
            window.setTimeout(() => {
              controller.play()
            }, 160)
          }
        } else if (shouldPlay) {
          pendingPlayOnReadyRef.current = true
        }
        return
      }

      if (playingRef.current && controllerRef.current) {
        controllerRef.current.pause()
      }
      if (playingRef.current && ytPlayerRef.current) {
        ytPlayerRef.current.pauseVideo()
      }
      const audio = audioRef.current
      if (!audio) return
      ensureAudioAnalyser()
      audio.src = assetUrl(target.src)
      setAudioStatus(`正在播放：${target.title} — ${target.artist}`)
      void audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => {
          setAudioStatus('無法播放這首歌，請確認音檔路徑與格式。')
          setPlaying(false)
        })
    },
    [tracks, ytReady, ensureAudioAnalyser],
  )

  const stepTrack = useCallback(
    (delta: number, autoPlay?: boolean) => {
      if (tracks.length === 0) return
      if (repeat && autoPlay) {
        if (activeYouTube && ytPlayerRef.current) {
          ytPlayerRef.current.seekTo(0, true)
          ytPlayerRef.current.playVideo()
          setPositionSec(0)
          return
        }
        selectTrack(activeIndex, true)
        return
      }
      if (shuffle && tracks.length > 1) {
        const candidates = tracks
          .map((_, idx) => idx)
          .filter((idx) => idx !== activeIndex)
        const randomIdx =
          candidates[Math.floor(Math.random() * candidates.length)] ?? 0
        selectTrack(randomIdx, autoPlay)
        return
      }
      const nextIndex = (activeIndex + delta + tracks.length) % tracks.length
      selectTrack(nextIndex, autoPlay)
    },
    [activeIndex, tracks, repeat, shuffle, activeYouTube, selectTrack],
  )
  stepTrackRef.current = stepTrack

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev)
  }, [])

  const toggleRepeat = useCallback(() => {
    setRepeat((prev) => !prev)
  }, [])

  const togglePlay = useCallback(() => {
    if (!activeTrack) return
    if (activeYouTube) {
      const player = ytPlayerRef.current
      if (!player || !ytReady) {
        pendingYtPlayOnReadyRef.current = !playing
        return
      }
      if (playing) {
        pendingYtPlayOnReadyRef.current = false
        player.pauseVideo()
      } else {
        player.playVideo()
      }
      return
    }
    if (activeSpotify) {
      const controller = controllerRef.current
      if (!controller) {
        pendingPlayOnReadyRef.current = !playing
        return
      }
      if (playing) {
        pendingPlayOnReadyRef.current = false
        pausedPositionRef.current = positionSec
        resumeTargetSecRef.current = null
        controller.togglePlay()
      } else {
        const resumeAt = Math.max(positionSec, pausedPositionRef.current)
        if (resumeAt >= 1) {
          resumeTargetSecRef.current = resumeAt
          resumeGuardUntilRef.current = performance.now() + 1800
        } else {
          resumeTargetSecRef.current = null
        }
        lastSpotifyTickAtRef.current = performance.now()
        controller.togglePlay()
      }
      return
    }

    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      setPlaying(false)
    } else {
      ensureAudioAnalyser()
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
  }, [activeTrack, activeYouTube, activeSpotify, ytReady, playing, positionSec, ensureAudioAnalyser])

  const seek = useCallback(
    (seconds: number) => {
      pausedPositionRef.current = seconds
      resumeTargetSecRef.current = null
      setPositionSec(seconds)
      lastSpotifyTickAtRef.current = performance.now()
      if (activeYouTube) {
        ytPlayerRef.current?.seekTo(seconds, true)
        return
      }
      if (activeSpotify) {
        controllerRef.current?.seek(Math.floor(seconds))
        return
      }
      if (audioRef.current) {
        audioRef.current.currentTime = seconds
      }
    },
    [activeYouTube, activeSpotify],
  )

  const activeEmbedKind: 'youtube' | 'spotify' | null = activeYouTube
    ? 'youtube'
    : activeSpotify
      ? 'spotify'
      : null
  const isActiveVisible = Boolean(slotBox && activeEmbedKind)
  const stageStyle: CSSProperties =
    isActiveVisible && slotBox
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
      : firstYouTube
        ? {
            position: 'fixed',
            left: 0,
            bottom: 0,
            width: 220,
            height: 220,
            opacity: 0.001,
            pointerEvents: 'none',
            zIndex: -1,
          }
        : {
            position: 'fixed',
            left: '-9999px',
            top: 0,
            width: 320,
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
      shuffle,
      repeat,
      positionSec,
      durationSec,
      audioStatus,
      spotifyReady,
      spotifyFallback,
      analyserNode,
      selectTrack,
      stepTrack,
      togglePlay,
      toggleShuffle,
      toggleRepeat,
      seek,
      registerSpotifySlot: setSlotEl,
      stageProps: {
        hasSpotify: Boolean(firstSpotify),
        hasYouTube: Boolean(firstYouTube),
        activeEmbedUrl: activeYouTube?.url ?? activeSpotify?.url ?? null,
        activeEmbedKind,
        activeTrackLabel: activeTrack
          ? `${activeTrack.title} — ${activeTrack.artist} 音樂播放器`
          : '音樂播放器',
        isCollection: Boolean(
          activeYouTube?.isCollection ?? activeSpotify?.isCollection,
        ),
        isActiveVisible,
        spotifyFallback,
        ytFallback,
        style: stageStyle,
        hostContainerRef,
        ytHostContainerRef,
      },
    }),
    [
      tracks,
      activeIndex,
      activeTrack,
      playing,
      shuffle,
      repeat,
      positionSec,
      durationSec,
      audioStatus,
      spotifyReady,
      spotifyFallback,
      ytFallback,
      analyserNode,
      selectTrack,
      stepTrack,
      togglePlay,
      toggleShuffle,
      toggleRepeat,
      seek,
      firstSpotify,
      firstYouTube,
      activeYouTube,
      activeSpotify,
      activeEmbedKind,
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
          if (!activeSpotify && !activeYouTube) setPlaying(false)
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
  if (!stageProps.hasSpotify && !stageProps.hasYouTube) return null

  const showYouTube = stageProps.activeEmbedKind === 'youtube'
  const showSpotify = stageProps.activeEmbedKind === 'spotify'

  return (
    <div
      className="spotify-persistent-stage"
      style={stageProps.style}
      aria-hidden={!stageProps.isActiveVisible}
    >
      {stageProps.hasYouTube && (
        <div
          ref={stageProps.ytHostContainerRef}
          className="spotify-api-host youtube-api-host"
          style={
            !showYouTube || stageProps.ytFallback ? { display: 'none' } : undefined
          }
        />
      )}
      {stageProps.hasSpotify && (
        <div
          ref={stageProps.hostContainerRef}
          className="spotify-api-host"
          style={
            !showSpotify || stageProps.spotifyFallback
              ? { display: 'none' }
              : undefined
          }
        />
      )}
      {((showYouTube && stageProps.ytFallback) ||
        (showSpotify && stageProps.spotifyFallback)) &&
        stageProps.activeEmbedUrl && (
          <iframe
            key={stageProps.activeEmbedUrl}
            className="spotify-embed"
            title={stageProps.activeTrackLabel}
            src={stageProps.activeEmbedUrl}
            height={stageProps.isCollection ? 352 : 210}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        )}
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
