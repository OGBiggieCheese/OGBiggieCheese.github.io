import { tr } from '../i18n'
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
  kicker: tr('Quién soy', 'Who I am'),
  title: tr('Sobre mí', 'About me'),
  body: tr('¡Hola! Soy Manuel. Hace unos 9 años, en primaria, hice mi primer juego en Unity. Después pasé a la web. Hoy trabajo con MERN y MEAN, y para videojuegos uso Godot. Busco un puesto full-time como desarrollador full stack.', 'Hi! I\'m Manuel. About 9 years ago, in primary school, I made my first game in Unity. Then I moved on to the web. Today I work with MERN and MEAN, and I use Godot for games. I\'m looking for a full-time position as a full stack developer.'),
  tags: [tr('Remoto', 'Remote'), 'Full-time', 'Freelance'],
}

/** Los edificios del mapa. */
export const places: (Note & { id: BuildingId })[] = [
  {
    id: 'catedral',
    kicker: tr('Especialidad', 'Specialty'),
    title: 'Full stack',
    body: tr('Hago webs completas con MERN y MEAN: la interfaz, la API y la base de datos.', 'I build complete websites with MERN and MEAN: the interface, the API and the database.'),
    tags: ['React', 'Angular', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
  },
  {
    id: 'mansion',
    kicker: tr('Donde empezó todo', 'Where it all began'),
    title: tr('Videojuegos', 'Games'),
    body: tr('Mi primer juego fue en Unity, en primaria. Hoy los hago en Godot, y llevo el 3D a la web con Three.js.', 'I made my first game in Unity, in primary school. Today I make them in Godot, and I bring 3D to the web with Three.js.'),
    tags: ['Godot 4', 'GDScript', 'Three.js', 'React Three Fiber'],
  },
  {
    id: 'reloj',
    kicker: tr('En curso', 'In progress'),
    title: tr('Estudios', 'Studies'),
    body: tr('Estudio Ingeniería Informática en la UBA y Ciberdefensa en la UNDEF.', 'I\'m studying Computer Engineering at UBA and Cyber Defense at UNDEF, two public universities in Argentina.'),
  },
  {
    id: 'castillo',
    kicker: tr('Próximo caso', 'Next case'),
    title: tr('Cloud y DevOps', 'Cloud and DevOps'),
    body: tr('Es lo que estoy aprendiendo ahora.', 'It\'s what I\'m learning right now.'),
  },
  {
    id: 'observatorio',
    kicker: tr('Mesa de dibujo', 'Drawing board'),
    title: tr('Diseño', 'Design'),
    body: tr('Dibujo las pantallas en Figma y las maqueto a mano, con HTML y SCSS.', 'I draw the screens in Figma and build them by hand, with HTML and SCSS.'),
    tags: ['Figma', 'HTML', 'CSS / SCSS'],
  },
]

export const featured: (Note & { cover: string; /** Fondo, si la portada es un logo y no una ilustración. */ emblem?: string })[] = [
  {
    id: 'kirei',
    kicker: tr('Mi favorito', 'My favorite'),
    title: 'Kirei',
    body: tr('Galería local para Windows con IA: detección de personajes, búsqueda por descripción y detección de duplicados. Todo corre en tu PC.', 'Local gallery for Windows with AI: character detection, search by description and duplicate detection. Everything runs on your PC.'),
    tags: ['Python', 'FastAPI', 'React', 'SQLite'],
    cover: kirei,
    emblem: 'linear-gradient(#33355a, #393b5c 24%, #2b2d49 62%, #1d1f33)',
  },
  {
    id: 'cattus',
    kicker: tr('Proyecto web', 'Web project'),
    title: 'Cattus Manga',
    body: tr('Lector de manga para el navegador, compatible con las extensiones de Mihon. Biblioteca, novedades y tu progreso en PC y móvil.', 'Manga reader for the browser, compatible with Mihon extensions. Library, new releases and your progress on PC and mobile.'),
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind'],
    link: { label: tr('Ver el código', 'See the code'), href: 'https://github.com/OGBiggieCheese/CattusMangaV2' },
    cover: cattus,
  },
  {
    id: 'yourfitcoach',
    kicker: tr('Proyecto web', 'Web project'),
    title: 'YourFitCoach',
    body: tr('App de entrenamiento y nutrición: registra comidas con la base de Open Food Facts, ejercicios y tu progreso.', 'Training and nutrition app: it logs meals using the Open Food Facts database, workouts and your progress.'),
    tags: ['React', 'TypeScript', 'Supabase'],
    link: { label: tr('Abrir la app', 'Open the app'), href: 'https://yourfitcoach-six.vercel.app' },
    cover: yourfitcoach,
    emblem: '#2e9066',
  },
]

/** Los podios. Cada uno tiene su losa en scene/stone.ts; `carving` cuenta qué está tallado. */
export const awards: { id: StoneId; place: 1 | 2; title: string; detail: string; carving: string }[] = [
  { id: 'slapjam', place: 1, title: 'Slapjam #2', detail: tr('Tema: Speed\n2026, en equipo con Claude', 'Theme: Speed\n2026, teamed up with Claude'), carving: tr('un ave en picada', 'a bird diving') },
  { id: 'gamejam', place: 1, title: 'GameJam Argentina', detail: tr('Tema: craftear\nInvierno 2026', 'Theme: crafting\nWinter 2026'), carving: tr('un martillo sobre el yunque, delante del Sol de Mayo', 'a hammer on the anvil, in front of the Sun of May') },
  { id: 'carrot', place: 2, title: 'Carrot Game Engine', detail: tr('Tema: vos o yo', 'Theme: you or me'), carving: tr('dos perfiles enfrentados por una zanahoria', 'two profiles facing off over a carrot') },
]

/** Datos de la tarjeta. Proyectos y tecnologías salen de portfolioZZZ/src/data. */
export const stats = { years: 9, projects: 13, tech: skills.flatMap((s) => s.tags).length }
