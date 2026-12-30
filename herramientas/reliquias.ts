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

const RED = ['#e8a184', '#b5443a', '#6e2030', '#2f1230']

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
  /* MusicPlayer: el disco y los auriculares. */
  musicplayer: {
    k: 2.4,
    base(g) {
      const shell = ['#e8a184', '#b5443a', '#6e2030', '#2f1230']
      ball(g, 100, 62, 64, ['#59628f', '#1d2352', '#0c1030'])
      ball(g, 100, 62, 24, BRASS)
      ball(g, 100, 62, 5, ['#2f1a1c', '#10173a'])
      // Arco de los auriculares, por encima del disco.
      fill(g, 'M18 74C10-52 190-52 182 74L168 74C174-30 26-30 32 74z', BRASS.slice(0, 3), [40, -30], [170, 70])
      for (const [x, a] of [[26, 8], [174, -8]]) at(g, x, 88, a, () => {
        fill(g, 'M-20-18Q-20-30-8-30H8Q20-30 20-18V18Q20 30 8 30H-8Q-20 30-20 18z', shell, [-20, -30], [20, 30])
        fill(g, x < 100 ? 'M20-22Q34-20 34 0T20 22z' : 'M-20-22Q-34-20-34 0T-20 22z', ['#46558f', '#141c48'], [-20, -20], [30, 20])
        ball(g, 0, 0, 8, BRASS)
      })
    },
    tinta(g) {
      for (const r of [34, 43, 52, 59]) pen(g, ring(100, 62, r, r, 0.5, 2.7), 0.7, '#aeb8d2', 0.6)
      for (const r of [39, 55]) pen(g, ring(100, 62, r, r, 3.7, 5.6), 0.7, '#aeb8d2', 0.5)
      pen(g, ring(100, 62, 24, 24), 0.8, '#4f3515')
      pen(g, ring(100, 62, 64, 64), 0.8)
    },
  },

  /* Speed Slash: la hoja cruzada, con la estela del corte. */
  'speed-slash': {
    k: 2.4,
    base(g) {
      const acid = ['#f4ff9a', '#d4ff1f', '#7ea400']
      fill(g, 'M8 112Q70 20 198-22Q96 44 40 118z', acid, [20, 110], [190, -20])
      at(g, 104, 50, -36, () => {
        fill(g, 'M-34-7H86Q104-6 112 4L-34 7z', ['#ffffff', '#c3cbe0', '#6f7690'], [0, -8], [0, 8])
        fill(g, 'M-42-17H-32V17H-42z', BRASS, [-42, -17], [-32, 17])
        fill(g, 'M-92-8H-42V8H-92z', ['#46558f', '#141c48'], [-92, -8], [-92, 8])
        ball(g, -96, 0, 9, BRASS)
      })
      for (const [x, y, w] of [[18, 40, 40], [34, 66, 30], [128, 96, 46], [150, 72, 34]]) fill(g, `M${x} ${y}h${w}l-6 5h-${w}z`, acid, [x, y], [x + w, y])
    },
    tinta(g) {
      pen(g, [[72, 72], [170, 1]], 0.8, '#ffffff', 0.9)
      for (let i = 0; i < 7; i++) at(g, 104, 50, -36, () => pen(g, [[-88 + i * 7, -8], [-82 + i * 7, 8]], 1.2, '#e2bb68', 0.9))
    },
  },

  /* Paloma Retoma: la paloma, con una miga en el pico. */
  'paloma-retoma': {
    k: 2.4,
    base(g) {
      const grey = ['#eef0f6', '#a8b0cc', '#59628f', '#2b3260']
      fill(g, 'M20 58L66 56 80 92 30 86z', ['#8d96bb', '#3b447a'], [20, 58], [70, 92])
      fill(g, 'M52 62Q70 30 116 44Q132 0 158 8Q178 18 168 44Q178 92 128 104Q76 112 52 62z', grey, [80, 10], [150, 104])
      fill(g, 'M128 40Q150 52 168 40Q172 62 158 72Q136 68 128 40z', ['#7fd0b4', '#7a5aa8'], [130, 44], [166, 68])
      fill(g, 'M66 58Q108 40 140 70Q110 96 62 82L40 90z', ['#c3cbe0', '#59628f'], [80, 50], [110, 94])
      fill(g, 'M166 22L190 30 167 34z', BRASS, [166, 22], [190, 34])
      ball(g, 154, 24, 5, ['#f4a24a', '#b5443a', '#2f1230'])
      for (const x of [94, 118]) fill(g, `M${x} 100h7l1 16h10v5h-24v-5h8z`, ['#e8a184', '#b5443a'], [x, 100], [x + 8, 121])
      ball(g, 192, 34, 6, ['#f6d58e', '#d98f3a', '#94501f'])
    },
    tinta(g) {
      pen(g, ring(154, 24, 2.5, 2.5), 1.6, '#0c1138')
      for (const [y, x] of [[66, 130], [74, 122], [82, 108]]) pen(g, [[64, y - 6], [x, y]], 0.8, '#2b3260', 0.8)
    },
  },

  /* Under the Blanket: la manta levantada y lo que mira desde abajo. */
  'under-the-blanket': {
    k: 2.4,
    base(g) {
      const quilt = ['#6f86d8', '#31418f', '#141c48']
      ball(g, 168, -4, 20, ['#fbf3da', '#e6d9b4', '#c8bb98'])
      fill(g, 'M10 116Q14 40 70 22Q120 2 158 48Q184 76 192 116z', quilt, [50, 20], [170, 120])
      fill(g, 'M58 108Q62 66 102 62Q146 62 150 108z', '#07070f')
      for (const x of [86, 122]) ball(g, x, 88, 9, ['#fff6b0', '#f2c230', '#94501f'])
      for (const [x, y] of [[42, 70], [76, 38], [128, 36], [166, 86], [30, 100]]) fill(g, `M${x} ${y - 8}l2.500 5.500 6 .8-4.500 4 1.200 6-5.200-3-5.200 3 1.200-6-4.500-4 6-.8z`, BRASS, [x - 8, y - 8], [x + 8, y + 8])
      fill(g, 'M4 108H198Q204 116 198 124H4Q-2 116 4 108z', PAPER, [4, 108], [190, 124])
    },
    tinta(g) {
      for (const x of [86, 122]) pen(g, [[x, 83], [x, 93]], 2.2, '#0c1138')
      pen(g, [[58, 108], [66, 80], [84, 66], [102, 62], [124, 65], [142, 80], [150, 108]], 1, '#8d96d8', 0.8)
      for (let i = 0; i < 26; i++) pen(g, [[12 + i * 7, 112], [16 + i * 7, 112]], 0.6, '#8f6426', 0.8)
    },
  },

  /* 100 mil hinchas: el bombo y la bandera. */
  hinchas: {
    k: 2.4,
    base(g) {
      const sky = ['#cfe8fb', '#7ab6e8', '#3f6fb4']
      fill(g, 'M150 110L156-28 162-28 158 110z', BRASS, [150, -28], [162, 110])
      for (let i = 0; i < 3; i++) fill(g, `M156 ${-28 + i * 15}Q126 ${-40 + i * 15} 96 ${-24 + i * 15}T40 ${-24 + i * 15}V${-9 + i * 15}Q70 ${-18 + i * 15} 96 ${-9 + i * 15}T155 ${-13 + i * 15}z`, i === 1 ? PAPER : sky, [40, -30 + i * 15], [150, -6 + i * 15])
      ball(g, 98, -2, 6, BRASS)
      ball(g, 94, 74, 52, ['#cfe8fb', '#7ab6e8', '#3f6fb4', '#1d2860'])
      ball(g, 94, 74, 38, ['#ffffff', '#f2ecdc', '#c8bb98'])
      fill(g, 'M172 42L178 46 134 92 130 88z', ['#c98a55', '#6b3a24'], [172, 42], [132, 90])
      ball(g, 132, 90, 9, ['#e8a184', '#b5443a', '#6e2030'])
    },
    tinta(g) {
      pen(g, ring(94, 74, 52, 52), 1.6, '#e2bb68')
      pen(g, ring(94, 74, 39, 39), 1, '#8f6426')
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; pen(g, [[94 + Math.cos(a) * 40, 74 + Math.sin(a) * 40], [94 + Math.cos(a + 0.3) * 51, 74 + Math.sin(a + 0.3) * 51]], 1, '#fbf8ee', 0.9) }
      at(g, 94, 76, -6, () => { g.fillStyle = NIGHT; g.textAlign = 'center'; g.font = '600 22px "EB Garamond Variable", Georgia, serif'; g.fillText('100 mil', 0, 6) })
    },
  },

  /* I Want That Castle Now!: el castillo que se disputa. */
  'castle-now': {
    k: 2.4,
    base(g) {
      const stone = ['#eef0f4', '#a8b0cc', '#59628f']
      const red = ['#e8a184', '#b5443a', '#6e2030']
      fill(g, 'M56 118V44H66V54H78V44H90V54H104V44H116V54H128V44H142V118z', stone, [60, 40], [140, 120])
      for (const x of [24, 134]) {
        fill(g, `M${x} 118V26H${x + 42}V118z`, stone, [x, 30], [x + 42, 110])
        fill(g, `M${x - 7} 28L${x + 21}-18 ${x + 49} 28z`, red, [x, -10], [x + 42, 28])
        fill(g, `M${x + 20}-18V-44H${x + 23}V-18z`, BRASS, [x + 20, -44], [x + 23, -18])
        fill(g, `M${x + 23}-44L${x + 48}-37 ${x + 23}-29z`, x < 90 ? ['#7ab6e8', '#24308a'] : red, [x + 23, -44], [x + 48, -29])
      }
      fill(g, 'M80 118V92Q80 74 99 74Q118 74 118 92V118z', ['#6b3a24', '#2f1a1c'], [80, 76], [116, 118])
      ball(g, 99, 30, 11, BRASS)
      fill(g, 'M88 24l4-12 7 8 7-8 4 12z', BRASS, [88, 12], [110, 26])
    },
    tinta(g) {
      for (const x of [45, 155]) fill(g, `M${x - 5} 68V54Q${x} 46 ${x + 5} 54V68z`, '#141c48')
      for (let y = 62; y < 116; y += 13) for (let x = 60; x < 138; x += 19) pen(g, [[x + (y % 2) * 8, y], [x + 9 + (y % 2) * 8, y]], 0.6, '#3b447a', 0.7)
      for (const x of [99]) pen(g, [[x, 76], [x, 118]], 0.8, '#e2bb68', 0.8)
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
