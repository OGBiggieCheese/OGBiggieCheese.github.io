import { lang, switchLang } from '../i18n'

/** Muestra el idioma al que cambia, escrito en ese idioma. */
export function LangButton({ className = '' }: { className?: string }) {
  const [next, label] = lang === 'es' ? ['en', 'Switch to English'] : ['es', 'Cambiar a español']
  return <button type="button" className={`lang ${className}`} lang={next} aria-label={label} title={label} onClick={switchLang}>{next.toUpperCase()}</button>
}
