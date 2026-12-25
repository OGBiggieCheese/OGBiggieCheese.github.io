import type { ReactNode } from 'react'

const star = (n: number, R: number, r: number) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2
    const d = i % 2 ? r : R
    return `${(24 + Math.cos(a) * d).toFixed(1)},${(24 + Math.sin(a) * d).toFixed(1)}`
  }).join(' ')

const icons = {
  perfil: (
    <>
      <path d="M5 21c8 5 30 5 38 0-3 6-12 8-19 8S8 27 5 21z" fill="currentColor" />
      <path d="M14 20c0-9 2-14 6-14 2 0 3 1 4 1s2-1 4-1c4 0 6 5 6 14-6 2-14 2-20 0z" fill="currentColor" />
      <path d="M14 32c1 7 5 11 10 11s9-4 10-11M19 35h3M26 35h3" />
    </>
  ),
  habilidades: (
    <>
      <polygon points={star(4, 21, 6)} fill="currentColor" />
      <circle cx="24" cy="24" r="14" />
      <circle cx="24" cy="24" r="3.4" fill="#2a1a10" stroke="none" />
    </>
  ),
  proyectos: (
    <>
      <path d="M7 42V22l5-8 5 8v20M31 42V22l5-8 5 8v20" />
      <path d="M17 42V16l7-12 7 12v26z" fill="currentColor" />
      <path d="M4 42h40M10 28h4M34 28h4" />
      <path d="M21 42v-8a3 3 0 0 1 6 0v8z" fill="#2a1a10" stroke="none" />
    </>
  ),
  trayectoria: (
    <>
      <circle cx="24" cy="24" r="19" />
      <path d="M24 5v5M24 38v5M5 24h5M38 24h5" />
      <path d="M33 15l-5.500 13.500L15 33l5.500-13.500z" fill="currentColor" />
      <circle cx="24" cy="24" r="2.400" fill="#2a1a10" stroke="none" />
    </>
  ),
  cv: <path d="M12 5h17l8 8v30H12zM29 5v8h8M18 21h13M18 28h13M18 35h8" />,
  mail: <path d="M5 11h38v27H5zM5 12l19 15 19-15M5 37l13-14M43 37L30 23" />,
  github: (
    <path
      d="M18 42v-6c-6 2-8-2-10-4M30 43v-8c0-2-.6-3.500-1.600-4.500C34 30 39 27.500 39 19c0-3-1-5.200-2.700-7 .3-1 .9-3.600-.3-6.800 0 0-2.500-.6-7.500 2.800a26 26 0 0 0-9 0C14.500 4.600 12 5.200 12 5.200c-1.200 3.200-.6 5.800-.3 6.800C10 13.800 9 16 9 19c0 8.500 5 11 10.600 11.500C18.600 31.500 18 33 18 35v8"
    />
  ),
  linkedin: <path d="M6 6h36v36H6zM15 21v13M15 14v.2M23 34V21M23 27c0-4 2.500-6 5.500-6s5 2 5 6v7" />,
  home: <path d="M6 24L24 7l18 17M11 21v20h26V21M20 41V30a4 4 0 0 1 8 0v11" />,
  close: <path d="M7 7l34 34M41 7L7 41M24 13l4 11-4 11-4-11z" />,
  copy: <path d="M16 14h22v28H16zM11 34H8V6h22v3" />,
  medal: <path d="M24 5c8 7 13 14 13 21s-5 13-13 16c-8-3-13-9-13-16S16 12 24 5zM24 14v28M24 24l-7-6M24 24l7-6M24 34l-9-7M24 34l9-7" />,
  game: <path d="M14 15h20c6 0 9 7 9 14 0 6-6 7-9 2l-2-3H16l-2 3c-3 5-9 4-9-2 0-7 3-14 9-14zM16 19v6M13 22h6M31 20v.2M35 24v.2" />,
  chip: <path d="M13 13h22v22H13zM20 20h8v8h-8zM18 13V6M24 13V6M30 13V6M18 42v-7M24 42v-7M30 42v-7M13 18H6M13 24H6M13 30H6M42 18h-7M42 24h-7M42 30h-7" />,
  code: <path d="M16 14L6 24l10 10M32 14l10 10-10 10M27 9l-6 30" />,
  trophy: <path d="M14 7h20v12c0 8-4 12-10 12S14 27 14 19zM14 11H6c0 8 3 12 9 12M34 11h8c0 8-3 12-9 12M24 31v7M15 41h18M19 38h10" />,
  layout: <path d="M6 9h36v30H6zM6 17h36M17 17v22M22 24h14M22 31h9M10 13h.2M15 13h.2" />,
  brush: <path d="M42 6L22 26M42 6c-2 9-8 17-15 24l-5-4c6-8 12-14 20-20zM21 28c-6-1-9 3-9 8 0 3-3 5-6 5 9 3 19 0 19-9z" />,
  server: <path d="M8 7h32v10H8zM8 19h32v10H8zM8 31h32v10H8zM14 12h.2M14 24h.2M14 36h.2M24 12h11M24 24h11M24 36h11" />,
  database: <path d="M8 11c0-7 32-7 32 0s-32 7-32 0v26c0 7 32 7 32 0V11M8 20c0 7 32 7 32 0M8 29c0 7 32 7 32 0" />,
  cube: <path d="M24 5l17 9v20l-17 9-17-9V14zM7 14l17 9 17-9M24 23v20M15 9l17 9" />,
  pen: <path d="M24 5l11 17-7 17h-8l-7-17zM24 5v17M24 22a3 3 0 1 0 0 6 3 3 0 1 0 0-6zM17 43h14" />,
  branch: <path d="M14 6a5 5 0 1 0 0 10 5 5 0 1 0 0-10zM14 32a5 5 0 1 0 0 10 5 5 0 1 0 0-10zM35 11a5 5 0 1 0 0 10 5 5 0 1 0 0-10zM14 16v16M35 21c0 8-21 4-21 11" />,
  fruit: <path d="M24 16c-5-5-16-3-16 9 0 9 7 17 12 17 2 0 2-1 4-1s2 1 4 1c5 0 12-8 12-17 0-12-11-14-16-9zM24 16c0-5 2-9 7-11M24 11c-2-5-7-6-11-5 1 5 6 7 11 5z" />,
  loot: <path d="M18 13h12l-3-8h-6zM18 13C10 20 6 28 8 36c1 5 4 6 16 6s15-1 16-6c2-8-2-16-10-23M24 21v16M29 25c-2-3-10-3-10 1s10 2 10 6-8 4-10 1" />,
  dial: <path d="M24 5a19 19 0 1 0 0 38 19 19 0 1 0 0-38zM24 15a9 9 0 1 0 0 18 9 9 0 1 0 0-18zM24 24l8-9M24 5v5M24 38v5M5 24h5M38 24h5M11 11l3 3M34 34l3 3M37 11l-3 3M11 37l3-3" />,
  book: <path d="M24 12c-5-4-12-4-18-3v28c6-1 13-1 18 3 5-4 12-4 18-3V9c-6-1-13-1-18 3zM24 12v28" />,
  work: <path d="M6 16h36v24H6zM17 16V9h14v7M6 26h14M28 26h14M20 23h8v7h-8z" />,
  school: <path d="M4 19l20-10 20 10-20 10zM12 24v10c6 6 18 6 24 0V24M44 19v13" />,
  globe: <path d="M24 5a19 19 0 1 0 0 38 19 19 0 1 0 0-38zM5 24h38M24 5c-13 11-13 27 0 38 13-11 13-27 0-38" />,
  shield: <path d="M24 5l16 6v12c0 10-7 16-16 20C15 39 8 33 8 23V11zM17 24l5 5 10-11" />,
  search: <path d="M20 7a13 13 0 1 0 0 26 13 13 0 1 0 0-26zM30 30l12 12M14 20l4 4 8-8" />,
  chart: <path d="M7 6v36h35M15 34V24M23 34V15M31 34V21M39 34V10" />,
  sound: <path d="M7 18v12h8l11 9V9L15 18zM32 18c4 3 4 9 0 12M37 11c9 7 9 19 0 26" />,
  mute: <path d="M7 18v12h8l11 9V9L15 18zM33 19l9 10M42 19l-9 10" />,
  next: <path d="M18 8l16 16-16 16" />,
  arrow: <path d="M24 40V9M12 21L24 8l12 13" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof icons

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

/** Espiral del logo. */
export function Swirl({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <path strokeWidth="7" d="M50 53c-5 2-9-3-7-8 3-7 13-8 18-1 7 10 0 24-13 25-17 1-28-15-23-31C31 20 50 12 67 20c10 5 17 13 20 23" />
      <path strokeWidth="3.500" d="M12 58c5 21 24 33 44 29 16-3 27-14 31-28M87 43c3-9 1-18-6-24M12 58C9 46 11 35 17 26" />
    </svg>
  )
}
