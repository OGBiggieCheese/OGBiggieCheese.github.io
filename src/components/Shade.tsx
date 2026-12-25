import { useEffect, useRef, type CSSProperties } from 'react'
import clip from '../assets/megumin.mp4'
import still from '../assets/megumin.webp'
import { nextFrame } from './wipeKit'

const W = 370, H = 360

/** Megumin con la capa al viento: arriba el video trae el color y abajo la transparencia (ver Figure.tsx). Sin `color`, en silueta.
 *  `wait`: ms que espera antes de moverse. */
export function Shade({ className, style, color = false, wait = 0 }: { className: string; style?: CSSProperties; color?: boolean; wait?: number }) {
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
        const read = (from: number) => {
          g.drawImage(video, 0, from, video.videoWidth, half, 0, 0, W, H)
          return g.getImageData(0, 0, W, H)
        }
        const tint = color ? read(0).data : null
        const frame = read(half)
        const px = frame.data
        // El gris pasa a ser la transparencia.
        for (let i = 0; i < px.length; i += 4) {
          px[i + 3] = Math.max(0, (px[i + 1] - 4) * 1.03)
          // El color viene multiplicado por la transparencia: se lo devuelve a su valor.
          for (let k = 0; k < 3; k++) px[i + k] = tint && px[i + 3] ? (tint[i + k] * 255) / px[i + 3] : 0
        }
        g.putImageData(frame, 0, 0)
        moving = true
      }
    }
    // Si el navegador no deja reproducir, queda la imagen fija.
    const timer = setTimeout(() => void run().catch(() => {}), wait)
    return () => {
      live = false
      clearTimeout(timer)
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [color, wait])
  return <canvas className={className} style={style} ref={ref} width={W} height={H} data-parallax="" aria-hidden="true" />
}
