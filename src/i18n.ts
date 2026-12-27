/**
 * Idioma de la página. Se decide una sola vez, al cargar: `?lang=en` en la dirección (sirve para
 * compartirla), lo que se eligió la última vez o el primer idioma del navegador que tengamos.
 */
export type Lang = 'es' | 'en'
const KEY = 'idioma'
const known = (v: string | null): Lang | undefined => (v === 'es' || v === 'en' ? v : undefined)
const saved = () => {
  try { return known(localStorage.getItem(KEY)) } catch { return undefined }
}

/** La lista viene en orden de preferencia: con «pt, es» corresponde español. Sin ninguno de los dos, inglés. */
const detected = () => navigator.languages.map((l) => known(l.slice(0, 2).toLowerCase())).find(Boolean) ?? 'en'

export const lang: Lang = known(new URLSearchParams(location.search).get('lang')) ?? saved() ?? detected()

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
