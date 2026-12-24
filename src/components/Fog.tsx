import { useEffect, useRef } from 'react'
import { fogTile } from '../scene/fog'

type Props = { seed: number; layer: 'back' | 'middle' | 'front' }

/** Una capa de niebla a todo el ancho que se desplaza sin fin (el dibujo se repite sin costura). */
export function Fog({ seed, layer }: Props) {
  const drift = useRef<HTMLDivElement>(null)
  useEffect(() => {
    drift.current!.style.backgroundImage = `url(${fogTile(seed)})`
  }, [seed])
  return (
    <div className={`fog fog-${layer}`}>
      <div ref={drift} />
    </div>
  )
}
