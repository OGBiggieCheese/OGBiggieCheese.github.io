import type { PieceName } from '../components/Piece'
import { projects } from './proyectos'

/** `id` es también el nombre de su objeto pintado. */
export type Skill = { id: PieceName; title: string; kind: string; body: string; tags: string[] }

/** Las siete del arco, de izquierda a derecha (Lenguajes une frontend y backend), y las dos placas de abajo. */
export const skills: Skill[] = [
  {
    id: 'interfaces', title: 'Interfaces', kind: 'Frontend',
    body: 'Trabajo con React en MERN y con Angular en MEAN.',
    tags: ['React', 'Next.js', 'Angular'],
  },
  {
    id: 'maquetado', title: 'Maquetado', kind: 'Frontend',
    body: 'HTML y SCSS a mano, y Vite para compilar. Este portfolio está hecho así.',
    tags: ['HTML', 'CSS / SCSS', 'Tailwind', 'Vite'],
  },
  {
    id: 'lenguajes', title: 'Lenguajes', kind: 'Frontend y backend',
    body: 'TypeScript es el que más se repite en mis proyectos, tanto en la web como en los juegos. Python lo uso en Kirei.',
    tags: ['TypeScript', 'JavaScript', 'Python'],
  },
  {
    id: 'servidor', title: 'Servidor', kind: 'Backend',
    body: 'La API que está del otro lado de la interfaz, con Node.js y Express.',
    tags: ['Node.js', 'Express', 'REST APIs'],
  },
  {
    id: 'datos', title: 'Datos', kind: 'Backend',
    body: 'MERN y MEAN comparten MongoDB. En proyectos propios también usé SQLite y Supabase.',
    tags: ['MongoDB', 'SQLite', 'Supabase'],
  },
  {
    id: '3d', title: '3D en la web', kind: '3D y videojuegos',
    body: 'Llevo el 3D al navegador con Three.js, y a React con React Three Fiber.',
    tags: ['Three.js', 'React Three Fiber'],
  },
  {
    id: 'juegos', title: 'Videojuegos', kind: '3D y videojuegos',
    body: 'Empecé en Unity, en primaria. Hoy los hago en Godot, y también programé para Roblox.',
    tags: ['Godot 4', 'GDScript', 'Roblox'],
  },
  {
    id: 'diseno', title: 'Diseño', kind: 'Herramientas',
    body: 'Las pantallas, antes de pasarlas a código.',
    tags: ['Figma'],
  },
  {
    id: 'versiones', title: 'Versiones', kind: 'Herramientas',
    body: 'Control de versiones con Git. Lo público está en GitHub.',
    tags: ['Git', 'GitHub'],
  },
]

/** Proyectos que usan alguna de sus tecnologías. */
export const usedIn = (s: Skill) => {
  const names = s.tags.flatMap((t) => t.split(' / '))
  return projects.filter((p) => p.tags.some((t) => names.includes(t)))
}
