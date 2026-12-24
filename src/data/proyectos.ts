import type { IconName } from '../components/Icon'
import kirei from '../assets/proyectos/kirei.webp'
import cattus from '../assets/proyectos/cattus.webp'
import yourfitcoach from '../assets/perfil/yourfitcoach.webp'

/** Sale de portfolioZZZ/src/data/projects.json (sin Airi, que es de terceros). */
export type Project = {
  id: string
  title: string
  kind: 'Web' | 'Videojuego' | 'Herramienta'
  role: string
  body: string
  tags: string[]
  link?: { label: string; href: string }
  /** Portada; si no hay, va el emblema en relieve. */
  cover?: string
  emblem?: IconName
}

export const projects: Project[] = [
  {
    id: 'kirei', title: 'Kirei', kind: 'Herramienta', role: 'Desarrollo full stack',
    body: 'Galería local para Windows con IA: detección de personajes, búsqueda por descripción y detección de duplicados. Todo corre en tu PC. Es el proyecto mío que más me gusta.',
    tags: ['Python', 'FastAPI', 'React', 'SQLite'], cover: kirei,
  },
  {
    id: 'cattus', title: 'Cattus Manga', kind: 'Web', role: 'Desarrollo full stack',
    body: 'Lector de manga para el navegador, compatible con las extensiones de Mihon. Biblioteca, novedades, lector en cascada o página a página, y tu progreso en PC y móvil.',
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind'], cover: cattus,
    link: { label: 'Ver el código', href: 'https://github.com/OGBiggieCheese/CattusMangaV2' },
  },
  {
    id: 'yourfitcoach', title: 'YourFitCoach', kind: 'Web', role: 'Desarrollo full stack',
    body: 'App de entrenamiento y nutrición: registra comidas con la base de Open Food Facts, ejercicios y tu progreso.',
    tags: ['React', 'TypeScript', 'Supabase'], cover: yourfitcoach,
    link: { label: 'Abrir la app', href: 'https://yourfitcoach-six.vercel.app' },
  },
  {
    id: 'schemedraw', title: 'SchemeDraw', kind: 'Web', role: 'Desarrollo full stack',
    body: 'Pizarra de dibujo estilo Excalidraw, con pestañas, autoguardado y colaboración en tiempo real.',
    tags: ['React', 'TypeScript', 'WebSocket', 'Node.js'], emblem: 'pen',
  },
  {
    id: 'fruit-empire', title: 'Fruit Empire', kind: 'Videojuego', role: 'Programación y diseño de juego',
    body: 'Tycoon idle para Meta Horizon Worlds: cada jugador tiene un puesto de fruta que produce y vende solo, y se mejora con botones físicos.',
    tags: ['TypeScript', 'Horizon Worlds'], emblem: 'fruit',
  },
  {
    id: 'steala', title: 'StealA', kind: 'Videojuego', role: 'Programación y diseño de juego',
    body: 'Plantilla reutilizable para juegos tipo «Steal a ___» de Roblox: comprar en una cinta, generar dinero, robar a otros y proteger tu base.',
    tags: ['Luau', 'Roblox'], emblem: 'loot',
  },
  {
    id: 'makeyourcv', title: 'MakeYourCV', kind: 'Herramienta', role: 'Desarrollo front-end',
    body: 'Creador de currículum gratis: 12 plantillas, varios CV a la vez y descarga en PDF. Todo en el navegador, sin cuentas ni servidores.',
    tags: ['HTML', 'CSS', 'JavaScript'], emblem: 'cv',
  },
  {
    id: 'command-center', title: 'Command Center', kind: 'Herramienta', role: 'Desarrollo de herramientas',
    body: 'Panel para abrir tus proyectos con un clic: atajo global Ctrl+Alt+C, ícono en la bandeja de Windows y lanzador nativo.',
    tags: ['Node.js', 'C#', 'Windows'], emblem: 'dial',
  },
]
