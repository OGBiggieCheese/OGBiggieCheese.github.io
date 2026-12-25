import { useEffect, useRef, type CSSProperties } from 'react'
import clip from '../assets/megumin.mp4'
import still from '../assets/megumin.webp'
import { nextFrame } from './wipeKit'

const W = 370, H = 360

/** Megumin en silueta, con la capa al viento: usa la mitad de abajo del video, que es su transparencia (ver Figure.tsx). */
export function Shade({ className, style }: { className: string; style: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const g = ref.current!.getContext('2d', { willReadFrequently: true })!
    let live = true
    let moving = false
    const img = new Image()
    img.src = still
    void img.decode().then(() => live && !moving && g.drawImage(img, 0, 0, W, H))
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => void (live = false)

    const video = document.createElement('video')
    video.muted = video.loop = video.playsInline = true
    video.src = clip
    const run = async () => {
      await video.play()
      let shown = -1
      while (live) {
        await nextFrame()
        if (video.readyState < 2 || Math.abs(video.currentTime - shown) < 0.03) continue
        shown = video.currentTime
        const half = video.videoHeight / 2
        g.globalCompositeOperation = 'copy'
        g.drawImage(video, 0, half, video.videoWidth, half, 0, 0, W, H)
        const frame = g.getImageData(0, 0, W, H)
        const px = frame.data
        // El gris pasa a ser la transparencia.
        for (let i = 0; i < px.length; i += 4) {
          px[i + 3] = Math.max(0, (px[i + 1] - 4) * 1.03)
          px[i] = px[i + 1] = px[i + 2] = 0
        }
        g.putImageData(frame, 0, 0)
        moving = true
      }
    }
    // Si el navegador no deja reproducir, queda la imagen fija.
    run().catch(() => {})
    return () => {
      live = false
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [])
  return <canvas className={className} style={style} ref={ref} width={W} height={H} data-parallax="" aria-hidden="true" />
}
