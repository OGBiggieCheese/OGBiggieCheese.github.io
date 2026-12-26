/**
 * Idioma de la página. Se decide una sola vez, al cargar: `?lang=en` en la dirección (sirve para
 * compartirla), lo que se eligió la última vez o el idioma del navegador.
 */
export type Lang = 'es' | 'en'
const KEY = 'idioma'
const known = (v: string | null): Lang | undefined => (v === 'es' || v === 'en' ? v : undefined)
const saved = () => {
  try { return known(localStorage.getItem(KEY)) } catch { return undefined }
}

export const lang: Lang = known(new URLSearchParams(location.search).get('lang')) ?? saved() ?? (navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en')

/** El texto en los dos idiomas, uno al lado del otro. */
export const tr = (es: string, en: string) => (lang === 'en' ? en : es)

document.documentElement.lang = lang
document.querySelector('meta[name="description"]')?.setAttribute('content', tr(
  'Portfolio de Manuel Casimiro, web developer full stack (MERN y MEAN) y desarrollador de videojuegos en Godot.',
  'Portfolio of Manuel Casimiro, full stack web developer (MERN and MEAN) and game developer in Godot.',
))

/** Cambia de idioma sin moverse de la sección. Recarga: los textos también van pintados en la escena. */
export function switchLang() {
  const next: Lang = lang === 'es' ? 'en' : 'es'
  try { localStorage.setItem(KEY, next) } catch { /* sin permiso para guardar */ }
  const url = new URL(location.href)
  url.searchParams.set('lang', next)
  location.assign(url)
}
