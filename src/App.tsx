import { useCallback, useEffect, useRef, useState } from 'react'
import { Scene, type View as Camera } from './scene/Scene'
import { unveiled } from './scene/brush'
import { building, buildingIds } from './scene/buildings'
import { prepareBank } from './scene/bank'
import { TitleScreen } from './components/TitleScreen'
import { MenuScreen } from './components/MenuScreen'
import { Figure } from './components/Figure'
import { ProfilePage } from './components/ProfilePage'
import { ProjectsPage } from './components/ProjectsPage'
import { SkillsPage } from './components/SkillsPage'
import { TrailPage } from './components/TrailPage'
import { isPage, type PageId } from './components/TopBar'
import { Contact } from './components/Contact'
import { Awards } from './components/Awards'
import { LangButton } from './components/LangButton'
import { SoundButton } from './components/SoundButton'
import { profile, sections } from './data/portfolio'
import { listen, sound } from './sound'
import { openVeil } from './components/openVeil'
import { Wipe, type WipeHandle, type WipeStyle } from './components/Wipe'

type View = Camera | PageId
/** Cada sección entra a su manera; al menú se vuelve con las nubes. */
const entrance: Partial<Record<View, WipeStyle>> = { perfil: 'unfold', trayectoria: 'paint', habilidades: 'ink', proyectos: 'shatter' }
const readView = (): View => {
  // Puede venir con algo para abrir: #proyectos/cattus
  const id = location.hash.slice(1).split('/')[0]
  return id === 'menu' || isPage(id) ? id : 'title'
}

export default function App() {
  const [view, setView] = useState<View>(readView)
  const shown = useRef(view)
  const wipe = useRef<WipeHandle>(null)
  /** Dónde fue el último clic: de ahí nace la transición. */
  const origin = useRef<{ x: number; y: number } | null>(null)

  const page = isPage(view)
  // La escena se pinta recién cuando hace falta, y después queda lista aunque esté tapada.
  const [sceneNeeded, setSceneNeeded] = useState(!page)
  const [camera, setCamera] = useState<Camera>(isPage(view) ? 'menu' : view)

  // La vista vive en el hash: el botón "atrás" del navegador también funciona.
  useEffect(() => {
    const show = (next: View) => {
      shown.current = next
      setView(next)
      if (!isPage(next)) {
        setCamera(next)
        setSceneNeeded(true)
      }
    }
    const sync = () => {
      const next = readView()
      if (next === shown.current) return
      sound.whoosh()
      if (isPage(next) || isPage(shown.current)) {
        wipe.current!.run(origin.current, () => show(readView()), entrance[next])
        origin.current = null
      } else show(next)
    }
    addEventListener('hashchange', sync)
    return () => removeEventListener('hashchange', sync)
  }, [])
  const go = useCallback((v: View, item?: string) => {
    if (readView() !== v) location.hash = v === 'title' ? '' : item ? `${v}/${item}` : v
  }, [])

  useEffect(() => {
    const remember = (e: MouseEvent) => {
      // Un "clic" de teclado llega en 0,0.
      origin.current = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : null
    }
    addEventListener('click', remember, true)
    return () => removeEventListener('click', remember, true)
  }, [])

  useEffect(listen, [])

  // Para este momento la escena ya se pintó (los efectos de los hijos corren antes): se abre el telón de index.html.
  useEffect(() => {
    const veil = document.getElementById('veil') as HTMLCanvasElement | null
    if (!veil) return
    let timer = 0
    void document.fonts.ready.then(() => {
      // La espera deja terminar el fundido de la escena antes de destaparla.
      timer = window.setTimeout(() => void openVeil(veil).then(() => {
        veil.remove()
        unveiled()
      }), 500)
    })
    return () => clearTimeout(timer)
  }, [])

  // Cualquier enlace al correo abre el contacto; adentro de él, abre el programa de correo.
  const [contact, setContact] = useState(false)
  const [awards, setAwards] = useState(false)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest('a[href^="mailto:"]')
      if (!a || a.closest('dialog')) return
      e.preventDefault()
      setContact(true)
    }
    addEventListener('click', onClick)
    return () => removeEventListener('click', onClick)
  }, [])

  useEffect(() => {
    const here = sections.find((s) => s.id === view)?.label
    const name = `${profile.firstName} ${profile.lastName}`
    document.title = here ? `${here} | ${name}` : `${name} | ${profile.role}`
  }, [view])

  // Android pinta su barra de botones con el fondo de la página: en las secciones, el mismo negro de la navegación.
  useEffect(() => {
    const color = page ? '#0a0a0e' : '#0b1260'
    document.documentElement.style.backgroundColor = document.body.style.backgroundColor = color
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
  }, [page])

  useEffect(() => {
    if (!sceneNeeded) return prepareBank()
  }, [sceneNeeded])

  // Con el menú quieto se van dibujando los edificios del Perfil, de a uno, para entrar sin espera.
  useEffect(() => {
    if (view !== 'menu') return
    let i = 0
    const id = setInterval(() => (i < buildingIds.length ? building(buildingIds[i++]) : clearInterval(id)), 350)
    return () => clearInterval(id)
  }, [view])

  // Rueda, flechas, Escape y deslizar con el dedo también mueven la cámara.
  const touchY = useRef(0)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return
      if (page) {
        if (e.key === 'Escape') go('menu')
      } else if (e.key === 'ArrowDown') go('menu')
      else if (e.key === 'ArrowUp' || e.key === 'Escape') go('title')
    }
    addEventListener('keydown', onKey)
    if (page) return () => removeEventListener('keydown', onKey)

    // Durante la transición el hash ya cambió: la rueda no tiene que pisarlo.
    const move = (v: Camera) => !isPage(readView()) && !document.querySelector('dialog[open]') && go(v)
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 12) move(e.deltaY > 0 ? 'menu' : 'title')
    }
    const onTouchStart = (e: TouchEvent) => (touchY.current = e.touches[0].clientY)
    const onTouchEnd = (e: TouchEvent) => {
      const d = touchY.current - e.changedTouches[0].clientY
      if (Math.abs(d) > 60) move(d > 0 ? 'menu' : 'title')
    }
    addEventListener('wheel', onWheel, { passive: true })
    addEventListener('touchstart', onTouchStart, { passive: true })
    addEventListener('touchend', onTouchEnd)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('wheel', onWheel)
      removeEventListener('touchstart', onTouchStart)
      removeEventListener('touchend', onTouchEnd)
    }
  }, [go, page])

  const exits = { onMenu: () => go('menu'), onGo: go, onAwards: () => setAwards(true) }
  return (
    <>
      {sceneNeeded && (
        <Scene
          view={camera}
          paused={page}
          title={<TitleScreen onStart={() => go('menu')} />}
          menu={
            <MenuScreen
              active={view === 'menu'}
              onBack={() => go('title')}
              onSelect={go}
            />
          }
          figure={<Figure paused={page} />}
        />
      )}
      {view === 'perfil' && <ProfilePage {...exits} />}
      {view === 'habilidades' && <SkillsPage {...exits} />}
      {view === 'proyectos' && <ProjectsPage {...exits} />}
      {view === 'trayectoria' && <TrailPage {...exits} />}
      {!page && <LangButton className="sound" />}
      {!page && <SoundButton className="sound" />}
      {(view === 'perfil' || view === 'trayectoria') && <Awards open={awards} onClose={() => setAwards(false)} />}
      <Contact open={contact} onClose={() => setContact(false)} />
      <Wipe ref={wipe} />
    </>
  )
}
