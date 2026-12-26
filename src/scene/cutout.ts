/** Medallones de Trayectoria y Habilidades: discos de papel pintados con témpera y recortados a mano, como el resto del collage. */
import { dab, noise, pick, rng, type G } from './brush'

export type CutoutKind = 'big' | 'small' | 'start' | 'prize' | 'now' | 'night' | 'plate'

/** Papel de abajo, témpera, luz y sombra de los trazos. */
const PAINT: Record<CutoutKind, { base: string; tones: string[]; edge: string }> = {
  big: { base: '#dcdfe2', tones: ['#eef0f0', '#ccd3da', '#f7f6f1', '#b9c4ce'], edge: '#5d6a80' },
  small: { base: '#2b3a63', tones: ['#33456f', '#22304f', '#3e5078', '#1d2945'], edge: '#eef0ee' },
  start: { base: '#26355c', tones: ['#2f4169', '#1f2b4a', '#3a4c74'], edge: '#eef0ee' },
  prize: { base: '#c99b3f', tones: ['#d9ae54', '#b98a34', '#e6c273', '#a97a2c'], edge: '#f6efdc' },
  now: { base: '#d9ac4c', tones: ['#e9c670', '#c9973a', '#f3d992', '#b98631'], edge: '#fbf5e2' },
  night: { base: '#15234f', tones: ['#1e3068', '#101a3f', '#283e80', '#0d1536'], edge: '#93a3d0' },
  plate: { base: '#14161f', tones: ['#1f2230', '#0d0e15', '#2a2e40'], edge: '#8b91a8' },
}

/** Contorno de tijera: tramos casi rectos, nunca un círculo perfecto. */
function outline(g: G, R: number, seed: number) {
  const n = 19
  g.beginPath()
  for (let i = 0; i < n; i++) {
    const a = ((i + (noise(i * 3.1, seed) - 0.5) * 0.7) / n) * Math.PI * 2
    const d = R * (0.955 + noise(seed * 2.3, i * 1.7) * 0.045)
    g.lineTo(Math.cos(a) * d, Math.sin(a) * d)
  }
  g.closePath()
}

/** Pinta en un lienzo de S x S. */
export function paintCutout(g: G, S: number, kind: CutoutKind, seed: number) {
  const r = rng(seed * 97 + 5)
  const { base, tones, edge } = PAINT[kind]
  const R = S * 0.47
  g.clearRect(0, 0, S, S)
  g.save()
  g.translate(S / 2, S / 2)
  // El canto blanco del papel, corrido: el corte y la pintura no coinciden.
  g.fillStyle = edge
  outline(g, R, seed)
  g.fill()
  g.translate((r() - 0.5) * R * 0.05, (r() - 0.5) * R * 0.05)
  outline(g, R * 0.925, seed + 7)
  g.fillStyle = base
  g.fill()
  g.clip()
  const lean = -0.5 + r() * 0.5
  for (let i = 0; i < 120; i++) {
    const x = (r() * 2 - 1) * R, y = (r() * 2 - 1) * R
    dab(g, r, x, y, R * (0.35 + r() * 0.5), R * (0.06 + r() * 0.1), lean + (r() - 0.5) * 0.35, pick(r, tones), 0.4)
  }
  // Sombra rayada del lado de abajo, a pluma.
  g.strokeStyle = kind === 'big' ? '#3c4a6a' : kind === 'prize' || kind === 'now' ? '#5e4214' : '#0a1026'
  g.lineWidth = Math.max(1, S * 0.006)
  for (let i = 0; i < 17; i++) {
    const t = i / 16
    const a = 0.12 + t * 1.45
    const len = R * (0.1 + Math.sin(t * Math.PI) * 0.2) * (0.75 + r() * 0.4)
    const x = Math.cos(a) * R * 0.94, y = Math.sin(a) * R * 0.94
    g.globalAlpha = 0.35 + r() * 0.3
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x - len * 0.8, y - len * 0.55)
    g.stroke()
  }
  g.restore()
  g.globalAlpha = 1
}
