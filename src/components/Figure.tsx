import { useEffect, useRef, useState } from 'react'
import clip from '../assets/megumin.mp4'
import still from '../assets/megumin.webp'
import { sections } from '../data/portfolio'
import { canBlur, TICK, whenCalm } from '../scene/brush'
import { paintSigil } from '../scene/garden'
import { Fog } from './Fog'

/*
 * El video trae dos mitades apiladas: arriba el color (premultiplicado) y abajo
 * la transparencia en gris. Se juntan en WebGL porque ningún formato de video
 * con transparencia funciona en todos los navegadores.
 */
const VERTEX = `
attribute vec2 p; varying vec2 uv;
void main() { uv = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }`
const FRAGMENT = `
precision highp float; uniform sampler2D t; uniform vec4 spell; varying vec2 uv;

float alphaAt(vec2 q) {
  float y = clamp(q.y, .001, .999) * .5 + .5;
  return clamp((texture2D(t, vec2(clamp(q.x, 0., 1.), y)).g - .015) / .975, 0., 1.);
}
vec3 colorAt(vec2 q) {
  return texture2D(t, vec2(clamp(q.x, 0., 1.), clamp(q.y, .001, .999) * .5)).rgb;
}
/* Promedio de los vecinos. El recorte del video es a todo o nada: así, el borde no queda en escalera. */
float softAt(vec2 q) {
  vec2 e = vec2(.9) / vec2(740., 720.);
  return (alphaAt(q + e) + alphaAt(q - e) + alphaAt(q + vec2(e.x, -e.y)) + alphaAt(q + vec2(-e.x, e.y))) * .25;
}
/* Franja del borde que mira hacia la luz (d: dirección, en píxeles del video). */
float rim(vec2 d) {
  vec2 px = d / vec2(740., 720.);
  return 1. - (softAt(uv + px) + softAt(uv + px * .5)) * .5;
}

void main() {
  float a = alphaAt(uv);
  vec3 raw = min(colorAt(uv), vec3(a));
  /* Alrededor de lo macizo el contorno se rehace con los vecinos; el brillo del hechizo queda como vino. */
  float sum = a * 2., top = a;
  vec3 around = raw * 2.;
  for (int i = 0; i < 8; i++) {
    float g = float(i) * .7854;
    vec2 q = uv + vec2(cos(g), sin(g)) * 1.5 / vec2(740., 720.);
    float n = alphaAt(q);
    sum += n;
    top = max(top, n);
    around += min(colorAt(q), vec3(n));
  }
  float solid = smoothstep(.9, 1., top);
  float edge = solid * (1. - smoothstep(.96, 1., sum * .1));
  vec3 c = mix(raw / max(a, .004), around / max(sum, .004), edge);
  a = mix(a, smoothstep(.3, .9, sum * .1), solid);
  raw = mix(raw, c * a, solid);
  float L = dot(c, vec3(.3, .59, .11));

  /* Sombras: del gris amarronado al ultramar del cielo, conservando los pliegues. */
  float dark = 1. - smoothstep(.2, .52, L);
  vec3 night = vec3(.13, .14, .285) * (L * 5.6 - .38) + vec3(.012, .016, .06);
  float hue = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  vec3 lit = mix(c, night, dark * mix(SHADOWS, SHADOWS * .3, smoothstep(.12, .4, hue)));

  /* Luces: un poco más de color y contraste; los blancos, apenas fríos. */
  lit = mix(vec3(dot(lit, vec3(.3, .59, .11))), lit, 1.04);
  float white = smoothstep(.6, .85, L) * (1. - smoothstep(.1, .25, hue));
  lit *= mix(vec3(1.), vec3(.87, .9, 1.04), white);

  /* Contraluz: cada borde toma el color de lo que tiene detrás.
     Arriba, el dorado de la banda; más abajo, el azul del cielo desde la izquierda. */
  float behindGold = GOLD * (1. - smoothstep(.36, .5, uv.y));
  float goldRim = max(rim(vec2(-4., -4.)), rim(vec2(4., -3.)) * .75);
  lit += vec3(1., .66, .2) * goldRim * behindGold;
  float skyRim = rim(vec2(-5., -6.)) * smoothstep(.36, .5, uv.y) * (1. - smoothstep(.7, .98, uv.y));
  /* En lo angosto, como el bastón, esa franja taparía medio palo. */
  vec2 far = vec2(20. / 740., 0.);
  skyRim *= mix(.18, 1., max(alphaAt(uv + far), alphaAt(uv - far)));
  lit += vec3(.26, .42, .95) * skyRim * SKY;
  /* Rebote rosado de las nubes, que sube por las piernas. */
  float floorLight = smoothstep(.68, 1., uv.y);
  lit = mix(lit, lit * vec3(.86, .82, .98) + vec3(.15, .1, .19), floorLight * BOUNCE);
  /* El orbe ilumina lo que tiene cerca, sobre todo los bordes que lo miran. */
  vec2 toOrb = (vec2(.765, .145) - uv) * vec2(1.03, 1.);
  float near = exp(-dot(toOrb, toOrb) * 11.);
  lit += mix(vec3(1., .2, .13), spell.rgb, spell.a) * near * (.1 + .3 * L + .55 * rim(normalize(toOrb) * 6.)) * ORB;

  /* El rojo vivo del hechizo es luz propia y no se toca. */
  float magic = smoothstep(.5, .6, c.r - max(c.g, c.b));
  /* Con una tarjeta señalada, ese rojo pasa al color de la sección (solo cerca del orbe). */
  float cold = max(raw.g, raw.b);
  float swap = spell.a * smoothstep(.34, .24, length(toOrb)) * smoothstep(.3, .5, c.r - max(c.g, c.b));
  raw = mix(raw, min(vec3(cold) + spell.rgb * (raw.r - cold) * 1.15, vec3(a)), swap);
  magic = max(magic, 1. - smoothstep(.75, .98, top));
  /* Las botas se disuelven en la niebla: el video las trae cortadas. */
  float fade = 1. - smoothstep(.92, .995, uv.y);
  gl_FragColor = vec4(mix(clamp(lit, 0., 1.) * a, raw, magic), a) * fade;
}`

/** Intensidad de cada luz sobre el personaje (0 = nada). */
const LIGHT = { SHADOWS: 0.85, GOLD: 0.6, SKY: 0.6, BOUNCE: 0.6, ORB: 0.55 }

/** Prepara el lienzo y devuelve la función que dibuja el cuadro actual. */
function createRenderer(canvas: HTMLCanvasElement, video: HTMLVideoElement) {
  const gl = canvas.getContext('webgl')
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    const defines = Object.entries(LIGHT).map(([name, v]) => `#define ${name} ${v.toFixed(3)}\n`).join('')
    gl.shaderSource(shader, defines + source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [name, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ]) gl.texParameteri(gl.TEXTURE_2D, name, value)
  const spell = gl.getUniformLocation(program, 'spell')
  const tint = [1, 0.2, 0.13, 0]
  let last = 0
  return () => {
    // El color del hechizo cambia de a poco, según el tiempo que pasó.
    const now = performance.now()
    const pull = (k: number) => 1 - (1 - k) ** (Math.min(100, now - last) / 16.7)
    const [hue, amount] = [pull(0.3), pull(0.22)]
    last = now
    const id = canvas.closest<HTMLElement>('.scene')?.dataset.spell
    const color = sections.find((s) => s.id === id)?.color
    if (color) [1, 3, 5].forEach((at, i) => (tint[i] += (parseInt(color.slice(at, at + 2), 16) / 255 - tint[i]) * hue))
    tint[3] += ((color ? 1 : 0) - tint[3]) * amount
    gl.uniform4f(spell, tint[0], tint[1], tint[2], tint[3])
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}

/**
 * Sombra en el piso: la silueta del cuadro actual, acostada hacia la derecha
 * (la luz del cielo entra de costado, desde la izquierda). Las medidas están en píxeles
 * del video; el lienzo es chico a propósito, así sale suave.
 */
const SHADOW = { width: 1300, height: 148, feet: 132, lean: 0.8, squash: 0.125, scale: 0.5 }

function drawShadow(g: CanvasRenderingContext2D, figure: HTMLCanvasElement) {
  const { width, height, feet, lean, squash, scale: s } = SHADOW
  g.setTransform(s, 0, 0, s, 0, 0)
  g.globalCompositeOperation = 'source-over'
  g.clearRect(0, 0, width, height)
  g.setTransform(s, 0, -lean * s, squash * s, lean * s * 720, (feet - squash * 720) * s)
  g.imageSmoothingQuality = 'high'
  if (canBlur) g.filter = 'blur(1.6px)'
  g.drawImage(figure, 0, 0, 740, 720)
  if (canBlur) g.filter = 'none'
  // Violeta azulado, más denso junto a los pies y perdiéndose a lo lejos.
  g.setTransform(s, 0, 0, s, 0, 0)
  g.globalCompositeOperation = 'source-in'
  const fade = g.createLinearGradient(0, feet, 0, feet - squash * 720)
  fade.addColorStop(0, 'rgba(70,62,150,.6)')
  fade.addColorStop(0.55, 'rgba(82,78,170,.42)')
  fade.addColorStop(1, 'rgba(100,104,196,0)')
  g.fillStyle = fade
  g.fillRect(0, 0, width, height)
}

const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  x: ((i * 61) % 100) / 100, span: 3.4 + ((i * 37) % 30) / 10, late: ((i * 53) % 60) / 10, s: 0.5 + ((i * 29) % 10) / 10,
}))
/** Chispas del hechizo, todas en un lienzo: animarlas de a una con CSS era lo más caro del menú. */
function Embers() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = ref.current!
    const g = c.getContext('2d')!
    const scene = c.closest<HTMLElement>('.scene')!
    const color = [255, 122, 58]
    let u = 0, raf = 0, last = 0
    const size = () => {
      c.width = c.clientWidth
      c.height = c.clientHeight
      u = c.clientHeight / 63
    }
    const observer = new ResizeObserver(size)
    observer.observe(c)
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (now - last < TICK || scene.dataset.view !== 'menu' || scene.dataset.paused) return
      const pull = 1 - Math.exp(-Math.min(100, now - last) / 160)
      last = now
      const to = sections.find((q) => q.id === scene.dataset.spell)?.color ?? '#ff7a3a'
      color.forEach((v, i) => (color[i] = v + (parseInt(to.slice(1 + i * 2, 3 + i * 2), 16) - v) * pull))
      const rgb = color.map(Math.round).join()
      const W = c.width - u * 8, H = c.height
      g.clearRect(0, 0, c.width, H)
      for (const e of EMBERS) {
        const t = ((now / 1000 + e.late) % e.span) / e.span
        const k = u * e.s * (1 - t * 0.7)
        const alpha = t < 0.15 ? (t / 0.15) * 0.95 : (0.95 * (1 - t)) / 0.85
        const x = e.x * W + t * u * 5, y = H * 0.96 - t * u * 34 * e.s
        g.globalAlpha = alpha
        const glow = g.createRadialGradient(x, y, 0, x, y, k * 1.3)
        glow.addColorStop(0, `rgba(${rgb},.42)`)
        glow.addColorStop(1, `rgba(${rgb},0)`)
        g.fillStyle = glow
        g.fillRect(x - k * 1.3, y - k * 1.3, k * 2.6, k * 2.6)
        g.save()
        g.translate(x, y)
        g.rotate(((45 + 185 * t) * Math.PI) / 180)
        g.fillStyle = `rgb(${rgb})`
        g.fillRect(-k * 0.31, -k * 0.31, k * 0.62, k * 0.62)
        g.restore()
      }
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [])
  return <canvas className="embers" ref={ref} />
}

/** El hechizo a los pies: un círculo que gira acostado en el piso y chispas que suben. */
function Spell() {
  const ref = useRef<HTMLDivElement>(null)
  // El dibujo es una máscara: así el color sale de --spell y puede cambiar.
  useEffect(() => {
    return whenCalm(() => {
      const c = document.createElement('canvas')
      c.width = c.height = 900
      paintSigil(c.getContext('2d')!, c.width)
      ref.current!.style.maskImage = `url(${c.toDataURL()})`
    }, 1150)
  }, [])
  return (
    <div className="spell">
      <div className="sigil"><div className="sigil-ink" ref={ref} /></div>
      <Embers />
    </div>
  )
}

/** Megumin de espaldas lanzando un hechizo, parada en la niebla. */
export function Figure({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const ground = useRef<HTMLCanvasElement>(null)
  // Hasta que haya un cuadro de video (o si no se puede reproducir) queda la imagen fija.
  const [playing, setPlaying] = useState(false)
  const asleep = useRef(paused)
  const player = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    asleep.current = paused
    if (paused) player.current?.pause()
    else if (player.current?.dataset.visible) player.current.play().catch(() => {})
  }, [paused])

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = canvas.current!
    const video = document.createElement('video')
    video.muted = true
    video.loop = true
    video.playsInline = true
    video.preload = 'auto'
    video.src = clip
    player.current = video
    const renderFigure = createRenderer(el, video)
    const shadow = ground.current!.getContext('2d')
    if (!renderFigure || !shadow) return
    const render = () => {
      renderFigure()
      drawShadow(shadow, el)
    }

    // El primer cuadro se dibuja apenas carga, antes de que la cámara baje.
    const first = () => {
      render()
      setPlaying(true)
    }
    video.addEventListener('loadeddata', first)

    let raf = 0
    let last = -1
    // Se dibuja solo cuando el video cambia de cuadro (24 por segundo), no en cada refresco del monitor.
    const synced = 'requestVideoFrameCallback' in video
    const next = () => (raf = synced ? video.requestVideoFrameCallback(loop) : requestAnimationFrame(loop))
    const stop = () => (synced ? video.cancelVideoFrameCallback(raf) : cancelAnimationFrame(raf))
    const loop = () => {
      const at = Math.floor(video.currentTime * 24)
      if (video.readyState >= 2 && (synced || at !== last)) {
        last = at
        render()
        setPlaying(true)
      }
      next()
    }
    // Solo se reproduce mientras el personaje está en pantalla.
    const observer = new IntersectionObserver(([entry]) => {
      stop()
      if (entry.isIntersecting && !calm) {
        video.dataset.visible = '1'
        if (!asleep.current) video.play().catch(() => {})
        next()
      } else {
        delete video.dataset.visible
        video.pause()
      }
    })
    observer.observe(el)
    return () => {
      stop()
      observer.disconnect()
      video.removeEventListener('loadeddata', first)
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [])

  return (
    <>
      <Fog seed={7} layer="back" />
      <div className="figure">
        <Spell />
        <canvas className={canBlur ? 'ground' : 'ground soft'} ref={ground} width={SHADOW.width * SHADOW.scale} height={SHADOW.height * SHADOW.scale} />
        <img src={still} alt="" hidden={playing} />
        <canvas ref={canvas} width={740} height={720} />
      </div>
      <Fog seed={31} layer="middle" />
      <Fog seed={58} layer="front" />
    </>
  )
}
