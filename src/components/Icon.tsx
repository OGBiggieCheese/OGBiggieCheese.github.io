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
  sound: <path d="M7 18v12h8l11 9V9L15 18zM32 18c4 3 4 9 0 12M37 11c9 7 9 19 0 26" />,
  mute: <path d="M7 18v12h8l11 9V9L15 18zM33 19l9 10M42 19l-9 10" />,
  /* Macizos, para las fichas de la barra de arriba. */
  'mail-solid': <path d="M5 10h38L24 26zM5 15l19 16 19-16v23H5z" fill="currentColor" stroke="none" />,
  'close-solid': (
    <>
      <path d="M9 9l30 30M39 9L9 39" strokeWidth="5.500" />
      <path d="M24 12l5 12-5 12-5-12z" fill="currentColor" stroke="none" />
    </>
  ),
  'sound-solid': (
    <>
      <path d="M6 17h9l12-10v34L15 31H6z" fill="currentColor" stroke="none" />
      <path d="M33 18c4 3 4 9 0 12M37 11c9 7 9 19 0 26" strokeWidth="4" />
    </>
  ),
  'mute-solid': (
    <>
      <path d="M6 17h9l12-10v34L15 31H6z" fill="currentColor" stroke="none" />
      <path d="M33 18l10 12M43 18L33 30" strokeWidth="4" />
    </>
  ),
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
