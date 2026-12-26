import { tr } from '../i18n'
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
    id: 'inicio', at: 0, lane: 0, size: 'start', piece: 'trompo', kind: tr('El comienzo', 'The beginning'),
    title: tr('Primer juego', 'First game'), date: tr('En primaria', 'In primary school'),
    body: tr('Hace unos 9 años, en primaria, hice mi primer juego en Unity. Después pasé a la web.', 'About 9 years ago, in primary school, I made my first game in Unity. Then I moved on to the web.'),
    tags: ['Unity'],
  },
  {
    id: 'tecnica', at: 1, lane: 0, size: 'big', piece: 'computadora', kind: tr('Secundaria', 'High school'),
    title: tr('Técnico en computación', 'Computer technician'), date: '2019 – 2024', place: 'E.T. N.º 26 D.E. 6 «Confederación Suiza»',
    body: tr('La secundaria técnica, con especialidad en computación.', 'Technical high school, specialized in computing.'),
  },
  {
    id: 'talentotech', at: 2, lane: 0, size: 'small', piece: 'cuaderno', kind: tr('Curso', 'Course'),
    title: 'Web developer', date: '2021 – 2024', place: 'TalentoTech',
    body: tr('Tres años de formación en desarrollo web.', 'Three years of training in web development.'),
  },
  {
    id: 'cattus', at: 3, lane: 0, size: 'big', piece: 'tomo', kind: tr('Proyecto', 'Project'),
    title: 'Cattus Manga', date: '2024', place: 'ExpoSuiza 2024',
    body: tr('Un lector de manga para el navegador. La versión actual es compatible con las extensiones de Mihon.', 'A manga reader for the browser. The current version is compatible with Mihon extensions.'),
    tags: ['Next.js', 'React', 'TypeScript'], project: 'cattus',
  },
  {
    id: 'frontend', at: 4, lane: -1, size: 'big', piece: 'maletin', kind: tr('Trabajo', 'Work'),
    title: tr('Programador Frontend', 'Frontend Developer'), date: '01/2025 – 07/2026', place: tr('Bewise · Virtual', 'Bewise · Remote'),
    body: tr('Desarrollo y mantenimiento de aplicaciones web.', 'Development and maintenance of web applications.'),
  },
  {
    id: 'uba', at: 4, lane: 1, size: 'big', ongoing: true, piece: 'columnas', kind: tr('Universidad', 'University'),
    title: tr('Ingeniería Informática', 'Computer Engineering'), date: tr('2025 – hoy', '2025 – today'), place: tr('Universidad de Buenos Aires', 'University of Buenos Aires'),
    body: tr('La carrera de grado que estoy cursando.', 'The degree I\'m currently studying.'),
  },
  {
    id: 'clientes', at: 5, lane: -1, size: 'small', piece: 'carta', kind: tr('Trabajo', 'Work'),
    title: tr('Clientes del exterior', 'Clients abroad'), date: tr('España, Panamá y México', 'Spain, Panama and Mexico'),
    body: tr('Trabajé para clientes de España, Panamá y México. Con el de México, de manera independiente.', 'I worked for clients in Spain, Panama and Mexico. For the one in Mexico, as an independent contractor.'),
    tags: [tr('Remoto', 'Remote'), 'Freelance'],
  },
  {
    id: 'ibm', at: 5, lane: 1, size: 'small', piece: 'candado', kind: tr('Curso', 'Course'),
    title: 'Cybersecurity', date: '03/2025 – 11/2025', place: 'IBM Skillshare',
    body: tr('Curso de ciberseguridad.', 'Cybersecurity course.'),
  },
  {
    id: 'slapjam', at: 5.5, lane: 0, size: 'prize', piece: 'cronometro', kind: 'Game jam',
    title: 'Slapjam #2', date: tr('1.er puesto, 2026', '1st place, 2026'),
    body: tr('Primer puesto, en equipo con Claude: un juego armado de punta a punta durante la jam. El tema era Speed.', 'First place, teamed up with Claude: a game built from start to finish during the jam. The theme was Speed.'),
  },
  {
    id: 'undef', at: 6, lane: 1, size: 'big', ongoing: true, piece: 'yelmo', kind: tr('Universidad', 'University'),
    title: tr('Lic. en Ciberdefensa', 'Cyber Defense degree'), date: tr('2026 – hoy', '2026 – today'), place: tr('Universidad de la Defensa Nacional', 'National Defense University, Argentina'),
    body: tr('Mi segunda carrera, en paralelo con Informática.', 'My second degree, alongside Computer Engineering.'),
  },
  {
    id: 'qa', at: 6, lane: -1, size: 'small', piece: 'lupa', kind: tr('Trabajo', 'Work'),
    title: tr('Analista QA', 'QA Analyst'), date: '02/2026 – 05/2026', place: tr('Bewise · Virtual', 'Bewise · Remote'),
    body: tr('En la misma empresa sumé el rol de analista de calidad.', 'At the same company, I also took on the role of quality analyst.'),
  },
  {
    id: 'operativo', at: 7, lane: -1, size: 'small', piece: 'abaco', kind: tr('Trabajo', 'Work'),
    title: tr('Analista Operativo', 'Operations Analyst'), date: '05/2026 – 07/2026', place: tr('Bewise · Virtual', 'Bewise · Remote'),
    body: tr('Mi último rol en Bewise.', 'My last role at Bewise.'),
  },
  {
    id: 'gamejam', at: 6.75, lane: 0, size: 'prize', piece: 'yunque', kind: 'Game jam',
    title: 'GameJam Argentina', date: tr('1.er puesto, invierno 2026', '1st place, winter 2026'),
    body: tr('Primer puesto con un juego hecho desde cero en pocos días. El tema era craftear.', 'First place with a game made from scratch in a few days. The theme was crafting.'),
  },
  {
    id: 'hoy', at: 8, lane: 0, size: 'now', piece: 'corazon', kind: tr('Próximo capítulo', 'Next chapter'),
    title: tr('Hoy', 'Today'), date: tr('Disponible', 'Available'),
    body: tr('Estoy aprendiendo cloud y DevOps, y busco un puesto full-time como desarrollador full stack.', 'I\'m learning cloud and DevOps, and looking for a full-time position as a full stack developer.'),
    tags: [tr('Remoto', 'Remote'), 'Full-time', 'Freelance'],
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
  { at: -1, label: tr('Inicio', 'Start') },
  { at: 0.58, label: '2019' },
  { at: 1.58, label: '2021' },
  { at: 2.58, label: '2024' },
  { at: 3.58, label: '2025' },
  { at: 5.24, label: '2026' },
  { at: 7.5, label: tr('Hoy', 'Today') },
]
export const yearAt = (at: number) => years.reduce((best, y, i) => (y.at <= at ? i : best), 0)
