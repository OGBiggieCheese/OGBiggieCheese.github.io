import { useCallback, useEffect, useRef, useState } from 'react'
import { Scene, type View as Camera } from './scene/Scene'
import { building, buildingIds } from './scene/buildings'
import { TitleScreen } from './components/TitleScreen'
import { MenuScreen } from './components/MenuScreen'
import { Figure } from './components/Figure'
import { ProfilePage } from './components/ProfilePage'
import { ProjectsPage } from './components/ProjectsPage'
import { SkillsPage } from './components/SkillsPage'
import { TrailPage } from './components/TrailPage'
import { isPage, type PageId } from './components/TopBar'
import { Wipe, type WipeHandle, type WipeStyle } from './components/Wipe'

type View = Camera | PageId
/** Cada pantalla entra a su manera; el resto usa los rombos. */
const entrance: Partial<Record<View, WipeStyle>> = { trayectoria: 'paint', habilidades: 'ink', proyectos: 'shatter' }
const readView = (): View => {
  const id = location.hash.slice(1)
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
      if (isPage(next) || isPage(shown.current)) {
        wipe.current!.run(origin.current, () => show(readView()), entrance[next])
        origin.current = null
      } else show(next)
    }
    addEventListener('hashchange', sync)
    return () => removeEventListener('hashchange', sync)
  }, [])
  const go = useCallback((v: View) => {
    if (readView() !== v) location.hash = v === 'title' ? '' : v
  }, [])

  useEffect(() => {
    const remember = (e: MouseEvent) => {
      // Un "clic" de teclado llega en 0,0.
      origin.current = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : null
    }
    addEventListener('click', remember, true)
    return () => removeEventListener('click', remember, true)
  }, [])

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
      if (page) {
        if (e.key === 'Escape') go('menu')
      } else if (e.key === 'ArrowDown') go('menu')
      else if (e.key === 'ArrowUp' || e.key === 'Escape') go('title')
    }
    addEventListener('keydown', onKey)
    if (page) return () => removeEventListener('keydown', onKey)

    // Durante la transición el hash ya cambió: la rueda no tiene que pisarlo.
    const move = (v: Camera) => !isPage(readView()) && go(v)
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

  const exits = { onHome: () => go('title'), onMenu: () => go('menu'), onGo: go }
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
      <Wipe ref={wipe} />
    </>
  )
}
