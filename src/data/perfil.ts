import { skills } from './habilidades'
import kirei from '../assets/perfil/kirei.webp'
import cattus from '../assets/perfil/cattus.webp'
import yourfitcoach from '../assets/perfil/yourfitcoach.webp'
import type { BuildingId } from '../scene/buildings'
import type { StoneId } from '../scene/stone'

/** Lo que se lee en el expediente: el "sobre mí", un lugar del mapa o un proyecto. */
export type Note = {
  id: string
  kicker: string
  title: string
  body: string
  tags?: string[]
  link?: { label: string; href: string }
}

export const about: Note = {
  id: 'about',
  kicker: 'Quién soy',
  title: 'Sobre mí',
  body: '¡Hola! Soy Manuel. Hace unos 9 años, en primaria, hice mi primer juego en Unity. Después pasé a la web. Hoy trabajo con MERN y MEAN, y para videojuegos uso Godot. Busco un puesto full-time como desarrollador full stack.',
  tags: ['Remoto', 'Full-time', 'Freelance'],
}

/** Los edificios del mapa. */
export const places: (Note & { id: BuildingId })[] = [
  {
    id: 'catedral',
    kicker: 'Especialidad',
    title: 'Full stack',
    body: 'Hago webs completas con MERN y MEAN: la interfaz, la API y la base de datos.',
    tags: ['React', 'Angular', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
  },
  {
    id: 'mansion',
    kicker: 'Donde empezó todo',
    title: 'Videojuegos',
    body: 'Mi primer juego fue en Unity, en primaria. Hoy los hago en Godot, y llevo el 3D a la web con Three.js.',
    tags: ['Godot 4', 'GDScript', 'Three.js', 'React Three Fiber'],
  },
  {
    id: 'reloj',
    kicker: 'En curso',
    title: 'Estudios',
    body: 'Estudio Ingeniería Informática en la UBA y Ciberdefensa en la UNDEF.',
  },
  {
    id: 'castillo',
    kicker: 'Próximo caso',
    title: 'Cloud y DevOps',
    body: 'Es lo que estoy aprendiendo ahora.',
  },
  {
    id: 'observatorio',
    kicker: 'Mesa de dibujo',
    title: 'Diseño',
    body: 'Dibujo las pantallas en Figma y las maqueto a mano, con HTML y SCSS.',
    tags: ['Figma', 'HTML', 'CSS / SCSS'],
  },
]

export const featured: (Note & { cover: string; /** Fondo, si la portada es un logo y no una ilustración. */ emblem?: string })[] = [
  {
    id: 'kirei',
    kicker: 'Mi favorito',
    title: 'Kirei',
    body: 'Galería local para Windows con IA: detección de personajes, búsqueda por descripción y detección de duplicados. Todo corre en tu PC.',
    tags: ['Python', 'FastAPI', 'React', 'SQLite'],
    cover: kirei,
    emblem: 'linear-gradient(#33355a, #393b5c 24%, #2b2d49 62%, #1d1f33)',
  },
  {
    id: 'cattus',
    kicker: 'Proyecto web',
    title: 'Cattus Manga',
    body: 'Lector de manga para el navegador, compatible con las extensiones de Mihon. Biblioteca, novedades y tu progreso en PC y móvil.',
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind'],
    link: { label: 'Ver el código', href: 'https://github.com/OGBiggieCheese/CattusMangaV2' },
    cover: cattus,
  },
  {
    id: 'yourfitcoach',
    kicker: 'Proyecto web',
    title: 'YourFitCoach',
    body: 'App de entrenamiento y nutrición: registra comidas con la base de Open Food Facts, ejercicios y tu progreso.',
    tags: ['React', 'TypeScript', 'Supabase'],
    link: { label: 'Abrir la app', href: 'https://yourfitcoach-six.vercel.app' },
    cover: yourfitcoach,
    emblem: '#2e9066',
  },
]

/** Los podios. Cada uno tiene su losa en scene/stone.ts; `carving` cuenta qué está tallado. */
export const awards: { id: StoneId; place: 1 | 2; title: string; detail: string; carving: string }[] = [
  { id: 'slapjam', place: 1, title: 'Slapjam #2', detail: 'Tema: Speed\n2026, en equipo con Claude', carving: 'un ave en picada' },
  { id: 'gamejam', place: 1, title: 'GameJam Argentina', detail: 'Tema: craftear\nInvierno 2026', carving: 'un martillo sobre el yunque, delante del Sol de Mayo' },
  { id: 'carrot', place: 2, title: 'Carrot Game Engine', detail: 'Tema: vos o yo', carving: 'dos perfiles enfrentados por una zanahoria' },
]

/** Datos de la tarjeta. Proyectos y tecnologías salen de portfolioZZZ/src/data. */
export const stats = { years: 9, projects: 8, tech: skills.flatMap((s) => s.tags).length }
