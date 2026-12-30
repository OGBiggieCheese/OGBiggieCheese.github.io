const art = import.meta.glob<string>('../assets/reliquias/*.webp', { eager: true, import: 'default' })

/** Dónde va cada objeto en su panel: x, y del centro (en fracciones) y tamaño. */
const AT: Record<string, [x: number, y: number, k: number]> = {
  kirei: [0.5, 0.5, 1.06],
  cattus: [0.4, 0.62, 0.95],
  yourfitcoach: [0.5, 0.5, 0.92],
  schemedraw: [0.5, 0.46, 0.8],
  makeyourcv: [0.5, 0.44, 0.98],
  'command-center': [0.5, 0.5, 0.92],
  melodia: [0.5, 0.46, 0.92],
  musicplayer: [0.5, 0.48, 0.9],
  'speed-slash': [0.5, 0.48, 0.9],
  'paloma-retoma': [0.5, 0.46, 0.92],
  'under-the-blanket': [0.5, 0.46, 0.92],
  hinchas: [0.5, 0.48, 0.92],
  'castle-now': [0.5, 0.48, 0.9],
}

/** El objeto de un proyecto. Se pintan en herramientas/reliquias.ts, que usa este mismo cuadro. */
export function Relic({ id, w, h }: { id: string; w: number; h: number }) {
  if (!AT[id]) return null
  const [x, y, k] = AT[id]
  return (
    <g transform={`translate(${w * x} ${h * y}) scale(${k}) translate(-100 -58)`}>
      <image className="relic" href={art[`../assets/reliquias/${id}.webp`]} x="-30" y="-78" width="260" height="240" />
    </g>
  )
}
