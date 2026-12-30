import { tr } from '../i18n'
import cattus from '../assets/proyectos/cattus.webp'
import cattus1 from '../assets/proyectos/cattus-1.webp'
import cattus2 from '../assets/proyectos/cattus-2.webp'
import cattus3 from '../assets/proyectos/cattus-3.webp'
import melodia1 from '../assets/proyectos/melodia-1.webp'
import melodia2 from '../assets/proyectos/melodia-2.webp'
import melodia3 from '../assets/proyectos/melodia-3.webp'
import music1 from '../assets/proyectos/musicplayer-1.webp'
import music2 from '../assets/proyectos/musicplayer-2.webp'
import music3 from '../assets/proyectos/musicplayer-3.webp'
import music4 from '../assets/proyectos/musicplayer-4.webp'
import slash1 from '../assets/proyectos/speed-slash-1.webp'
import slash2 from '../assets/proyectos/speed-slash-2.webp'
import paloma1 from '../assets/proyectos/paloma-1.webp'
import paloma2 from '../assets/proyectos/paloma-2.webp'
import paloma3 from '../assets/proyectos/paloma-3.webp'
import blanket1 from '../assets/proyectos/under-the-blanket-1.webp'
import blanket2 from '../assets/proyectos/under-the-blanket-2.webp'
import hinchas1 from '../assets/proyectos/hinchas-1.webp'
import hinchas2 from '../assets/proyectos/hinchas-2.webp'
import hinchas3 from '../assets/proyectos/hinchas-3.webp'
import castle1 from '../assets/proyectos/castle-1.webp'
import castle2 from '../assets/proyectos/castle-2.webp'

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
  {
    id: 'musicplayer', title: 'MusicPlayer', kind: 'Herramienta', role: tr('Desarrollo full stack | Proyecto personal', 'Full stack development | Personal project'),
    body: tr('Un reproductor de escritorio para escuchar **YouTube Music** sin tener el navegador abierto. Pude lograr que se muestre la **letra** mientras suena una canción. También deja bajar canciones para cuando no hay internet y lleva la cuenta de lo que más escuchás, así es más fácil encontrar canciones que te puedan llegar a gustar.', 'A desktop player to listen to **YouTube Music** without keeping the browser open. I managed to show the **lyrics** while a song plays. It also lets you download songs for when there is no internet and keeps track of what you listen to most, so it is easier to find songs you might like.'),
    tags: ['Tauri', 'Rust', 'React', 'TypeScript'], cover: music1, shots: [music1, music2, music3, music4],
  },
  {
    id: 'speed-slash', title: 'Speed Slash', kind: 'Videojuego', role: tr('Slapjam #2 | 1.er puesto', 'Slapjam #2 | 1st place'),
    body: tr('Acción al ritmo de la música: cortás enemigos al compás y **la velocidad es tu vida**, si llega a cero perdés. Cualquier MP3 tuyo se convierte en un nivel. El tema era Speed y lo armé en equipo con Claude.', 'Rhythm action: you slash enemies on the beat and **speed is your life**, at zero you die. Any MP3 of yours becomes a level. The theme was Speed and I built it teamed up with Claude.'),
    tags: ['Godot 4', 'GDScript'], cover: slash1, shots: [slash1, slash2],
  },
  {
    id: 'paloma-retoma', title: 'Paloma Retoma', kind: 'Videojuego', role: tr('Ziva Game Jam | 1.er puesto', 'Ziva Game Jam | 1st place'),
    body: tr('Juego 3D low-poly en el que sos **una paloma** en una plaza de Buenos Aires: caminás, volás, juntás migas y armás tu bandada. Se juega en el navegador, en PC y en el celular. Hecho en equipo.', 'Low-poly 3D game where you are **a pigeon** in a Buenos Aires square: walk, fly, collect crumbs and build your flock. Playable in the browser, on desktop and mobile. Made as a team.'),
    tags: ['Godot 4', 'GDScript', '3D', 'Web'], cover: paloma1, shots: [paloma1, paloma2, paloma3],
    link: { label: tr('Jugar', 'Play'), href: 'https://bissauli.github.io/Paloma-Retoma/' },
  },
  {
    id: 'under-the-blanket', title: 'Under the Blanket', kind: 'Videojuego', role: tr('Slapjam #3 | 4.º puesto', 'Slapjam #3 | 4th place'),
    body: tr('Terror de **un solo botón**: lo mantenés para esconderte bajo la manta y lo soltás para mirar. A medida que avanza la noche, mirar y esconderse cuestan distinto. Hay que aguantar hasta las 6.', '**One-button** horror: hold to hide under the blanket, let go to look. As the night goes on, looking and hiding cost you differently. Survive until 6 AM.'),
    tags: ['Godot 4', 'GDScript', '3D'], cover: blanket1, shots: [blanket1, blanket2],
  },
  {
    id: 'hinchas', title: '100 mil hinchas', kind: 'Videojuego', role: tr('Game Jam BA 2026 | Finalista', 'Game Jam BA 2026 | Finalist'),
    body: tr('Elegís un equipo, salís a juntar **hinchada** por el barrio y alentás desde la tribuna con bombo, banderas y cantos para dar vuelta el partido. Todo en un mapa de Buenos Aires. Hecho en equipo.', 'Pick a club, gather **supporters** around the neighbourhood and cheer from the stands with drums, flags and chants to turn the match around. All set on a map of Buenos Aires. Made as a team.'),
    tags: ['Godot 4', 'GDScript', '2D'], cover: hinchas1, shots: [hinchas1, hinchas2, hinchas3],
  },
  {
    id: 'castle-now', title: 'I Want That Castle Now!', kind: 'Videojuego', role: tr('Slapjam #1 | 14.º puesto', 'Slapjam #1 | 14th place'),
    body: tr('Estrategia vertical para celular: construís tu base, elegís mejoras y **tu ejército avanza solo** hasta el castillo rival. Con humanos y elfos, hechizos y sabotajes. Hecho en dupla.', 'Vertical strategy for mobile: build your base, draft upgrades and **your army marches on its own** to the rival castle. Humans and elves, spells and sabotage. Made as a duo.'),
    tags: ['Godot 4', 'GDScript', 'Mobile'], cover: castle1, shots: [castle1, castle2],
  },
]
