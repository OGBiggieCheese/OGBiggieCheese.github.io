import type { PieceName } from '../components/Piece'

/** Un hito del camino. Fechas y puestos salen del CV (public/cv-manuel-casimiro.pdf). */
export type Stop = {
  id: string
  /** Columna en el tiempo y carril: -1 trabajo, 0 centro, 1 estudios. */
  at: number
  lane: -1 | 0 | 1
  /** `prize`: un primer puesto. `now`: el corazón de la flor. */
  size: 'start' | 'big' | 'small' | 'prize' | 'now'
  /** Sigue en curso. */
  ongoing?: boolean
  piece: PieceName
  kind: string
  title: string
  date: string
  place?: string
  body: string
  tags?: string[]
  /** También está en la sección Proyectos. */
  /** Su id en proyectos.ts. */
  project?: string
}

/** En orden: así se recorren con las flechas. */
export const stops: Stop[] = [
  {
    id: 'inicio', at: 0, lane: 0, size: 'start', piece: 'trompo', kind: 'El comienzo',
    title: 'Primer juego', date: 'En primaria',
    body: 'Hace unos 9 años, en primaria, hice mi primer juego en Unity. Después pasé a la web.',
    tags: ['Unity'],
  },
  {
    id: 'tecnica', at: 1, lane: 0, size: 'big', piece: 'computadora', kind: 'Secundaria',
    title: 'Técnico en computación', date: '2019 – 2024', place: 'E.T. N.º 26 D.E. 6 «Confederación Suiza»',
    body: 'La secundaria técnica, con especialidad en computación.',
  },
  {
    id: 'talentotech', at: 2, lane: 0, size: 'small', piece: 'cuaderno', kind: 'Curso',
    title: 'Web developer', date: '2021 – 2024', place: 'TalentoTech',
    body: 'Tres años de formación en desarrollo web.',
  },
  {
    id: 'cattus', at: 3, lane: 0, size: 'big', piece: 'tomo', kind: 'Proyecto',
    title: 'Cattus Manga', date: '2024', place: 'ExpoSuiza 2024',
    body: 'Un lector de manga para el navegador. La versión actual es compatible con las extensiones de Mihon.',
    tags: ['Next.js', 'React', 'TypeScript'], project: 'cattus',
  },
  {
    id: 'frontend', at: 4, lane: -1, size: 'big', piece: 'maletin', kind: 'Trabajo',
    title: 'Programador Frontend', date: '01/2025 – 07/2026', place: 'Bewise · Virtual',
    body: 'Desarrollo y mantenimiento de aplicaciones web.',
  },
  {
    id: 'uba', at: 4, lane: 1, size: 'big', ongoing: true, piece: 'columnas', kind: 'Universidad',
    title: 'Ingeniería Informática', date: '2025 – hoy', place: 'Universidad de Buenos Aires',
    body: 'La carrera de grado que estoy cursando.',
  },
  {
    id: 'clientes', at: 5, lane: -1, size: 'small', piece: 'carta', kind: 'Trabajo',
    title: 'Clientes del exterior', date: 'España, Panamá y México',
    body: 'Trabajé para clientes de España, Panamá y México. Con el de México, de manera independiente.',
    tags: ['Remoto', 'Freelance'],
  },
  {
    id: 'ibm', at: 5, lane: 1, size: 'small', piece: 'candado', kind: 'Curso',
    title: 'Cybersecurity', date: '03/2025 – 11/2025', place: 'IBM Skillshare',
    body: 'Curso de ciberseguridad.',
  },
  {
    id: 'slapjam', at: 5.5, lane: 0, size: 'prize', piece: 'cronometro', kind: 'Game jam',
    title: 'Slapjam #2', date: '1.er puesto, 2026',
    body: 'Primer puesto, en equipo con Claude: un juego armado de punta a punta durante la jam. El tema era Speed.',
  },
  {
    id: 'undef', at: 6, lane: 1, size: 'big', ongoing: true, piece: 'yelmo', kind: 'Universidad',
    title: 'Lic. en Ciberdefensa', date: '2026 – hoy', place: 'Universidad de la Defensa Nacional',
    body: 'Mi segunda carrera, en paralelo con Informática.',
  },
  {
    id: 'qa', at: 6, lane: -1, size: 'small', piece: 'lupa', kind: 'Trabajo',
    title: 'Analista QA', date: '02/2026 – 05/2026', place: 'Bewise · Virtual',
    body: 'En la misma empresa sumé el rol de analista de calidad.',
  },
  {
    id: 'operativo', at: 7, lane: -1, size: 'small', piece: 'abaco', kind: 'Trabajo',
    title: 'Analista Operativo', date: '05/2026 – 07/2026', place: 'Bewise · Virtual',
    body: 'Mi último rol en Bewise.',
  },
  {
    id: 'gamejam', at: 6.75, lane: 0, size: 'prize', piece: 'yunque', kind: 'Game jam',
    title: 'GameJam Argentina', date: '1.er puesto, invierno 2026',
    body: 'Primer puesto con un juego hecho desde cero en pocos días. El tema era craftear.',
  },
  {
    id: 'hoy', at: 8, lane: 0, size: 'now', piece: 'corazon', kind: 'Próximo capítulo',
    title: 'Hoy', date: 'Disponible',
    body: 'Estoy aprendiendo cloud y DevOps, y busco un puesto full-time como desarrollador full stack.',
    tags: ['Remoto', 'Full-time', 'Freelance'],
  },
]

type Point = [at: number, lane: number]
/** Tramos del camino: un punto de partida y después rectas (un punto) o curvas (tres, como en SVG). */
export const paths: { from: Point; legs: Point[][] }[] = [
  { from: [0, 0], legs: [[[3, 0]]] },
  { from: [3, 0], legs: [[[3.5, 0], [3.5, -1], [4, -1]], [[7, -1]], [[7.5, -1], [7.72, -0.55], [8, 0]]] },
  { from: [3, 0], legs: [[[8, 0]]] },
  { from: [3, 0], legs: [[[3.5, 0], [3.5, 1], [4, 1]], [[6.4, 1]], [[7.2, 1], [7.65, 0.6], [8, 0]]] },
]

/** Dónde empieza cada año. */
export const years: { at: number; label: string }[] = [
  { at: -1, label: 'Inicio' },
  { at: 0.58, label: '2019' },
  { at: 1.58, label: '2021' },
  { at: 2.58, label: '2024' },
  { at: 3.58, label: '2025' },
  { at: 5.24, label: '2026' },
  { at: 7.5, label: 'Hoy' },
]
export const yearAt = (at: number) => years.reduce((best, y, i) => (y.at <= at ? i : best), 0)
