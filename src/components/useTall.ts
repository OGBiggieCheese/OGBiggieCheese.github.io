import { useEffect, useState } from 'react'

/** Pantallas verticales y celulares apaisados. Va igual en los @media de profile.scss y trail.scss. */
export const TALL = '(orientation: portrait), (max-height: 520px)'

export function useTall() {
  const [tall, setTall] = useState(() => matchMedia(TALL).matches)
  useEffect(() => {
    const q = matchMedia(TALL)
    const sync = () => setTall(q.matches)
    q.addEventListener('change', sync)
    return () => q.removeEventListener('change', sync)
  }, [])
  return tall
}
