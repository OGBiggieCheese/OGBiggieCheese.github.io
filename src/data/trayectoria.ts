import type { IconName } from '../components/Icon'

/** Un hito del camino. Fechas y puestos salen del CV (public/cv-manuel-casimiro.pdf). */
export type Stop = {
  id: string
  /** Columna en el tiempo y carril: -1 trabajo, 0 centro, 1 estudios. */
  at: number
  lane: -1 | 0 | 1
  size: 'start' | 'big' | 'small'
  icon: IconName
  kind: string
  title: string
  date: string
  place?: string
  body: string
  tags?: string[]
}

/** En orden: así se recorren con las flechas. */
export const stops: Stop[] = [
  {
    id: 'inicio', at: 0, lane: 0, size: 'start', icon: 'game', kind: 'El comienzo',
    title: 'Primer juego', date: 'En primaria',
    body: 'Hace unos 9 años, en primaria, hice mi primer juego en Unity. Después pasé a la web.',
    tags: ['Unity'],
  },
  {
    id: 'tecnica', at: 1, lane: 0, size: 'big', icon: 'chip', kind: 'Secundaria',
    title: 'Técnico en computación', date: '2019 – 2024', place: 'E.T. N.º 26 D.E. 6 «Confederación Suiza»',
    body: 'La secundaria técnica, de enero de 2019 a diciembre de 2024.',
  },
  {
    id: 'talentotech', at: 2, lane: 0, size: 'small', icon: 'code', kind: 'Curso',
    title: 'Web developer', date: '2021 – 2024', place: 'TalentoTech',
    body: 'Tres años de desarrollo web, de abril de 2021 a octubre de 2024.',
  },
  {
    id: 'cattus', at: 3, lane: 0, size: 'big', icon: 'book', kind: 'Proyecto',
    title: 'Cattus Manga', date: '2024', place: 'ExpoSuiza 2024',
    body: 'Un lector de manga para el navegador. La versión actual es compatible con las extensiones de Mihon.',
    tags: ['Next.js', 'React', 'TypeScript'],
  },
  {
    id: 'frontend', at: 4, lane: -1, size: 'big', icon: 'work', kind: 'Trabajo',
    title: 'Programador Frontend', date: '01/2025 – 07/2026', place: 'Bewise · Virtual',
    body: 'Desarrollo y mantenimiento de aplicaciones web, de enero de 2025 a julio de 2026.',
  },
  {
    id: 'uba', at: 4, lane: 1, size: 'big', icon: 'school', kind: 'Universidad',
    title: 'Ingeniería Informática', date: '2025 – hoy', place: 'Universidad de Buenos Aires',
    body: 'La carrera de grado que curso desde enero de 2025.',
  },
  {
    id: 'clientes', at: 5, lane: -1, size: 'small', icon: 'globe', kind: 'Trabajo',
    title: 'Clientes de afuera', date: 'España, Panamá y México',
    body: 'Trabajé para clientes de España, Panamá y México. Con el de México, de manera independiente.',
    tags: ['Remoto', 'Freelance'],
  },
  {
    id: 'ibm', at: 5, lane: 1, size: 'small', icon: 'shield', kind: 'Curso',
    title: 'Cybersecurity', date: '03/2025 – 11/2025', place: 'IBM Skillshare',
    body: 'Curso de ciberseguridad, de marzo a noviembre de 2025.',
  },
  {
    id: 'slapjam', at: 5.5, lane: 0, size: 'small', icon: 'trophy', kind: 'Game jam',
    title: 'Slapjam #2', date: '1.er puesto, 2026',
    body: 'Primer puesto, en equipo con Claude: un juego armado de punta a punta durante la jam. El tema era Speed.',
  },
  {
    id: 'undef', at: 6, lane: 1, size: 'big', icon: 'shield', kind: 'Universidad',
    title: 'Lic. en Ciberdefensa', date: '2026 – hoy', place: 'Universidad de la Defensa Nacional',
    body: 'Segunda carrera, en paralelo con Informática, desde enero de 2026.',
  },
  {
    id: 'qa', at: 6, lane: -1, size: 'small', icon: 'search', kind: 'Trabajo',
    title: 'Analista QA', date: '02/2026 – 05/2026', place: 'Bewise · Virtual',
    body: 'En la misma empresa sumé el rol de analista de calidad.',
  },
  {
    id: 'operativo', at: 7, lane: -1, size: 'small', icon: 'chart', kind: 'Trabajo',
    title: 'Analista Operativo', date: '05/2026 – 07/2026', place: 'Bewise · Virtual',
    body: 'Mi último rol en Bewise.',
  },
  {
    id: 'gamejam', at: 6.75, lane: 0, size: 'small', icon: 'trophy', kind: 'Game jam',
    title: 'GameJam Argentina', date: '1.er puesto, invierno 2026',
    body: 'Primer puesto con un juego hecho desde cero en pocos días. El tema era craftear.',
  },
  {
    id: 'hoy', at: 8, lane: 0, size: 'start', icon: 'habilidades', kind: 'Próximo capítulo',
    title: 'Hoy', date: 'Disponible',
    body: 'Estoy aprendiendo cloud y DevOps, y busco un puesto full-time como desarrollador full stack.',
    tags: ['Remoto', 'Full-time', 'Freelance'],
  },
]

/** Tramos del camino, como puntos [columna, carril]. */
export const paths: [number, number][][] = [
  [[0, 0], [3, 0]],
  [[3, 0], [4, -1], [7, -1], [8, 0]],
  [[3, 0], [8, 0]],
  [[3, 0], [4, 1], [7, 1], [8, 0]],
]
