import type { CSSProperties } from 'react'

type StarSpec = {
  id: number
  left: string
  top: string
  size: number
  duration: string
  delay: string
  peakOpacity: number
  cross?: boolean
  tinted?: boolean
}

// 分布於全站背景的繁星座標（柔亮適中、錯開閃爍週期）
const STARS: StarSpec[] = Array.from({ length: 78 }, (_, index) => {
  const n = index + 1
  const leftVal = ((n * 43 + (n % 7) * 13) % 96) + 2
  const topVal = ((n * 31 + (n % 5) * 17) % 94) + 3
  const cross = n % 7 === 0
  const tinted = n % 3 !== 0
  const size = cross
    ? n % 14 === 0
      ? 7.8
      : 6
    : n % 5 === 0
      ? 3.3
      : n % 2 === 0
        ? 2.4
        : 1.8
  const duration = `${(3.6 + ((n * 11) % 38) / 10).toFixed(1)}s`
  const delay = `${(-((n * 17) % 65) / 10).toFixed(1)}s`
  const peakOpacity = cross
    ? 0.72
    : size >= 3.2
      ? 0.76
      : 0.56 + (n % 4) * 0.05

  return {
    id: n,
    left: `${leftVal}%`,
    top: `${topVal}%`,
    size,
    duration,
    delay,
    peakOpacity,
    cross,
    tinted,
  }
})

export function SiteStarfield() {
  return (
    <div className="site-starfield" aria-hidden="true">
      {STARS.map((star) => (
        <span
          key={star.id}
          className={
            star.cross
              ? star.tinted
                ? 'site-star is-cross is-tinted'
                : 'site-star is-cross'
              : star.tinted
                ? 'site-star is-tinted'
                : 'site-star'
          }
          style={
            {
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              '--star-duration': star.duration,
              '--star-delay': star.delay,
              '--star-peak': star.peakOpacity,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
