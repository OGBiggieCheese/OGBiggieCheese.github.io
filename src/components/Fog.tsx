import { useEffect, useRef } from 'react'
import { fogTile } from '../scene/fog'
import { whenCalm } from '../scene/brush'

type Props = { seed: number; layer: 'back' | 'middle' | 'front' }

/** Una capa de niebla a todo el ancho que se desplaza sin fin (el dibujo se repite sin costura). */
export function Fog({ seed, layer }: Props) {
  const drift = useRef<HTMLDivElement>(null)
  useEffect(() => {
    return whenCalm(() => (drift.current!.style.backgroundImage = `url(${fogTile(seed)})`), 700 + seed * 5)
  }, [seed])
  return (
    <div className={`fog fog-${layer}`}>
      <div ref={drift} />
    </div>
  )
}
