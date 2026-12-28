import { tr } from '../i18n'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import portrait from '../assets/perfil/retrato.webp'
import { about, awards, featured, places, stats, type Note } from '../data/perfil'
import { email, links, profile } from '../data/portfolio'
import { CityMap } from './CityMap'
import { Icon } from './Icon'
import { TopBar, type PageProps } from './TopBar'
import { PHONE, useMedia, useTall } from './useTall'

/** Adornos de la tarjeta. Coordenadas en píxeles de una pantalla de 1920. */
function CardArt() {
  return (
    <svg className="card-art" viewBox="0 200 700 730" aria-hidden="true">
      <defs>
        <linearGradient id="slab" x1="0" x2="1"><stop offset="0" stopColor="#1b1b20" /><stop offset="1" stopColor="#0c0c11" /></linearGradient>
        <pattern id="steps" width="26" height="15" patternUnits="userSpaceOnUse" patternTransform="skewY(29)">
          <path d="M0 14.500h26" stroke="#000" strokeWidth="2.500" /><path d="M0 1h26" stroke="#5a4a42" strokeWidth=".8" />
        </pattern>
      </defs>
      <path d="M-60 560L139 470V772L-60 862z" fill="#17171c" opacity=".94" />
      <path d="M80 324L268 218 456 324 268 430z" fill="#0d0e14" opacity=".55" stroke="#8d8a80" strokeWidth="1" />
      <path d="M140 298H498L604 404 498 470H140z" fill="url(#slab)" opacity=".95" />
      <path d="M140 465H308V640L655 838V878H640L395 772H140z" fill="url(#slab)" opacity=".96" />
      <path d="M200 640L308 640 655 838V872z" fill="#241c1b" />
      <path d="M200 640L308 640 655 838V872z" fill="url(#steps)" opacity=".8" />
      <g stroke="#45464e" strokeWidth="2.500" fill="none">
        <path d="M100 452h38M97 462h44M103 470v212M111 470v212M119 470v212M127 470v212M135 470v212M97 686h44" />
        <path d="M118 452c2-30-14-44-16-66M104 420c-10-2-16-8-18-18M110 436c10-4 14-10 16-20" />
      </g>
      <g fill="#55565f"><circle cx="101" cy="404" r="6" /><circle cx="91" cy="410" r="7" /><circle cx="111" cy="410" r="7" /><circle cx="96" cy="421" r="6" /><circle cx="107" cy="421" r="6" /></g>
      <g className="gold-lines" stroke="#c9a65a" strokeWidth="1.500" fill="none">
        <path d="M139 262V798" /><path d="M115 297H374" /><path d="M370 833H680" /><path d="M655 570V895" opacity=".6" />
        <path d="M133 287a7 7 0 1 1 0-1" />
      </g>
      <g fill="#c9a65a">
        <path d="M146 272h32v4h-32zM178 276h32v5h-32zM146 282h30v4h-30zM176 288h34v4h-34zM210 281h30v5h-30z" opacity=".8" />
        <rect x="129" y="298" width="11" height="11" /><rect x="403" y="458" width="8" height="8" /><rect x="519" y="524" width="8" height="8" />
      </g>
      <g fill="none" stroke="#c9a65a" strokeWidth="2.500"><rect x="154" y="805" width="12" height="12" /><rect x="141" y="818" width="12" height="12" /></g>
    </svg>
  )
}

export function ProfilePage(props: PageProps) {
  const tall = useTall()
  const [note, openNote] = useState<Note>(about)
  const file = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState('')
  const phone = useMedia(PHONE)
  /** En el celular el expediente es una hoja que sube desde abajo. */
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  // Con la hoja arriba, el plano se corre lo justo para que el lugar tocado no quede tapado.
  useLayoutEffect(() => {
    const plane = root.current!.querySelector<HTMLElement>('.map-plane')!
    const label = phone && open ? plane.querySelector('.place[aria-pressed="true"] .place-label') : null
    const lifted = new DOMMatrix(getComputedStyle(plane).transform).m42
    const lift = label ? Math.max(0, label.getBoundingClientRect().bottom - lifted - file.current!.getBoundingClientRect().top + 12) : 0
    plane.style.transform = lift ? `translateY(${-lift}px)` : ''
    file.current!.scrollTop = 0
  }, [phone, open, note])

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(''), 1800)
    return () => clearTimeout(id)
  }, [copied])

  const setNote = (n: Note) => {
    openNote(n)
    if (phone) return setOpen(true)
    // En las otras pantallas verticales el expediente está más abajo que lo que se tocó.
    if (tall) requestAnimationFrame(() => file.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
  }

  const copy = () =>
    navigator.clipboard.writeText(email).then(
      () => setCopied(tr('¡Correo copiado!', 'Email copied!')),
      () => setCopied(tr('No se pudo copiar', 'Couldn\'t copy it')),
    )

  const mail = (
    <button type="button" className="card-mail" onClick={copy} title={tr('Copiar el correo', 'Copy the email')}>{copied || email}<Icon name="copy" /></button>
  )
  const projects = featured.map((p, i) => (
    <button
      type="button"
      key={p.id}
      className={`card-project step-${i}${p.emblem ? ' with-logo' : ''}`}
      style={{ background: p.emblem }}
      aria-pressed={note.id === p.id}
      aria-label={`${tr('Proyecto', 'Project')} ${p.title}`}
      onClick={() => setNote(p)}
    >
      <img src={p.cover} alt="" />
      <span>{p.title}</span>
    </button>
  ))
  // El correo ya está en la tarjeta y en la barra.
  const fileLinks = (
    <nav className="file-links" aria-label={tr('Enlaces', 'Links')}>
      {links.filter((l) => !l.href.startsWith('mailto:')).map((l) => (
        <a key={l.label} href={l.href} download={l.download} title={l.hint} {...(l.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
          {l.download ? `${tr('Descargar', 'Download')} ${l.label}` : l.label}
        </a>
      ))}
    </nav>
  )

  return (
    <div className="profile" ref={root}>
      <CityMap tall={tall} selected={note.id} onSelect={(id) => setNote(places.find((p) => p.id === id)!)} />

      <TopBar {...props} current="perfil" subtitle={tr(`Tarjeta de presentación de ${profile.firstName}`, `${profile.firstName}'s business card`)} />

      <section className="card" aria-label={tr('Tarjeta de presentación', 'Business card')}>
        <CardArt />
        <button type="button" className="card-photo" onClick={() => setNote(about)} aria-label={tr('Ver Sobre mí', 'See About me')}>
          <img src={portrait} alt={tr(`${profile.firstName} con un sombrero de bruja`, `${profile.firstName} wearing a witch hat`)} />
        </button>
        <p className="card-name">{profile.firstName} {profile.lastName}</p>
        <p className="card-ribbon">{profile.role}</p>
        {!phone && mail}

        <button type="button" className="card-top" onClick={props.onAwards}><span>{tr('Podios en jams', 'Jam podiums')}</span><b>{awards.length}</b></button>
        <dl className="card-big">
          <div><dd>{stats.projects}</dd><dt>{tr('proyectos', 'projects')}</dt></div>
          <div><dd>{stats.tech}</dd><dt>{tr('tecnologías', 'technologies')}</dt></div>
        </dl>
        <dl className="card-low">
          <div><dt>{tr('Años programando', 'Years coding')}</dt><dd>{stats.years}</dd></div>
        </dl>

        {!phone && projects}
      </section>

      <aside className="file" ref={file} aria-live="polite" data-sheet={open ? 'open' : undefined}>
        {phone && (
          <button type="button" className="sheet-grip" aria-expanded={open} aria-label={open ? tr('Cerrar', 'Close') : `${tr('Abrir', 'Open')} ${note.title}`} onClick={() => setOpen(!open)} />
        )}
        <div className="file-page" key={note.id} inert={phone && !open}>
          <header>
            <h2>{note.title}</h2>
            <p className="file-kicker">{note.kicker}</p>
          </header>
          {note.body && <p>{note.body}</p>}
          {note.tags && <ul className="tags">{note.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
          {(note.link || note.id !== about.id) && (
            <p className="file-foot">
              {note.link && <a href={note.link.href} target="_blank" rel="noreferrer">{note.link.label}</a>}
              {note.id !== about.id && <button type="button" onClick={() => setNote(about)}>{tr('Volver a Sobre mí', 'Back to About me')}</button>}
            </p>
          )}
          {phone && note.id === about.id && (
            <>
              <div className="sheet-projects">{projects}</div>
              {mail}
              {fileLinks}
            </>
          )}
        </div>
      </aside>

      {!phone && fileLinks}
    </div>
  )
}
