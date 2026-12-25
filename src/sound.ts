/**
 * Sonido hecho a mano con Web Audio: una caja de música sobre acordes lentos y
 * unos pocos efectos. Arranca apagado; la elección queda guardada.
 */
const KEY = 'sonido'
const read = () => {
  try { return localStorage.getItem(KEY) === 'si' } catch { return false }
}
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

/** Re menor, si bemol, sol menor y la suspendido. Ocho segundos cada uno. */
const CHORDS = [[38, 53, 57, 60, 64], [34, 53, 57, 62, 65], [31, 50, 58, 62, 65], [33, 52, 57, 62, 64]]
const BAR = 8
/** Notas de la caja de música: solo las que suenan bien con los cuatro acordes. */
const BELLS = [74, 77, 79, 81, 84, 86, 89]

type Rig = { ctx: BaseAudioContext; dry: GainNode; wet: GainNode }

export function makeRig(ctx: BaseAudioContext): Rig {
  const out = ctx.createDynamicsCompressor()
  out.connect(ctx.destination)
  const dry = ctx.createGain()
  dry.connect(out)
  // Eco de sala grande: ruido que se apaga.
  const tail = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = tail.getChannelData(ch)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3
  }
  const hall = ctx.createConvolver()
  hall.buffer = tail
  const wet = ctx.createGain()
  wet.gain.value = 0.5
  wet.connect(hall).connect(out)
  return { ctx, dry, wet }
}

/** Una nota con ataque y caída. */
function note({ ctx, dry, wet }: Rig, type: OscillatorType, f: number, at: number, attack: number, length: number, peak: number, cut = 6000) {
  const o = ctx.createOscillator()
  o.type = type
  o.frequency.value = f
  o.detune.value = (Math.random() - 0.5) * 9
  const low = ctx.createBiquadFilter()
  low.frequency.value = cut
  const v = ctx.createGain()
  v.gain.setValueAtTime(0.0001, at)
  v.gain.linearRampToValueAtTime(peak, at + attack)
  v.gain.exponentialRampToValueAtTime(0.0001, at + length)
  o.connect(low).connect(v)
  v.connect(dry)
  v.connect(wet)
  o.start(at)
  o.stop(at + length + 0.05)
}
const bell = (rig: Rig, midi: number, at: number, peak: number) => {
  note(rig, 'sine', hz(midi), at, 0.004, 2.4, peak)
  note(rig, 'sine', hz(midi) * 4.02, at, 0.002, 0.5, peak * 0.22)
}

export function playBar(rig: Rig, at: number, i: number) {
  const chord = CHORDS[i % CHORDS.length]
  chord.forEach((m, k) => note(rig, k ? 'triangle' : 'sine', hz(m), at, 2.6, BAR + 2.5, k ? 0.028 : 0.07, 900))
  // Cinco campanitas, con huecos: que acompañe sin llamar la atención.
  let last = -1
  for (const beat of [0.5, 1.5, 2.25, 4.5, 5.75]) {
    if (Math.random() < 0.25) continue
    let n = Math.floor(Math.random() * BELLS.length)
    if (n === last) n = (n + 2) % BELLS.length
    last = n
    bell(rig, BELLS[n], at + beat, 0.022 + Math.random() * 0.014)
  }
}

export function playWhoosh({ ctx, dry, wet }: Rig, at: number) {
  const hiss = ctx.createBuffer(1, ctx.sampleRate * 1.4, ctx.sampleRate)
  const d = hiss.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = hiss
  const band = ctx.createBiquadFilter()
  band.type = 'bandpass'
  band.Q.value = 0.9
  band.frequency.setValueAtTime(220, at)
  band.frequency.exponentialRampToValueAtTime(1500, at + 0.5)
  band.frequency.exponentialRampToValueAtTime(180, at + 1.3)
  const v = ctx.createGain()
  v.gain.setValueAtTime(0.0001, at)
  v.gain.linearRampToValueAtTime(0.09, at + 0.42)
  v.gain.exponentialRampToValueAtTime(0.0001, at + 1.3)
  src.connect(band).connect(v)
  v.connect(dry)
  v.connect(wet)
  src.start(at)
}

let on = read()
let rig: Rig | undefined
let live: AudioContext | undefined
let timer = 0
let bar = 0
let next = 0
const listeners = new Set<() => void>()

/** El navegador solo deja sonar después de un gesto: se llama desde un clic o una tecla. */
function wake() {
  if (!on || document.hidden) return
  if (!live) {
    live = new AudioContext()
    rig = makeRig(live)
    next = live.currentTime + 0.1
  }
  void live.resume()
  if (timer) return
  const ahead = () => {
    if (live!.state !== 'running') return
    next = Math.max(next, live!.currentTime)
    while (next < live!.currentTime + 1.5) {
      playBar(rig!, next, bar++)
      next += BAR
    }
  }
  setTimeout(ahead, 120)
  timer = window.setInterval(ahead, 500)
}
function rest() {
  clearInterval(timer)
  timer = 0
  void live?.suspend()
}
const ready = () => (on && live?.state === 'running' ? rig : undefined)

export const sound = {
  isOn: () => on,
  subscribe: (f: () => void) => {
    listeners.add(f)
    return () => void listeners.delete(f)
  },
  toggle() {
    on = !on
    try { localStorage.setItem(KEY, on ? 'si' : 'no') } catch { /* sin permiso para guardar */ }
    if (on) wake()
    else rest()
    listeners.forEach((f) => f())
  },
  whoosh() {
    const r = ready()
    if (r) playWhoosh(r, r.ctx.currentTime)
  },
}

/** Escucha toda la página: un toque al pasar por algo y una campanita al elegirlo. */
export function listen() {
  const target = (e: Event) => (e.target as Element).closest?.('button:not(.start), a')
  let over: Element | null | undefined
  const onOver = (e: PointerEvent) => {
    const el = target(e)
    if (el === over) return
    over = el
    const r = el && e.pointerType === 'mouse' && ready()
    if (r) note(r, 'sine', hz(93), r.ctx.currentTime, 0.003, 0.09, 0.012)
  }
  const onClick = (e: Event) => {
    const r = ready()
    if (r && target(e)) {
      bell(r, 81, r.ctx.currentTime, 0.05)
      bell(r, 86, r.ctx.currentTime + 0.07, 0.04)
    }
    wake()
  }
  const onHide = () => (document.hidden ? rest() : wake())
  addEventListener('pointerover', onOver)
  addEventListener('click', onClick)
  addEventListener('keydown', wake)
  document.addEventListener('visibilitychange', onHide)
  return () => {
    removeEventListener('pointerover', onOver)
    removeEventListener('click', onClick)
    removeEventListener('keydown', wake)
    document.removeEventListener('visibilitychange', onHide)
    rest()
  }
}
