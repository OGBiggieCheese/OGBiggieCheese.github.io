import type { IconName } from '../components/Icon'
import { projects } from './proyectos'

export type Skill = { id: string; title: string; kind: string; icon: IconName; body: string; tags: string[] }

/** Las siete del arco, de izquierda a derecha (Lenguajes une frontend y backend), y las dos placas de abajo. */
export const skills: Skill[] = [
  {
    id: 'interfaces', title: 'Interfaces', kind: 'Frontend', icon: 'layout',
    body: 'Lo que se ve y se toca. React y Angular son la base de mis dos stacks, MERN y MEAN.',
    tags: ['React', 'Next.js', 'Angular'],
  },
  {
    id: 'maquetado', title: 'Maquetado', kind: 'Frontend', icon: 'brush',
    body: 'HTML y SCSS a mano, y Vite para compilar. Este portfolio está hecho así.',
    tags: ['HTML', 'CSS / SCSS', 'Tailwind', 'Vite'],
  },
  {
    id: 'lenguajes', title: 'Lenguajes', kind: 'Frontend y backend', icon: 'code',
    body: 'TypeScript es el que más se repite en mis proyectos, tanto en la web como en los juegos. Python lo uso en Kirei.',
    tags: ['TypeScript', 'JavaScript', 'Python'],
  },
  {
    id: 'servidor', title: 'Servidor', kind: 'Backend', icon: 'server',
    body: 'La API que está del otro lado de la interfaz, con Node.js y Express.',
    tags: ['Node.js', 'Express', 'REST APIs'],
  },
  {
    id: 'datos', title: 'Datos', kind: 'Backend', icon: 'database',
    body: 'MongoDB es la base de mis dos stacks. En mis proyectos también usé SQLite y Supabase.',
    tags: ['MongoDB', 'SQLite', 'Supabase'],
  },
  {
    id: '3d', title: '3D en la web', kind: '3D y videojuegos', icon: 'cube',
    body: 'Llevo el 3D al navegador con Three.js, y a React con React Three Fiber.',
    tags: ['Three.js', 'React Three Fiber'],
  },
  {
    id: 'juegos', title: 'Videojuegos', kind: '3D y videojuegos', icon: 'game',
    body: 'Empecé en Unity, en primaria. Hoy los hago en Godot, y también programé para Roblox.',
    tags: ['Godot 4', 'GDScript', 'Roblox'],
  },
  {
    id: 'diseno', title: 'Diseño', kind: 'Herramientas', icon: 'pen',
    body: 'Diseño mis interfaces en Figma.',
    tags: ['Figma'],
  },
  {
    id: 'versiones', title: 'Versiones', kind: 'Herramientas', icon: 'branch',
    body: 'Control de versiones con Git. Lo público está en GitHub.',
    tags: ['Git', 'GitHub'],
  },
]

/** Proyectos que usan alguna de sus tecnologías. */
export const usedIn = (s: Skill) => {
  const names = s.tags.flatMap((t) => t.split(' / '))
  return projects.filter((p) => p.tags.some((t) => names.includes(t))).map((p) => p.title)
}
