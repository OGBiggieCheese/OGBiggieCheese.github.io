import { tr } from '../i18n'
import type { PieceName } from '../components/Piece'
import { projects } from './proyectos'

/** `id` es también el nombre de su objeto pintado. */
export type Skill = { id: PieceName; title: string; kind: string; body: string; tags: string[] }

/** Las siete del arco, de izquierda a derecha (Lenguajes une frontend y backend), y las dos placas de abajo. */
export const skills: Skill[] = [
  {
    id: 'interfaces', title: 'Interfaces', kind: 'Frontend',
    body: tr('Trabajo con React en MERN y con Angular en MEAN.', 'I work with React in MERN and with Angular in MEAN.'),
    tags: ['React', 'Next.js', 'Angular'],
  },
  {
    id: 'maquetado', title: tr('Maquetado', 'Layout'), kind: 'Frontend',
    body: tr('HTML y SCSS a mano, y Vite para compilar. Este portfolio está hecho así.', 'Hand-written HTML and SCSS, with Vite as the build tool. This portfolio is made that way.'),
    tags: ['HTML', 'CSS / SCSS', 'Tailwind', 'Vite'],
  },
  {
    id: 'lenguajes', title: tr('Lenguajes', 'Languages'), kind: tr('Frontend y backend', 'Frontend and backend'),
    body: tr('TypeScript es el que más se repite en mis proyectos, tanto en la web como en los juegos. Python lo uso en Kirei.', 'TypeScript is the one I use most across my projects, both on the web and in games. I use Python in Kirei.'),
    tags: ['TypeScript', 'JavaScript', 'Python'],
  },
  {
    id: 'servidor', title: tr('Servidor', 'Server'), kind: 'Backend',
    body: tr('La API que está del otro lado de la interfaz, con Node.js y Express.', 'The API on the other side of the interface, with Node.js and Express.'),
    tags: ['Node.js', 'Express', 'REST APIs'],
  },
  {
    id: 'datos', title: tr('Datos', 'Data'), kind: 'Backend',
    body: tr('MERN y MEAN comparten MongoDB. En proyectos propios también usé SQLite y Supabase.', 'MERN and MEAN share MongoDB. I have also used SQLite and Supabase in my own projects.'),
    tags: ['MongoDB', 'SQLite', 'Supabase'],
  },
  {
    id: '3d', title: tr('3D en la web', '3D on the web'), kind: tr('3D y videojuegos', '3D and games'),
    body: tr('Llevo el 3D al navegador con Three.js, y a React con React Three Fiber.', 'I bring 3D to the browser with Three.js, and to React with React Three Fiber.'),
    tags: ['Three.js', 'React Three Fiber'],
  },
  {
    id: 'juegos', title: tr('Videojuegos', 'Games'), kind: tr('3D y videojuegos', '3D and games'),
    body: tr('Empecé en Unity, en primaria. Hoy los hago en Godot, y también programé para Roblox.', 'I started with Unity, in primary school. Today I make them in Godot, and I have also programmed for Roblox.'),
    tags: ['Godot 4', 'GDScript', 'Roblox'],
  },
  {
    id: 'diseno', title: tr('Diseño', 'Design'), kind: tr('Herramientas', 'Tools'),
    body: tr('Las pantallas, antes de pasarlas a código.', 'The screens, before turning them into code.'),
    tags: ['Figma'],
  },
  {
    id: 'versiones', title: tr('Versiones', 'Versions'), kind: tr('Herramientas', 'Tools'),
    body: tr('Control de versiones con Git. Lo público está en GitHub.', 'Version control with Git. My public work is on GitHub.'),
    tags: ['Git', 'GitHub'],
  },
]

/** Proyectos que usan alguna de sus tecnologías. */
export const usedIn = (s: Skill) => {
  const names = s.tags.flatMap((t) => t.split(' / '))
  return projects.filter((p) => p.tags.some((t) => names.includes(t)))
}
