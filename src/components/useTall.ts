import { useEffect, useState } from 'react'

/** Pantallas verticales y celulares apaisados. Va igual en los @media de profile.scss y trail.scss. */
export const TALL = '(orientation: portrait), (max-height: 520px)'

/** Celulares en vertical: la navegación va abajo y el Perfil es plano con hoja. */
export const PHONE = '(orientation: portrait) and (max-width: 700px)'

export function useMedia(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const q = matchMedia(query)
    const sync = () => setMatches(q.matches)
    q.addEventListener('change', sync)
    return () => q.removeEventListener('change', sync)
  }, [query])
  return matches
}

export const useTall = () => useMedia(TALL)
