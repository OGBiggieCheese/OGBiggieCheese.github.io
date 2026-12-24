import { useEffect, useRef } from 'react'
import { places } from '../data/perfil'
import { building, SPRITE, type BuildingId } from '../scene/buildings'
import { paintMap } from '../scene/cityMap'

/** Dónde va cada edificio, en % del plano; `size` y `ring` en unidades del plano. */
type Spot = { x: number; y: number; size: number; ring: number }
const WIDE: Record<BuildingId, Spot> = {
  catedral: { x: 46, y: 72, size: 54, ring: 23 },
  mansion: { x: 47, y: 29, size: 32, ring: 15 },
  reloj: { x: 70, y: 32, size: 46, ring: 25 },
  castillo: { x: 90, y: 33, size: 34, ring: 14 },
  observatorio: { x: 61, y: 60, size: 25, ring: 12 },
  casa: { x: 0, y: 0, size: 0, ring: 0 },
}
const TALL: Record<BuildingId, Spot> = {
  catedral: { x: 27, y: 88, size: 48, ring: 21 },
  mansion: { x: 24, y: 33, size: 36, ring: 17 },
  reloj: { x: 73, y: 42, size: 46, ring: 24 },
  castillo: { x: 80, y: 87, size: 35, ring: 15 },
  observatorio: { x: 53, y: 62, size: 26, ring: 11 },
  casa: { x: 0, y: 0, size: 0, ring: 0 },
}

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
  const spots = tall ? TALL : WIDE

  useEffect(() => {
    const c = ground.current!
    let timer = 0
    let size = ''
    const paint = () => {
      const { clientWidth: W, clientHeight: H } = c
      if (!W || size === `${W}x${H}`) return
      size = `${W}x${H}`
      const u = parseFloat(getComputedStyle(root.current!).fontSize) / 10
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      c.width = W * dpr
      c.height = H * dpr
      const g = c.getContext('2d')!
      g.scale(dpr, dpr)
      paintMap(g, W, H, u, places.map((p) => ({
        x: (spots[p.id].x / 100) * W, y: (spots[p.id].y / 100) * H, r: spots[p.id].ring * u,
      })))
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
  }, [spots])

  // El plano se corre apenas con el mouse; los edificios, un poco más: parecen maquetas apoyadas.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      root.current!.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3))
      root.current!.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3))
    }
    addEventListener('pointermove', onMove)
    return () => removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div className="map" ref={root}>
      <div className="map-plane">
        <canvas className="map-ground" ref={ground} aria-hidden="true" />
        {[...places].sort((a, b) => spots[a.id].y - spots[b.id].y).map((p, i) => {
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
                ['--i' as string]: i,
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
