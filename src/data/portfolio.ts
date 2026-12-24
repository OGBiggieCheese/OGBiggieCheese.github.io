import type { IconName } from '../components/Icon'

export const profile = {
  firstName: 'Manuel',
  lastName: 'Casimiro',
  role: 'Web Developer',
  availability: ['Remoto', 'Full-time', 'Freelance'],
}

export type Link = { label: string; hint: string; href: string; icon: IconName; download?: boolean }

export const links: Link[] = [
  { label: 'CV', hint: 'Descargar el PDF', href: `${import.meta.env.BASE_URL}cv-manuel-casimiro.pdf`, icon: 'cv', download: true },
  { label: 'Correo', hint: 'Escribime', href: 'mailto:manuelgcasimiro@gmail.com', icon: 'mail' },
  { label: 'GitHub', hint: 'Mi código público', href: 'https://github.com/OGBiggieCheese', icon: 'github' },
  { label: 'LinkedIn', hint: 'Mi perfil profesional', href: 'https://www.linkedin.com/in/manuel-casimiro120/', icon: 'linkedin' },
]

export type SectionId = 'perfil' | 'habilidades' | 'proyectos' | 'trayectoria'

export const sections: { id: SectionId; label: string; hint: string; icon: IconName }[] = [
  { id: 'perfil', label: 'Perfil', hint: 'Quién soy y qué hago', icon: 'perfil' },
  { id: 'habilidades', label: 'Habilidades', hint: 'Lenguajes y herramientas que uso', icon: 'habilidades' },
  { id: 'proyectos', label: 'Proyectos', hint: 'Webs, videojuegos y otros', icon: 'proyectos' },
  { id: 'trayectoria', label: 'Trayectoria', hint: 'Empleos, estudios y contribuciones', icon: 'trayectoria' },
]
