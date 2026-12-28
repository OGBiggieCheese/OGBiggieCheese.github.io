import { tr } from '../i18n'
import cattus from '../assets/proyectos/cattus.webp'
import cattus1 from '../assets/proyectos/cattus-1.webp'
import cattus2 from '../assets/proyectos/cattus-2.webp'
import cattus3 from '../assets/proyectos/cattus-3.webp'
import melodia1 from '../assets/proyectos/melodia-1.webp'
import melodia2 from '../assets/proyectos/melodia-2.webp'
import melodia3 from '../assets/proyectos/melodia-3.webp'

/** Sale de portfolioZZZ/src/data/projects.json (sin Airi, que es de terceros). */
export type Project = {
  id: string
  title: string
  kind: 'Web' | 'Videojuego' | 'Herramienta'
  role: string
  /** Lo que va entre **asteriscos** se ve en negrita. */
  body: string
  tags: string[]
  link?: { label: string; href: string }
  /** Ilustración para el panel. El objeto que lo acompaña está en components/Relic.tsx. */
  cover?: string
  /** Capturas del proyecto funcionando, para el panel. */
  shots?: string[]
  /** Un problema que costó resolver. */
  hard?: string
}

/** Cómo se lee cada tipo. */
export const kinds: Record<Project['kind'], string> = { Web: 'Web', Videojuego: tr('Videojuego', 'Game'), Herramienta: tr('Herramienta', 'Tool') }

export const projects: Project[] = [
  {
    id: 'kirei', title: 'Kirei', kind: 'Herramienta', role: tr('Desarrollo full stack', 'Full stack development'),
    body: tr('Galería local para Windows con IA: detección de personajes, búsqueda por descripción y detección de duplicados. Todo corre en tu PC. Es el proyecto mío que más me gusta.', 'Local gallery for Windows with AI: character detection, search by description and duplicate detection. Everything runs on your PC. It is my favorite of my own projects.'),
    tags: ['Python', 'FastAPI', 'React', 'SQLite'],
  },
  {
    id: 'cattus', title: 'Cattus Manga', kind: 'Web', role: tr('Desarrollo full stack | Proyecto personal', 'Full stack development | Personal project'),
    body: tr('Lector de **manga** web para PC y móvil. Reúne varias fuentes en una sola **biblioteca**, muestra los capítulos nuevos y recuerda por dónde ibas. También guarda tus estadísticas de lectura.', 'Web **manga** reader for desktop and mobile. It brings several sources into one **library**, shows new chapters and remembers where you left off. It also keeps your reading stats.'),
    hard: tr('Por detrás, un servidor propio conecta con las fuentes a través de **extensiones**, y un proxy filtra lo que el navegador puede pedirle. Todo se levanta con Docker.', 'Behind it, a self-hosted server reaches the sources through **extensions**, and a proxy filters what the browser can ask of it. It all runs on Docker.'),
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'Docker'], cover: cattus, shots: [cattus1, cattus2, cattus3],
    link: { label: tr('Ver el código', 'See the code'), href: 'https://github.com/OGBiggieCheese/CattusMangaV2' },
  },
  {
    id: 'yourfitcoach', title: 'YourFitCoach', kind: 'Web', role: tr('Desarrollo full stack', 'Full stack development'),
    body: tr('App de entrenamiento y nutrición: registra comidas con la base de Open Food Facts, ejercicios y tu progreso.', 'Training and nutrition app: it logs meals using the Open Food Facts database, workouts and your progress.'),
    tags: ['React', 'TypeScript', 'Supabase'],
    link: { label: tr('Abrir la app', 'Open the app'), href: 'https://yourfitcoach-six.vercel.app' },
  },
  {
    id: 'schemedraw', title: 'SchemeDraw', kind: 'Web', role: tr('Desarrollo full stack', 'Full stack development'),
    body: tr('Pizarra de dibujo estilo Excalidraw, con pestañas, autoguardado y colaboración en tiempo real.', 'Excalidraw-style drawing board, with tabs, autosave and real-time collaboration.'),
    tags: ['React', 'TypeScript', 'WebSocket', 'Node.js'],
  },
  {
    id: 'fruit-empire', title: 'Fruit Empire', kind: 'Videojuego', role: tr('Programación y diseño de juego', 'Programming and game design'),
    body: tr('Tycoon idle para Meta Horizon Worlds: cada jugador tiene un puesto de fruta que produce y vende solo, y se mejora con botones físicos.', 'Idle tycoon for Meta Horizon Worlds: each player has a fruit stand that produces and sells on its own, and is upgraded with physical buttons.'),
    tags: ['TypeScript', 'Horizon Worlds'],
  },
  {
    id: 'steala', title: 'StealA', kind: 'Videojuego', role: tr('Programación y diseño de juego', 'Programming and game design'),
    body: tr('Plantilla reutilizable para juegos tipo «Steal a ___» de Roblox: comprar en una cinta, generar dinero, robar a otros y proteger tu base.', 'Reusable template for Roblox “Steal a ___” games: buy from a conveyor belt, earn money, steal from others and protect your base.'),
    tags: ['Luau', 'Roblox'],
  },
  {
    id: 'makeyourcv', title: 'MakeYourCV', kind: 'Herramienta', role: tr('Desarrollo front-end', 'Front-end development'),
    body: tr('Creador de currículum gratis: 12 plantillas, varios CV a la vez y descarga en PDF. Todo en el navegador, sin cuentas ni servidores.', 'Free résumé builder: 12 templates, several résumés at once and PDF download. All in the browser, with no accounts or servers.'),
    tags: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    id: 'command-center', title: 'Command Center', kind: 'Herramienta', role: tr('Desarrollo de herramientas', 'Tool development'),
    body: tr('Panel para abrir tus proyectos con un clic: atajo global Ctrl+Alt+C, ícono en la bandeja de Windows y lanzador nativo.', 'Dashboard to open your projects with one click: global shortcut Ctrl+Alt+C, Windows tray icon and native launcher.'),
    tags: ['Node.js', 'C#', 'Windows'],
  },
  {
    id: 'melodia', title: 'Todavía hay Melodía', kind: 'Herramienta', role: tr('Desarrollo del addon', 'Addon development'),
    body: tr('Addon para Godot que compone música en tiempo real en 30 estilos. Cambia de intensidad según lo que pasa en el juego y exporta lo que suena a WAV o MIDI.', 'Godot addon that composes music in real time in 30 styles. It changes intensity with what happens in the game and exports what plays to WAV or MIDI.'),
    tags: ['Godot 4', 'GDScript', 'Audio'], cover: melodia1, shots: [melodia1, melodia2, melodia3],
  },
]
