import { tr } from '../i18n'
import type { IconName } from '../components/Icon'

export const profile = {
  firstName: 'Manuel',
  lastName: 'Casimiro',
  role: 'Web Developer',
  availability: tr('Full-time o freelance, remoto', 'Full-time or freelance, remote'),
}

export const email = 'manuelgcasimiro@gmail.com'

export type Link = { label: string; hint: string; href: string; icon: IconName; download?: boolean }

export const links: Link[] = [
  { label: 'CV', hint: tr('Descargar el PDF', 'Download the PDF (in Spanish)'), href: `${import.meta.env.BASE_URL}cv-manuel-casimiro.pdf`, icon: 'cv', download: true },
  { label: tr('Correo', 'Email'), hint: tr('Escribime', 'Write to me'), href: `mailto:${email}`, icon: 'mail' },
  { label: 'GitHub', hint: tr('Mi código público', 'My public code'), href: 'https://github.com/OGBiggieCheese', icon: 'github' },
  { label: 'LinkedIn', hint: tr('Mi perfil profesional', 'My professional profile'), href: 'https://www.linkedin.com/in/manuel-casimiro120/', icon: 'linkedin' },
]

export type SectionId = 'perfil' | 'habilidades' | 'proyectos' | 'trayectoria'

/** `color`: el del marco pintado y el del hechizo de Megumin al señalarla. Sale de cada página: luna, bronce, la luz del árbol, cobre viejo. */
export const sections: { id: SectionId; label: string; hint: string; icon: IconName; color: string }[] = [
  { id: 'perfil', label: tr('Perfil', 'Profile'), hint: tr('Quién soy y qué hago', 'Who I am and what I do'), icon: 'perfil', color: '#6f9fe6' },
  { id: 'habilidades', label: tr('Habilidades', 'Skills'), hint: tr('Lenguajes y herramientas', 'Languages and tools'), icon: 'habilidades', color: '#e9a53a' },
  { id: 'proyectos', label: tr('Proyectos', 'Projects'), hint: tr('Webs, videojuegos y más', 'Websites, games and more'), icon: 'proyectos', color: '#e4e9fb' },
  { id: 'trayectoria', label: tr('Trayectoria', 'Journey'), hint: tr('Empleos, estudios y jams', 'Jobs, studies and jams'), icon: 'trayectoria', color: '#6fae98' },
]
