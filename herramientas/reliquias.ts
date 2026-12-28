/**
 * Pinta los objetos de Proyectos y los deja listos para guardar en src/assets/reliquias.
 * Se abre con `npm run dev` en /herramientas/reliquias.html; `pintar(id)` devuelve la imagen.
 *
 * Cada objeto se dibuja primero liso, con volumen y luz de arriba a la izquierda (`base`). Después se repinta
 * a pinceladas que siguen esa luz, de gruesas a finas, y al final va lo que se hace a pluma (`tinta`).
 */
import { noise, type G } from '../src/scene/brush'
import { at, ball, BRASS, fill, IRON, NIGHT, oil, PAPER, pen, ring, within } from './taller'
import still from '../src/assets/megumin.webp'

/** Cuadro en unidades del panel, igual que en components/Relic.tsx, con el origen corrido para que el objeto pueda salirse. */
const BOX = { x: -30, y: -78, w: 260, h: 240 }
type Relic = { base: (g: G, art: HTMLImageElement) => void; tinta?: (g: G, art: HTMLImageElement) => void; k: number }

/* ---------- Los objetos ---------- */

const photo = (g: G, x: number, y: number, a: number, inside: () => void) => at(g, x, y, a, () => {
  fill(g, 'M-37-45H37V45H-37z', PAPER, [-30, -45], [30, 45])
  within(g, 'M-31-39H31V28H-31z', () => { fill(g, 'M-31-39H31V28H-31z', '#1d2860'); inside() })
})

const fruit = (g: G, x: number, y: number, r: number, c: string[]) => {
  ball(g, x, y, r, c)
  fill(g, `M${x - 1} ${y - r * 0.8}q1-5 4-7l1 1q-3 3-3 6z`, '#3d2a18')
}
const RED = ['#e8a184', '#b5443a', '#6e2030', '#2f1230']
const AMBER = ['#f6d58e', '#d98f3a', '#94501f', '#3d2026']
const GREEN = ['#d3d79a', '#7f9450', '#455a3c', '#1c2a34']

const keycap = (g: G, x: number, y: number, w: number, a: number, gold = false) => at(g, x, y, a, () => {
  const side = gold ? BRASS : ['#aab0c4', '#6f7690', '#363d5c']
  fill(g, `M${-w} 2L${-w + 7}-32H${w - 7}L${w} 2V24Q${w} 30 ${w - 6} 30H${-w + 6}Q${-w} 30 ${-w} 24z`, side, [-w, -10], [w * 0.6, 34])
  fill(g, `M${-w + 12}-37H${w - 12}Q${w - 6}-37 ${w - 5}-31L${w - 2} 3Q${w - 2} 9 ${w - 8} 9H${-w + 8}Q${-w + 2} 9 ${-w + 2} 3L${-w + 5}-31Q${-w + 6}-37 ${-w + 12}-37z`, gold ? BRASS.slice(0, 3) : PAPER, [-w, -37], [w * 0.8, 22])
  // Hueco para el dedo.
  fill(g, `M${-w + 13}-28Q0-22 ${w - 13}-28L${w - 9} 0Q0 5 ${-w + 9} 0z`, gold ? '#e9c878' : '#f7f3e6')
})
const caps = (g: G, x: number, y: number, a: number, label: string) => at(g, x, y, a, () => {
  g.fillStyle = NIGHT
  g.textAlign = 'center'
  g.font = `600 ${label.length > 1 ? 18 : 25}px "EB Garamond Variable", Georgia, serif`
  g.fillText(label, 0, -6)
})

const relics: Record<string, Relic> = {
  /* Las fotos de la galería y la lupa que reconoce al personaje. */
  kirei: {
    k: 3,
    base(g, art) {
      photo(g, 42, 40, -24, () => {
        ball(g, 11, -18, 9, ['#fbf3da', '#e6d9b4', '#c8bb98'])
        fill(g, 'M-31 28V8L-14-10 2 8 14-4 31 12V28z', ['#46558f', '#141c48'], [-20, -12], [10, 28])
        fill(g, 'M-14-10L-20-3-14-5-10-1-7-3z', '#eceff6')
        fill(g, 'M-31 28V19Q0 12 31 20V28z', '#0c1230')
      })
      photo(g, 158, 42, 21, () => {
        fill(g, 'M-31-39H31V28H-31z', ['#31418f', '#8d8fc0', '#d9a9a0'], [0, -39], [0, 28])
        fill(g, 'M-31 28V4H-24V-10L-19-24-14-10V4H-6V-20L1-37 8-20V4H14V-8L19-22 24-8V4H31V28z', ['#eef0f4', '#a8b0cc', '#59628f'], [-28, 0], [28, 10])
        fill(g, 'M-4 28V16A5 5 0 0 1 6 16V28z', NIGHT)
      })
      photo(g, 100, 48, -3, () => {
        fill(g, 'M-31-39H31V28H-31z', ['#24308a', '#4656b4'], [0, -39], [0, 28])
        ball(g, -6, -14, 26, ['#fbe6ac', '#e6bb62', '#c88d3c'])
        g.drawImage(art, -60, -37, 112, (112 * art.height) / art.width)
      })
      // Lupa: aro de bronce y mango de madera.
      fill(g, 'M146 113L154 107 185 141Q188 149 180 151z', ['#a5643a', '#6b3a24', '#2f1a1c'], [172, 118], [158, 138])
      fill(g, 'M145 114L153 106 160 113 152 121z', BRASS, [146, 106], [160, 121])
      const hoop = new Path2D('M97 92A34 34 0 1 0 165 92A34 34 0 1 0 97 92zM103 92A28 28 0 1 1 159 92A28 28 0 1 1 103 92z')
      g.globalAlpha = 0.2
      ball(g, 131, 92, 28, ['#ffffff', '#c3d0f2', '#7486c8'])
      g.globalAlpha = 1
      const f = g.createLinearGradient(104, 62, 158, 122)
      BRASS.slice(0, 3).concat('#e2bb68').forEach((c, i) => f.addColorStop(i / 3, c))
      g.fillStyle = f
      g.fill(hoop, 'evenodd')
    },
    tinta(g, art) {
      // El personaje va sin repintar: tan chico, a pinceladas se deshace.
      g.save()
      const lens = new Path2D('M-60-90H260V200H-60z')
      lens.arc(131, 92, 33, 0, 7)
      g.clip(lens, 'evenodd')
      at(g, 100, 48, -3, () => within(g, 'M-30-38H30V27H-30z', () => g.drawImage(art, -60, -37, 112, (112 * art.height) / art.width)))
      g.restore()
      pen(g, ring(131, 92, 34, 34), 0.7)
      pen(g, ring(131, 92, 28, 28), 0.6)
      pen(g, ring(131, 92, 22, 22, 3.5, 4.5), 2.2, '#fffdf2', 0.8)
      for (const [x, y, a] of [[42, 40, -24], [158, 42, 21], [100, 48, -3]]) at(g, x, y, a, () => { pen(g, [[-22, 36], [6, 35.5]], 0.9, NIGHT, 0.6); pen(g, [[-24, 39.5], [-6, 39]], 0.7, NIGHT, 0.5) })
    },
  },

  /* El tomo abierto y las hojas que se vuelan. */
  cattus: {
    k: 2.4,
    base(g) {
      for (const [x, y, a, k] of [[166, -6, 24, 0.85], [188, 30, -16, 0.62], [150, -28, -30, 0.5]]) at(g, x, y, a, () => {
        fill(g, 'M-17-22C-8-27 6-17 17-22V22C6 27-8 17-17 22z', PAPER, [-14, -20], [16, 22])
        fill(g, 'M-12-16C-6-19 6-12 12-15V-1C5 2-6-4-12-1z', '#27325f')
        fill(g, 'M-12 4C-6 1-3 3 0 4V17C-4 16-7 15-12 17z', '#6d7798')
        fill(g, 'M4 5C7 6 9 5 12 4V16C9 18 7 18 4 17z', '#1a2244')
      }, k)
      at(g, 58, 104, -7, () => {
        fill(g, 'M-66-34C-40-46-16-42 0-30 16-42 40-46 66-34V35C40 23 16 25 0 38-16 25-40 23-66 35z', ['#7d2c38', '#54202f', '#2a1226'], [-60, -40], [40, 36])
        fill(g, 'M-60-38C-38-49-15-46 0-34V30C-15 18-38 16-60 27z', ['#e9e1cd', '#f8f4e6', '#c9bfa9', '#8f8674'], [-60, 0], [0, 0])
        fill(g, 'M60-38C38-49 15-46 0-34V30C15 18 38 16 60 27z', ['#8f8674', '#d9d0bb', '#f8f4e6', '#d8ceb8'], [0, 0], [60, 0])
        within(g, 'M-53-32C-38-39-22-38-8-30V-7C-22-14-38-16-53-10z', () => {
          fill(g, 'M-60-45H0V0H-60z', '#e9ebee')
          for (let i = 0; i < 22; i++) { const a = i * 0.2856; fill(g, `M-30-20L${-30 + Math.cos(a) * 40} ${-20 + Math.sin(a) * 40} ${-30 + Math.cos(a + 0.11) * 40} ${-20 + Math.sin(a + 0.11) * 40}z`, '#4a5377') }
          ball(g, -30, -20, 9, ['#ffffff', '#f2f2ee'])
          fill(g, 'M-39-10V-24L-36-31-32-26H-27L-23-31-20-24V-10z', '#131a38')
        })
        fill(g, 'M-53-5C-44-9-38-10-32-10V11C-38 11-46 12-53 16z', '#7a84a6')
        fill(g, 'M-27-10C-20-9-14-7-8-3V18C-14 14-20 12-27 11z', '#232c55')
        within(g, 'M8-30C22-38 38-39 53-32V16C38 11 22 12 8 18z', () => {
          fill(g, 'M0-45H60V30H0z', ['#141b3c', '#3b4674', '#a9b1c8'], [0, -40], [0, 16])
          ball(g, 38, -20, 8, ['#ffffff', '#e8e9ea', '#c6cad6'])
          fill(g, 'M8 20V2L13-6 18 0V-6L24-16 30-5V2L37-7 44 3 53-2V20z', '#10162f')
        })
      })
    },
    tinta(g) {
      at(g, 58, 104, -7, () => {
        pen(g, [[-32.5, -22], [-32.5, -20]], 1.6, '#fff', 1)
        pen(g, [[-26.5, -22], [-26.5, -20]], 1.6, '#fff', 1)
        pen(g, [[-49, 9], [-46, -3], [-43, 5], [-39, -6], [-36, 8]], 1.6, '#f6f3e6', 0.95)
        pen(g, [[-22, 6], [-19, -3], [-14, 0], [-12, 11]], 1.4, '#f6f3e6', 0.9)
        pen(g, [[0, -33], [0, 30]], 1, NIGHT, 0.7)
        pen(g, [[-60, -38], [-38, -46], [-15, -43], [0, -34], [15, -43], [38, -46], [60, -38]], 0.6, NIGHT, 0.6)
        for (let i = 0; i < 4; i++) pen(g, [[-60 + i * 2, 28.5 + i * 1.3], [-36, 20 + i * 1.5], [-14, 23 + i * 1.6]], 0.5, '#efe6d0', 0.6)
      })
    },
  },

  /* Mancuerna de forzudo, de bochas de hierro. */
  yourfitcoach: {
    k: 2.4,
    base(g) {
      at(g, 102, 56, -19, () => {
        fill(g, 'M-40-8Q0-13 40-8V9Q0 14-40 9z', ['#a8683c', '#7a4329', '#3a1e1d'], [0, -10], [0, 12])
        for (const s of [-1, 1]) {
          fill(g, `M${s * 33}-13H${s * 44}V14H${s * 33}z`, BRASS, [0, -13], [0, 15])
          ball(g, s * 73, 0, 41, ['#d5dcec', '#8d98bb', '#424d7c', '#1a2148', '#111735'])
          // Luz que rebota desde abajo.
          g.globalAlpha = 0.6
          fill(g, `M${s * 73 - 26} 28Q${s * 73 + 6} 47 ${s * 73 + 35} 16Q${s * 73 + 12} 38 ${s * 73 - 26} 28z`, '#8390c8')
          g.globalAlpha = 1
          // Faja remachada.
          fill(g, `M${s * 65}-40.5Q${s * 83} 0 ${s * 65} 40.5L${s * 76} 41Q${s * 94} 0 ${s * 76}-41z`, BRASS, [0, -40], [0, 40])
        }
      })
    },
    tinta(g) {
      at(g, 102, 56, -19, () => {
        for (let i = 0; i < 11; i++) pen(g, [[-30 + i * 6, -10], [-26 + i * 6, 11]], 0.7, '#2a1416', 0.7)
        for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
          const t = i / 6 - 0.5
          const x = s * (70.5 + 9 * (1 - 4 * t * t))
          ball(g, x, t * 70, 1.7, ['#fff2c8', '#8f6426', '#3b2810'])
        }
        g.fillStyle = '#d7deee'
        g.globalAlpha = 0.85
        g.font = '600 21px "EB Garamond Variable", Georgia, serif'
        g.textAlign = 'center'
        g.fillText('20', -57, 10)
        g.globalAlpha = 1
      })
    },
  },

  /* La lámina a medio dibujar y el compás que la dibuja. */
  schemedraw: {
    k: 2.4,
    base(g) {
      fill(g, 'M14 22L166 8 184 112 28 128z', '#8f8776')
      fill(g, 'M12 18L164 4 180 106 26 122z', PAPER, [20, 10], [170, 120])
      fill(g, 'M164 4L180 106 166 108Q172 60 164 4z', '#f9f6ea')
      fill(g, 'M28 38L68 34 71 62 31 66z', '#8b9bd6')
      fill(g, 'M145 53L159 38 172 51 160 67z', '#d2a558')
      pen(g, [[28, 38], [68, 34], [71, 62], [31, 66], [28, 38]], 1.8, '#1d2a78', 1)
      pen(g, [[74, 46], [104, 44], [142, 52]], 1.8, '#1d2a78', 1)
      pen(g, [[135, 45], [143, 52.5], [134, 57]], 1.8, '#1d2a78', 1)
      pen(g, [[145, 53], [159, 38], [172, 51], [160, 67], [145, 53]], 1.5, '#5b3d14', 1)
      // Compás: dos patas de acero, bisagra y virola de bronce.
      fill(g, 'M104-50L110-52 71 92 66 104 67 90z', IRON, [84, 10], [98, 14])
      fill(g, 'M110-52L117-50 139 74 141 92 132 76z', ['#d6dded', '#7e89ae', '#2b345e'], [118, 14], [130, 10])
      fill(g, 'M126 46L134 44 139 76 131 78z', BRASS, [126, 60], [140, 62])
      fill(g, 'M131 78L139 76 141 94z', '#1b2245')
      fill(g, 'M83 42L93 45 88 62 79 59z', BRASS, [80, 50], [94, 54])
      ball(g, 110.5, -49, 11, BRASS)
      fill(g, 'M107-72L114-72 115-58 106-58z', BRASS, [106, 0], [116, 0])
    },
    tinta(g) {
      // El arco que viene trazando, apoyado en la lámina.
      pen(g, ring(66, 98, 75, 15, -0.2, 2.05), 1.3, '#1d2a78', 0.9)
      pen(g, ring(110.5, -49, 4, 4), 0.8)
      pen(g, [[107, -49], [114, -49]], 1)
      for (let i = 0; i < 5; i++) pen(g, [[107 + i * 1.7, -71], [107 + i * 1.7, -59]], 0.4, NIGHT, 0.5)
      for (let i = 0; i < 8; i++) pen(g, [[32 + i * 4.2, 64 - i * 0.45], [37 + i * 4.2, 55 - i * 0.45]], 0.6, '#1d2a78', 0.6)
    },
  },

  /* El puesto que vende solo. */
  'fruit-empire': {
    k: 2.4,
    base(g) {
      fill(g, 'M40 20H160V84H40z', ['#141a3c', '#2a2440'], [0, 20], [0, 84])
      fill(g, 'M34 10H42V124H34z', ['#b98a52', '#6e4327'], [34, 0], [42, 0])
      fill(g, 'M158 10H166V124H158z', ['#8a5a34', '#41251f'], [158, 0], [166, 0])
      const rows: [number, number, string[]][] = [[62, 58, AMBER], [84, 54, RED], [106, 56, GREEN], [130, 55, AMBER], [146, 60, RED], [54, 74, RED], [76, 71, GREEN], [97, 72, AMBER], [118, 72, RED], [139, 74, GREEN]]
      rows.forEach(([x, y, c]) => fruit(g, x, y, 12.5, c))
      fill(g, 'M24 80H176L166 124H34z', ['#d9b377', '#a97545', '#5e3827'], [40, 78], [140, 130])
      fill(g, 'M24 80H176L174 88H26z', '#e8cb92')
      fill(g, 'M34 108L166 108 164 113 35 113z', '#4c2c22')
      // Cartel de precio, clavado en el cajón.
      at(g, 60, 98, -4, () => fill(g, 'M-14-9H14V9H-14z', PAPER, [-10, -9], [12, 9]))
      for (let i = 0; i < 8; i++) {
        const a = 34 + i * 16.5, b = 14 + i * 21.5
        const c = i % 2 ? ['#f3ecd9', '#d9cfb9', '#8e8898'] : ['#4559ae', '#2b3a86', '#131a48']
        fill(g, `M${a}-14H${a + 16.5}L${b + 21.5} 24A10.7 10 0 0 1 ${b} 24z`, c, [0, -14], [0, 34])
      }
      fill(g, 'M31-20H169L172-12H28z', ['#c99a5a', '#7b4c2c'], [0, -20], [0, -12])
    },
    tinta(g) {
      for (let i = 0; i <= 8; i++) pen(g, [[34 + i * 16.5, -12], [14 + i * 21.5, 24]], 0.6, NIGHT, 0.55)
      for (const x of [88, 120, 150]) pen(g, [[x, 89], [100 + (x - 100) * 0.92, 123]], 0.7, '#2c1719', 0.6)
      for (let i = 0; i < 9; i++) pen(g, [[40 + i * 14, 95 + (i % 3) * 3], [50 + i * 14, 95.5 + (i % 3) * 3]], 0.4, '#3a201b', 0.5)
      at(g, 60, 98, -4, () => { pen(g, [[-8, -2], [8, -2.5]], 0.9); pen(g, [[-8, 3], [2, 3]], 0.8) })
    },
  },

  /* Una caja fuerte que pasa por la cinta, con la etiqueta en blanco: «Steal a ___». */
  steala: {
    k: 2.4,
    base(g) {
      // Cinta.
      fill(g, 'M4 104L34 88H196L184 104z', ['#3a4060', '#1b2040'], [0, 88], [0, 104])
      fill(g, 'M4 104H184L196 88V104Q196 122 182 122H14Q0 122 4 104z', ['#2a3050', '#0f1430'], [0, 104], [0, 122])
      for (let i = 0; i < 6; i++) ball(g, 22 + i * 31, 113, 7, ['#cdd4e6', '#6b7599', '#262e56'])
      // Caja: techo, costado y frente.
      fill(g, 'M42 0L64-18H156L134 0z', ['#8f9abd', '#4d5885'], [60, -18], [140, 0])
      fill(g, 'M134 0L156-18V78L134 98z', ['#262f5a', '#0e1433'], [134, 0], [156, 60])
      fill(g, 'M42 0H134V98H42z', ['#6c78a4', '#3b4674', '#1a2147'], [44, 0], [130, 100])
      fill(g, 'M50 8H126V90H50z', ['#525e8c', '#2d3763', '#181f44'], [52, 8], [124, 92])
      for (const y of [20, 66]) fill(g, `M45 ${y}H54V${y + 14}H45z`, BRASS, [45, 0], [55, 14 + y])
      // Volante y cerradura.
      ball(g, 90, 46, 21, BRASS)
      ball(g, 90, 46, 15.5, ['#39457a', '#222b56', '#141a3a'])
      for (let i = 0; i < 5; i++) at(g, 90, 46, i * 72 + 10, () => { fill(g, 'M-2-2H2V-26H-2z', BRASS, [-3, 0], [3, 0]); ball(g, 0, -27, 4, BRASS) })
      ball(g, 90, 46, 6.5, BRASS)
      // Etiqueta colgando de la esquina.
      at(g, 160, 26, 14, () => { fill(g, 'M-16-4L-6-14H16V50H-16z', '#7d7565'); fill(g, 'M-18-6L-8-16H14V48H-18z', PAPER, [-16, -14], [14, 48]); ball(g, -2, -7, 3, ['#9a7a3a', '#3c2a14']) })
      for (const [x, y] of [[164, 84], [176, 90]]) { fill(g, `M${x - 10} ${y}a10 4.5 0 1 0 20 0v4a10 4.5 0 1 1-20 0z`, '#7a5120'); fill(g, `M${x - 10} ${y}a10 4.5 0 1 0 20 0a10 4.5 0 1 0-20 0z`, BRASS.slice(0, 3), [x - 10, y - 4], [x + 10, y + 4]) }
    },
    tinta(g) {
      pen(g, [[50, 8], [126, 8], [126, 90], [50, 90], [50, 8]], 0.8, '#0b1030', 0.8)
      pen(g, [[42, 0], [134, 0], [134, 98]], 0.7, '#cdd5ea', 0.55)
      for (const [x, y] of [[46, 4], [130, 4], [46, 94], [130, 94]]) ball(g, x, y, 1.5, ['#e6ebf6', '#39436e'])
      pen(g, [[134, 0], [146, 8], [158, 19]], 0.9, '#e6d6ae', 0.95)
      at(g, 160, 26, 14, () => {
        g.fillStyle = NIGHT
        g.textAlign = 'center'
        g.font = '600 11px "EB Garamond Variable", Georgia, serif'
        g.fillText('Steal', -2, 10)
        g.fillText('a', -2, 21)
        pen(g, [[-12, 35], [8, 34.5]], 1.1)
      })
    },
  },

  /* La hoja recién hecha, la pluma y el lacre. */
  makeyourcv: {
    k: 2.4,
    base(g) {
      at(g, 104, 60, 9, () => fill(g, 'M-46-64H46V64H-46z', ['#b5ab97', '#8a816f'], [-40, -60], [40, 60]))
      at(g, 94, 56, -6, () => {
        fill(g, 'M-46-66H34L48-52V64Q10 60-46 66z', PAPER, [-40, -60], [50, 66])
        fill(g, 'M34-66Q36-56 48-52 40-50 33-54z', '#a89e8a')
        fill(g, 'M-39-58H-13V-30H-39z', ['#5c6cae', '#27326e'], [-39, -58], [-13, -30])
        ball(g, -26, -47, 5.5, ['#f0d9bd', '#c79b7c', '#7e5648'])
        fill(g, 'M-37-30Q-35-41-26-41-17-41-15-30z', '#151c42')
        fill(g, 'M-33-50Q-32-57-26-57-19-57-19-49-23-53-33-50z', '#1c1420')
      })
      // Lacre.
      fill(g, 'M62 106Q60 96 70 95 76 90 84 94 94 94 95 103 101 110 95 117 93 127 83 126 75 131 69 125 58 124 60 114z', RED.slice(0, 3), [66, 94], [92, 128])
      ball(g, 78, 110, 10.5, ['#7c2733', '#a43f41', '#5e1c2b'])
      // Pluma de ganso.
      at(g, 112, 86, -57, () => {
        fill(g, 'M0 0L12-2.500H40V2.500H12z', ['#f2ddb0', '#a8834a'], [0, -3], [0, 3])
        fill(g, 'M28-1C40-20 78-30 122-13 110-8 116-6 106-2 98 0 101 5 91 7 82 5 80 13 68 12 50 14 38 9 28 2z', ['#f3f1ea', '#c3cae0', '#6a78ae', '#37427c'], [60, -22], [70, 14])
      })
    },
    tinta(g) {
      at(g, 94, 56, -6, () => {
        g.fillStyle = NIGHT
        g.font = '600 12px "EB Garamond Variable", Georgia, serif'
        g.fillText('Currículum', -8, -44, 42)
        pen(g, [[-7, -38], [18, -38.5]], 0.8, NIGHT, 0.7)
        const row = (x: number, y: number, w: number) => { for (let q = x; q < x + w; q += 7 + ((q * 3) % 5)) pen(g, [[q, y], [Math.min(q + 5 + ((q * 7) % 4), x + w), y - 0.3]], 0.9, NIGHT, 0.62) }
        for (const [y, w] of [[-9, 42], [-2, 36], [5, 40], [24, 38], [31, 30], [38, 34]]) row(-38, y, w)
        for (const y of [-18, 15]) pen(g, [[-38, y], [-10, y - 0.5]], 1.5, '#8f6426', 0.95)
      })
      pen(g, ring(78, 110, 10.5, 10.5), 0.7, '#3a0f1d', 0.7)
      at(g, 78, 110, -8, () => { g.fillStyle = '#e2a08c'; g.globalAlpha = 0.85; g.textAlign = 'center'; g.font = '600 13px "EB Garamond Variable", Georgia, serif'; g.fillText('CV', 0, 4.5); g.globalAlpha = 1 })
      at(g, 112, 86, -57, () => {
        pen(g, [[10, 0], [60, -5], [118, -12]], 1, '#fbf8ee', 0.9)
        for (let i = 0; i < 17; i++) { const x = 38 + i * 4.3; pen(g, [[x, -2 - i * 0.55], [x + 9, -13 + Math.abs(i - 7) * 0.5]], 0.4, '#2d3870', 0.5); pen(g, [[x, -2 - i * 0.55], [x + 8, 7 - i * 0.5]], 0.4, '#1c2454', 0.5) }
      })
    },
  },

  /* Su atajo: Ctrl + Alt + C. */
  'command-center': {
    k: 2.4,
    base(g) {
      keycap(g, 56, 36, 41, -9)
      keycap(g, 146, 32, 37, 8)
      keycap(g, 104, 92, 33, -3, true)
    },
    tinta(g) {
      caps(g, 56, 36, -9, 'Ctrl')
      caps(g, 146, 32, 8, 'Alt')
      caps(g, 104, 92, -3, 'C')
      for (const [x, y, w, a] of [[56, 36, 41, -9], [146, 32, 37, 8], [104, 92, 33, -3]]) at(g, x, y, a, () => {
        for (let i = 0; i < w / 2.2; i++) { const q = -w + 4 + i * 4.3; if (q < w - 6) pen(g, [[q, 27 - noise(i, x) * 3], [q + 5, 13 + noise(i, y) * 3]], 0.55, NIGHT, 0.45) }
      })
    },
  },

  /* Una caja de música: el cilindro que toca solo, la manivela y las notas que salen. */
  melodia: {
    k: 2.4,
    base(g) {
      const wood = ['#a5643a', '#6b3a24', '#2f1a1c']
      // Tapa abierta, con el forro azul.
      fill(g, 'M36 42L46-14H158L168 42z', wood, [46, -14], [150, 46])
      fill(g, 'M45 37L53-6H151L159 37z', ['#46558f', '#24308a', '#141c48'], [60, -6], [130, 40])
      // Caja y su hueco.
      fill(g, 'M24 46H180L172 62H32z', ['#c98a55', '#8a5030'], [40, 46], [150, 62])
      fill(g, 'M38 49H166L161 59H43z', '#1c1124')
      fill(g, 'M32 62H172L170 112Q170 116 164 116H40Q34 116 34 112z', wood, [50, 62], [160, 120])
      fill(g, 'M44 73H160V104H44z', ['#8a5030', '#5a2f22'], [44, 73], [120, 108])
      // Cilindro de bronce.
      fill(g, 'M48 44H156Q162 44 162 51Q162 58 156 58H48Q42 58 42 51Q42 44 48 44z', BRASS.slice(0, 3), [90, 43], [96, 58])
      // Manivela.
      fill(g, 'M171 78H186V86H171z', BRASS, [171, 78], [186, 86])
      fill(g, 'M183 80L190 80 196 100 189 102z', BRASS, [183, 80], [196, 102])
      ball(g, 195, 104, 8, ['#e8a184', '#b5443a', '#6e2030', '#2f1230'])
      ball(g, 102, 89, 9, BRASS)
      for (const x of [44, 160]) ball(g, x, 116, 6, BRASS)
      // Notas.
      for (const [x, y, r] of [[34, 6, 10], [176, 12, 9], [104, 14, 11]]) {
        ball(g, x, y, r, BRASS)
        fill(g, `M${x + r - 4} ${y}V${y - r * 3.2}q${r * 1.6} ${r * 0.4} ${r * 1.3} ${r * 1.8}q-${r * 0.3}-${r * 0.9}-${r * 1.3 - 4}-${r}V${y}z`, BRASS, [x, y - r * 3], [x + r * 2, y])
      }
    },
    tinta(g) {
      for (let i = 0; i < 40; i++) { const x = 52 + i * 2.6, y = 47 + noise(i, 3) * 9; pen(g, [[x, y], [x + 0.8, y + 0.6]], 1.6, '#4f3515', 0.9) }
      pen(g, [[32, 62], [172, 62]], 0.8)
      pen(g, [[44, 73], [160, 73], [160, 104], [44, 104], [44, 73]], 0.7, '#e2bb68', 0.9)
      pen(g, ring(102, 89, 9, 9), 0.7)
      pen(g, ring(102, 89, 14, 12), 0.6, '#e2bb68', 0.8)
    },
  },
}

/* ---------- Pintura ---------- */

async function pintar(id: string) {
  const art = new Image()
  art.src = still
  await art.decode()
  await document.fonts.load('600 20px "EB Garamond Variable"')
  const { k, base, tinta } = relics[id]
  const c = document.createElement('canvas')
  c.width = BOX.w * k
  c.height = BOX.h * k
  const prep = (g: G) => { g.scale(k, k); g.translate(-BOX.x, -BOX.y) }
  const g = c.getContext('2d', { willReadFrequently: true })!
  prep(g)
  base(g, art)
  const done = oil(c, k, id.length * 13 + 3)
  const t = done.getContext('2d')!
  prep(t)
  tinta?.(t, art)
  return done
}

import('@fontsource-variable/eb-garamond').then(async () => {
  for (const id of Object.keys(relics)) {
    const c = await pintar(id)
    c.id = id
    c.style.width = '620px'
    document.body.append(c)
  }
  document.title = 'listo'
})
Object.assign(window, { reliquia: (id: string) => (document.getElementById(id) as HTMLCanvasElement).toDataURL('image/webp', 0.86) })
