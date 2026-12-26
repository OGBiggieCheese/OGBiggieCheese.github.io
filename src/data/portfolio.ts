import type { IconName } from '../components/Icon'

export const profile = {
  firstName: 'Manuel',
  lastName: 'Casimiro',
  role: 'Web Developer',
  availability: 'Full-time o freelance, remoto',
}

export const email = 'manuelgcasimiro@gmail.com'

export type Link = { label: string; hint: string; href: string; icon: IconName; download?: boolean }

export const links: Link[] = [
  { label: 'CV', hint: 'Descargar el PDF', href: `${import.meta.env.BASE_URL}cv-manuel-casimiro.pdf`, icon: 'cv', download: true },
  { label: 'Correo', hint: 'Escribime', href: `mailto:${email}`, icon: 'mail' },
  { label: 'GitHub', hint: 'Mi código público', href: 'https://github.com/OGBiggieCheese', icon: 'github' },
  { label: 'LinkedIn', hint: 'Mi perfil profesional', href: 'https://www.linkedin.com/in/manuel-casimiro120/', icon: 'linkedin' },
]

export type SectionId = 'perfil' | 'habilidades' | 'proyectos' | 'trayectoria'

/** `color`: el del marco pintado y el del hechizo de Megumin al señalarla. Sale de cada página: luna, bronce, la luz del árbol, cobre viejo. */
export const sections: { id: SectionId; label: string; hint: string; icon: IconName; color: string }[] = [
  { id: 'perfil', label: 'Perfil', hint: 'Quién soy y qué hago', icon: 'perfil', color: '#6f9fe6' },
  { id: 'habilidades', label: 'Habilidades', hint: 'Lenguajes y herramientas', icon: 'habilidades', color: '#e9a53a' },
  { id: 'proyectos', label: 'Proyectos', hint: 'Webs, videojuegos y más', icon: 'proyectos', color: '#e4e9fb' },
  { id: 'trayectoria', label: 'Trayectoria', hint: 'Empleos, estudios y jams', icon: 'trayectoria', color: '#6fae98' },
]
