import { useEffect, useRef } from 'react'
import { places } from '../data/perfil'
import { building, SPRITE, type BuildingId } from '../scene/buildings'
import { mapArt, SPOTS } from '../scene/mapSheet'

function Sprite({ id }: { id: BuildingId }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const art = building(id)
    const c = ref.current!
    c.width = art.width
    c.height = art.height
    c.getContext('2d')!.drawImage(art, 0, 0)
  }, [id])
  return <canvas ref={ref} />
}

type Props = { tall: boolean; selected: string; onSelect: (id: BuildingId) => void }

/** El plano y sus edificios, que son botones. */
export function CityMap({ tall, selected, onSelect }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const ground = useRef<HTMLCanvasElement>(null)
  const spots = SPOTS[tall ? 'tall' : 'wide']

  useEffect(() => {
    const c = ground.current!
    let timer = 0
    let size = ''
    const paint = () => {
      const { clientWidth: W, clientHeight: H } = c
      if (!W || size === `${W}x${H}`) return
      size = `${W}x${H}`
      const u = parseFloat(getComputedStyle(root.current!).fontSize) / 10
      const art = mapArt(W, H, u, tall)
      c.width = art.width
      c.height = art.height
      c.getContext('2d')!.drawImage(art, 0, 0)
    }
    paint()
    const observer = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = window.setTimeout(paint, 180)
    })
    observer.observe(c)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [tall])

  // El plano se corre apenas con el mouse; los edificios, un poco más: parecen maquetas apoyadas.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      for (const el of root.current!.querySelectorAll<HTMLElement>('.map-ground, .place')) {
        el.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3))
        el.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3))
      }
    }
    addEventListener('pointermove', onMove)
    return () => removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div className="map" ref={root}>
      <div className="map-plane">
        <canvas className="map-ground" ref={ground} aria-hidden="true" />
        {[...places].sort((a, b) => spots[a.id].y - spots[b.id].y).map((p) => {
          const s = spots[p.id]
          return (
            <button
              type="button"
              key={p.id}
              className="place"
              aria-pressed={selected === p.id}
              onClick={() => onSelect(p.id)}
              style={{
                left: `${s.x}%`, top: `${s.y}%`,
                width: `${s.size / 10}em`, aspectRatio: `${SPRITE.width} / ${SPRITE.height}`,
                translate: `-50% ${(-SPRITE.cy / SPRITE.height) * 100}%`,
                // Como en un libro troquelado: se levanta primero lo que está cerca del pliegue del medio.
                ['--at' as string]: `${(0.28 + (Math.abs(s.x - 50) / 50) ** 0.7 * 0.6).toFixed(2)}s`,
              }}
            >
              <Sprite id={p.id} />
              <span className="place-label">{p.title}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
