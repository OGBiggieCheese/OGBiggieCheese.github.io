/**
 * Pinta los objetos de Habilidades y Trayectoria (uno por medallón) y los deja listos para src/assets/medallones.
 * Se abre con `npm run dev` en /herramientas/medallones.html. Igual que reliquias.ts: liso, óleo y tinta.
 *
 * Se ven a unos 80 píxeles, y en el celular a 45: una silueta clara y pocos detalles. Cuadro de 100 x 100.
 */
import { type G } from '../src/scene/brush'
import { at, ball, BRASS, fill, IRON, NIGHT, oil, PAPER, pen, ring, type Stops } from './taller'

type Piece = { base: (g: G) => void; tinta?: (g: G) => void }
const K = 3.2
/** Aire alrededor, para lo que se sale del cuadro. */
const PAD = 8

const WOOD = ['#d3a567', '#96603a', '#4c2c23']
const DARKWOOD = ['#8a5a3c', '#54332a', '#2a1a20']
const BLUE = ['#7f9be0', '#3f58ae', '#1c2a66']
const RED = ['#e08f76', '#b0433a', '#5e1c2b']
const LEAF = ['#c3cc94', '#738a55', '#34493c']
const STONE = ['#f1efe8', '#c4c9d4', '#7f8aa5']

const letter = (g: G, t: string, x: number, y: number, size: number, color = NIGHT) => {
  g.fillStyle = color
  g.textAlign = 'center'
  g.font = `700 ${size}px "EB Garamond Variable", Georgia, serif`
  g.fillText(t, x, y)
}
const box = (g: G, x: number, y: number, w: number, h: number, c: Stops) => fill(g, `M${x} ${y}h${w}v${h}h${-w}z`, c, [x, y], [x + w, y + h])
/** Vara de grosor parejo. */
const rod = (g: G, d: string, w: number, color: string) => {
  g.strokeStyle = color
  g.lineWidth = w
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.stroke(new Path2D(d))
}

/** Tipo de imprenta: un prisma de plomo con la letra en la cara de arriba. */
const SORTS = [[19, 24, 2, 'TS'], [81, 28, -3, 'JS'], [50, 38, 0, 'Py']] as const

const pieces: Record<string, Piece> = {
  /* ---------- Habilidades ---------- */

  /* Interfaces: una ventana con la luz prendida. */
  interfaces: {
    base(g) {
      fill(g, 'M25 40L3 48V96L25 88z', BLUE, [3, 40], [25, 96])
      fill(g, 'M75 40L97 48V96L75 88z', ['#4c66bd', '#26367c', '#131c4c'], [75, 40], [97, 96])
      fill(g, 'M21 92V40Q21 9 50 3Q79 9 79 40V92z', WOOD, [21, 5], [79, 92])
      fill(g, 'M29 86V42Q29 18 50 12Q71 18 71 42V86z', ['#fdf0bd', '#f3c566', '#cf8738'], [40, 14], [56, 86])
      box(g, 47.5, 10, 5, 78, WOOD)
      box(g, 28, 42, 44, 5, WOOD)
      box(g, 28, 64, 44, 4, WOOD)
      box(g, 14, 88, 72, 9, WOOD)
    },
    tinta(g) {
      for (const y of [58, 66, 74, 82]) { pen(g, [[7, y + 1], [21, y - 4]], 1.1, NIGHT, 0.6); pen(g, [[79, y - 4], [93, y + 1]], 1.1, NIGHT, 0.6) }
      pen(g, [[29, 86], [29, 42], [36, 21], [50, 12], [64, 21], [71, 42], [71, 86]], 1, '#3a1f1a', 0.7)
      pen(g, [[34, 60], [43, 50]], 1.4, '#fffdf0', 0.8)
    },
  },

  /* Maquetado: una maqueta de papel, con sus pestañas para pegar. */
  maquetado: {
    base(g) {
      fill(g, 'M2 76L44 62L98 76L52 96z', WOOD, [10, 66], [80, 96])
      fill(g, 'M52 96L98 76V81L52 101 2 81V76z', '#4c2c23')
      fill(g, 'M20 42L35 16L51 50V88L20 75z', ['#fffdf3', '#ece5d3'], [20, 20], [50, 88])
      fill(g, 'M51 50L84 38V72L51 88z', ['#c6c0b4', '#948f92'], [51, 40], [84, 86])
      fill(g, 'M35 16L69 7L86 39L51 51z', BLUE.slice(0, 2), [40, 10], [78, 50])
      fill(g, 'M35 16L51 51 48 55 33 24 18 47 16 42z', '#2a3a86')
      fill(g, 'M29 56L40 60V83L29 78z', '#26336e')
      fill(g, 'M60 58L73 53V66L60 71z', '#26336e')
      fill(g, 'M51 88L84 72 90 76 58 92z', PAPER, [51, 80], [90, 90])
    },
    tinta(g) {
      pen(g, [[51, 51], [51, 87]], 0.9, NIGHT, 0.6)
      pen(g, [[53, 87], [84, 72]], 0.8, '#8a2f35', 0.8)
      for (let i = 1; i < 5; i++) pen(g, [[35 + i * 3.2, 16 + i * 7], [69 + i * 3.4, 7 + i * 6.4]], 0.7, '#182457', 0.55)
      pen(g, [[66.5, 56], [66.5, 68]], 1, '#ddd6c6', 0.9)
      pen(g, [[60, 64], [73, 59]], 1, '#ddd6c6', 0.9)
    },
  },

  /* Lenguajes: tres tipos de imprenta. */
  lenguajes: {
    base(g) {
      for (const [x, y, a] of SORTS) at(g, x, y, a, () => {
        fill(g, 'M-17 6H17V62H-17z', ['#c3cbe0', '#76819f', '#353e68'], [-17, 6], [17, 62])
        fill(g, 'M-17 42H17V47H-17z', '#232b55')
        fill(g, 'M-17 6L-13-18H13L17 6z', ['#fbf4de', '#dcc795'], [-13, -18], [14, 8])
      })
    },
    tinta(g) {
      for (const [x, y, a, t] of SORTS) at(g, x, y, a, () => {
        letter(g, t, 0, 1.5, 21)
        pen(g, [[-17, 6], [17, 6]], 1, NIGHT, 0.6)
        pen(g, [[-14, 11], [-14, 36]], 1.3, '#f4f6fc', 0.7)
      })
    },
  },

  /* Servidor: el timbre del mostrador. Se pide, y alguien atiende. */
  servidor: {
    base(g) {
      box(g, 46, 14, 8, 18, IRON)
      ball(g, 50, 14, 8.5, BRASS)
      fill(g, 'M10 74Q10 27 50 27Q90 27 90 74z', ['#fff0b8', '#dfae52', '#9a6a28', '#553714'], [22, 30], [84, 82])
      fill(g, 'M4 73H96V79Q96 82 92 82H8Q4 82 4 79z', BRASS, [4, 72], [96, 84])
      fill(g, 'M8 82H92L97 95H3z', DARKWOOD, [8, 82], [92, 95])
    },
    tinta(g) {
      pen(g, [[24, 62], [29, 47], [40, 37]], 3.4, '#fffbe6', 0.85)
      pen(g, [[10, 73], [90, 73]], 0.9, '#3d250e', 0.7)
      for (let i = 0; i < 7; i++) pen(g, [[72 + i * 2.6, 70], [66 + i * 3, 52 + i * 2]], 0.8, '#4a2f10', 0.5)
    },
  },

  /* Datos: un fichero de biblioteca con un cajón abierto. */
  datos: {
    base(g) {
      fill(g, 'M12 13L25 4H92L79 13z', '#dcb277')
      fill(g, 'M79 13L92 4V86L79 96z', DARKWOOD, [79, 10], [92, 90])
      box(g, 12, 13, 67, 83, WOOD)
      for (const x of [17, 47.5]) for (const y of [18, 44, 70]) if (x > 20 || y !== 44) box(g, x, y, 27, 21, ['#b98650', '#7d4d31'])
      box(g, 17, 44, 27, 21, '#1c1220')
      // El cajón abierto y sus fichas.
      for (let i = 0; i < 4; i++) fill(g, `M${12 - i * 1.6} ${39 + i * 2.6}h26v18h-26z`, i % 2 ? PAPER : '#fffaf0', [10, 38], [38, 62])
      fill(g, 'M17 50L4 56V80L17 66z', '#4c2c23')
      box(g, 3, 56, 33, 25, ['#e3b87a', '#a06a40'])
    },
    tinta(g) {
      const pull = (x: number, y: number) => { fill(g, `M${x - 6} ${y - 5}h12v6h-12z`, '#f6efdb'); ball(g, x, y + 6, 2.8, BRASS) }
      for (const [x, y] of [[30.5, 26], [61, 26], [61, 52], [30.5, 78], [61, 78]]) pull(x, y)
      pull(19.5, 66)
      for (const x of [17, 47.5]) for (const y of [18, 70]) pen(g, [[x, y + 21], [x + 27, y + 21], [x + 27, y]], 0.9, '#2c1719', 0.75)
      pen(g, [[3, 81], [36, 81], [36, 56]], 1, '#2c1719', 0.8)
    },
  },

  /* 3D en la web: un poliedro tallado. */
  '3d': {
    base(g) {
      const o = Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 - Math.PI / 2; return [50 + Math.cos(a) * 46, 50 + Math.sin(a) * 46] })
      const n = [0, 1, 2].map((i) => { const a = (i * Math.PI * 2) / 3 - Math.PI / 2; return [50 + Math.cos(a) * 27, 50 + Math.sin(a) * 27] })
      const tri = (a: number[], b: number[], c: number[], color: string) => fill(g, `M${a}L${b}L${c}z`, color)
      tri(o[0], o[1], n[0], '#cfd9f3'); tri(o[5], o[0], n[0], '#fbfaf2')
      tri(o[1], n[1], n[0], '#8ea3dc'); tri(o[1], o[2], n[1], '#4b61ab')
      tri(o[2], o[3], n[1], '#202d68'); tri(o[3], n[2], n[1], '#33458c')
      tri(o[3], o[4], n[2], '#2a3874'); tri(o[4], o[5], n[2], '#7288c8')
      tri(o[5], n[0], n[2], '#dfe5f5'); tri(n[0], n[1], n[2], '#a9b9e6')
    },
    tinta(g) {
      const o = Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 - Math.PI / 2; return [50 + Math.cos(a) * 45.5, 50 + Math.sin(a) * 45.5] })
      const n = [0, 1, 2].map((i) => { const a = (i * Math.PI * 2) / 3 - Math.PI / 2; return [50 + Math.cos(a) * 27, 50 + Math.sin(a) * 27] })
      for (const path of [[...o, o[0]], [...n, n[0]], [o[0], n[0]], [o[1], n[0]], [o[5], n[0]], [o[1], n[1]], [o[2], n[1]], [o[3], n[1]], [o[3], n[2]], [o[4], n[2]], [o[5], n[2]]]) pen(g, path, 1.7, '#d9aa55', 1)
    },
  },

  /* Videojuegos: la palanca de un arcade. */
  juegos: {
    base(g) {
      fill(g, 'M4 64L50 48L96 64L50 82z', ['#8a9ad0', '#465694'], [10, 52], [80, 80])
      fill(g, 'M4 64L50 82V99L4 80z', ['#3f4f90', '#222d62'], [4, 66], [50, 98])
      fill(g, 'M96 64L50 82V99L96 80z', '#141c48')
      g.save(); g.translate(41, 65); g.scale(1, 0.42); ball(g, 0, 0, 15, ['#39406a', '#141936', '#0c1028']); g.restore()
      fill(g, 'M37 65L47 28 53 30 45 66z', ['#f2f5fb', '#8c97b5', '#3a4470'], [38, 46], [51, 50])
      ball(g, 52, 21, 18, ['#ffd9c4', '#d65a45', '#a22f34', '#571527'])
      for (const [x, y] of [[66, 67], [78, 62]]) { g.save(); g.translate(x, y); g.scale(1, 0.55); ball(g, 0, 2, 7, ['#6b4a1c', '#4a3010']); ball(g, 0, -2, 7, BRASS.slice(0, 3)); g.restore() }
    },
    tinta(g) {
      pen(g, [[43, 17], [47, 11]], 3, '#fff6ea', 0.9)
      pen(g, [[4, 64], [50, 82], [96, 64]], 1, '#c9d3f2', 0.7)
    },
  },

  /* Diseño: la paleta, con el pincel atravesado. */
  diseno: {
    base(g) {
      fill(g, 'M44 12C74 4 98 24 96 52C94 80 66 96 44 92C32 90 34 80 40 74C46 66 38 58 26 62C10 67 2 58 4 44C7 26 24 17 44 12z', WOOD, [14, 14], [84, 92])
      ball(g, 30, 40, 9, ['#fffef6', '#e5dfcd', '#b9b09e'])
      ball(g, 52, 26, 9, BLUE)
      ball(g, 74, 36, 9, ['#fbe0a0', '#dfa748', '#96632a'])
      ball(g, 80, 58, 9, RED)
      ball(g, 66, 76, 8, ['#465cac', '#1d2a66', '#111a44'])
      at(g, 50, 52, 42, () => {
        fill(g, 'M-58-3.500L-14-4V4L-58 3.500z', ['#7d2c38', '#3a1424'], [0, -4], [0, 4])
        box(g, -14, -4.5, 15, 9, IRON.slice(0, 3))
        fill(g, 'M1-5Q14-7 24 0Q14 7 1 5z', ['#f2cf86', '#8a5a34'], [0, -5], [0, 6])
      })
    },
    tinta(g) {
      pen(g, [[26, 62], [38, 60], [42, 66], [38, 76], [37, 86]], 1.2, '#3a201b', 0.6)
      for (const [x, y] of [[27, 36], [49, 22], [71, 32], [77, 54]]) pen(g, [[x - 2, y + 1], [x + 3, y - 2]], 1.8, '#fffdf4', 0.75)
    },
  },

  /* Versiones: una rama que se abre, con un fruto por cada paso. */
  versiones: {
    base(g) {
      rod(g, 'M34 98C40 76 40 58 38 40S42 14 46 6', 8, '#54332a')
      rod(g, 'M33 96C38 76 38 58 36 40S40 14 45 6', 3.5, '#b98552')
      rod(g, 'M39 70C46 56 64 54 74 40S80 24 82 18', 6.5, '#54332a')
      rod(g, 'M39 68C46 54 63 52 72 39S79 24 81 18', 2.8, '#b98552')
      const leaf = (x: number, y: number, a: number, k = 1) => at(g, x, y, a, () => fill(g, 'M0 0C6-14 22-15 32 0C22 11 8 11 0 0z', LEAF, [6, -12], [22, 11]), k)
      leaf(38, 52, 196, 0.95); leaf(38, 28, 214, 0.9); leaf(46, 10, -10, 0.85); leaf(80, 26, 14, 0.62); leaf(66, 48, 56, 0.9); leaf(80, 20, -112, 0.55)
      for (const [x, y] of [[36, 84], [39, 64], [38, 38], [58, 54], [75, 38]]) ball(g, x, y, 8, ['#fff0bd', '#e2ab4c', '#8f5f24'])
    },
    tinta(g) {
      for (const [x, y] of [[36, 84], [39, 64], [38, 38], [58, 54], [75, 38]]) pen(g, [[x - 4, y - 2], [x - 1, y - 5]], 1.5, '#fffdf0', 0.9)
      for (const [x, y, a, k] of [[38, 52, 196, 0.95], [38, 28, 214, 0.9], [46, 10, -10, 0.85], [66, 48, 56, 0.9]]) at(g, x, y, a, () => pen(g, [[2, 0], [28, 0]], 1, '#24362f', 0.7), k)
    },
  },

  /* ---------- Trayectoria ---------- */

  /* Primer juego, en primaria: un trompo con su piolín. */
  trompo: {
    base(g) {
      rod(g, 'M20 88C44 98 82 96 88 82S66 70 60 84', 2.6, '#e9e0c8')
      at(g, 50, 46, 14, () => {
        box(g, -4.5, -45, 9, 18, WOOD)
        fill(g, 'M-6 32L0 50 6 32z', IRON, [-6, 32], [6, 44])
        fill(g, 'M-38-12Q-34-28 0-29Q34-28 38-12Q34 14 8 36H-8Q-34 14-38-12z', RED, [-30, -26], [30, 26])
        fill(g, 'M-38-12Q0 4 38-12L36-3Q0 14-36-3z', ['#fff6d6', '#e6c077', '#9a6a2c'], [-38, 0], [38, 0])
        fill(g, 'M-29 11Q0 25 29 11L23 19Q0 31-23 19z', BLUE, [-29, 0], [29, 0])
      })
    },
    tinta(g) { at(g, 50, 46, 14, () => pen(g, [[-26, -17], [-16, -23], [-6, -24.500]], 2.4, '#fff3e4', 0.8)) },
  },

  /* Técnico en computación: la computadora del taller. */
  computadora: {
    base(g) {
      fill(g, 'M14 8H78L88 16V66H14z', '#8b8474')
      box(g, 10, 8, 70, 58, ['#f7f0dc', '#d8ceb4', '#a89c84'])
      fill(g, 'M18 15H72V52H18z', ['#27357a', '#101843'], [18, 15], [72, 52])
      box(g, 30, 66, 32, 7, '#7c7566')
      fill(g, 'M10 74H82L95 93H1z', ['#efe6cf', '#b5a98f'], [10, 74], [80, 93])
      fill(g, 'M1 93H95V98H1z', '#7c7566')
    },
    tinta(g) {
      pen(g, [[25, 25], [32, 30.5], [25, 36]], 2.6, '#f3cf7d', 1)
      pen(g, [[36, 37], [48, 37]], 2.6, '#f3cf7d', 1)
      pen(g, [[56, 20], [66, 20]], 1.6, '#aebdf0', 0.7)
      ball(g, 72, 59, 2.6, RED)
      for (const [y, a, b] of [[78.5, 15, 78], [83.5, 12, 82], [88.500, 8, 87]]) for (let x = a; x < b; x += 6.4) pen(g, [[x, y], [x + 3.8, y]], 2.6, '#4b4a58', 0.8)
    },
  },

  /* Curso de desarrollo web: el cuaderno de apuntes. */
  cuaderno: {
    base(g) {
      at(g, 46, 50, -8, () => {
        fill(g, 'M-32-42H36V46H-32z', '#24316f')
        fill(g, 'M-32-44H33V42H-32z', PAPER, [-30, -44], [33, 42])
        fill(g, 'M-32-44H-23V42H-32z', '#cfc6b0')
      })
      at(g, 68, 56, 118, () => {
        fill(g, 'M-40-6H26V6H-40z', ['#f7d58a', '#d79a3c', '#8f5a22'], [0, -6], [0, 6])
        fill(g, 'M26-6L42 0 26 6z', '#ecd3a6')
        fill(g, 'M36-2.300L42 0 36 2.300z', NIGHT)
        box(g, -47, -6, 8, 12, RED)
      })
    },
    tinta(g) {
      at(g, 46, 50, -8, () => {
        for (let i = 0; i < 8; i++) pen(g, [[-37, -37 + i * 10.5], [-27, -38 + i * 10.5]], 2.6, '#5b678f', 1)
        // El boceto de una página: encabezado, foto y dos columnas.
        pen(g, [[-17, -36], [26, -37], [26, -6], [-17, -5], [-17, -36]], 1.8, '#22307a', 1)
        pen(g, [[-17, -28], [26, -29]], 1.6, '#22307a', 1)
        fill(g, 'M-12-23H4V-10H-12z', '#8b9bd6')
        for (const y of [-22, -16, -10.500]) pen(g, [[9, y], [21, y - 0.500]], 1.5, '#22307a', 0.8)
        for (const [y, w] of [[6, 30], [16, 22], [26, 27]]) pen(g, [[-16, y], [-16 + w, y - 0.5]], 1.7, '#5b678f', 0.8)
      })
    },
  },

  /* Cattus Manga: el tomo con el gato en la tapa. */
  tomo: {
    base(g) {
      at(g, 50, 50, 7, () => {
        fill(g, 'M-30-42L-22-47H38V38L30 44H-30z', '#2a1226')
        fill(g, 'M30-41L37-46V37L30 43z', ['#fff9e8', '#b9b09e'], [30, -40], [37, 40])
        fill(g, 'M-28-43L-21-47H37L30-42z', '#efe7d2')
        box(g, -32, -42, 62, 86, ['#c24f48', '#8e2f3a', '#571a2c'])
        box(g, -32, -42, 9, 86, '#4a1628')
        ball(g, 4, -2, 23, ['#fffdf2', '#f0e6cc', '#cdbf9e'])
        fill(g, 'M-12 13V-7L-13-24-2-16H10L21-24 20-7V13Q4 23-12 13z', '#141b3e')
      })
    },
    tinta(g) {
      at(g, 50, 50, 7, () => {
        for (const x of [-4, 12]) { ball(g, x, -2, 3.8, ['#ffe9a8', '#e0a63f']); pen(g, [[x, -4.5], [x, 0.5]], 1.5, NIGHT, 1) }
        for (const y of [30, 35]) pen(g, [[-14, y], [20, y]], y === 30 ? 2.6 : 1.5, '#f6e9cc', 0.9)
        for (const x of [31.5, 34]) pen(g, [[x, -38], [x, 38]], 0.5, '#8f8674', 0.8)
      })
    },
  },

  /* Trabajo: el maletín. */
  maletin: {
    base(g) {
      rod(g, 'M35 30V18Q35 12 41 12H59Q65 12 65 18V30', 7, '#3a201c')
      rod(g, 'M34 29V18Q34 11 41 11H58', 2.4, '#b47a4c')
      fill(g, 'M4 34Q4 28 10 28H90Q96 28 96 34V84Q96 90 90 90H10Q4 90 4 84z', ['#b9794a', '#7d4a30', '#3f2320'], [10, 28], [86, 92])
      fill(g, 'M4 34Q4 28 10 28H90Q96 28 96 34V50Q74 62 50 62T4 50z', ['#cf9058', '#8a5434'], [10, 28], [80, 62])
      for (const x of [24, 76]) box(g, x - 5, 48, 10, 17, BRASS)
    },
    tinta(g) {
      pen(g, [[4, 50], [26, 59], [50, 62], [74, 59], [96, 50]], 1.3, '#2a1416', 0.8)
      pen(g, [[9, 85], [91, 85]], 0.8, '#e6bd86', 0.6)
      for (const x of [24, 76]) pen(g, [[x, 56], [x, 60]], 1.6, '#3d250e', 0.9)
      pen(g, [[12, 33], [44, 32.5]], 1.6, '#f3cf9c', 0.6)
    },
  },

  /* UBA: el frente de columnas de la facultad. */
  columnas: {
    base(g) {
      fill(g, 'M50 4L98 30H2z', STONE, [20, 6], [80, 32])
      fill(g, 'M50 12L78 27H22z', '#5a6892')
      box(g, 5, 30, 90, 8, STONE)
      box(g, 10, 38, 80, 42, ['#2b386f', '#151d48'])
      for (const x of [11, 32, 55, 76]) { box(g, x, 38, 13, 42, ['#ffffff', '#cdd2dd', '#76819f']); box(g, x - 2, 38, 17, 4, STONE); box(g, x - 2, 76, 17, 4, STONE) }
      box(g, 5, 80, 90, 7, STONE)
      box(g, 0, 87, 100, 9, ['#dcdde0', '#a3abbf', '#6d789a'])
    },
    tinta(g) {
      for (const x of [11, 32, 55, 76]) for (const q of [4, 8]) pen(g, [[x + q, 44], [x + q, 74]], 0.8, '#5a668c', 0.7)
      pen(g, [[2, 30], [98, 30]], 1, NIGHT, 0.5)
      pen(g, [[5, 87], [95, 87]], 0.9, NIGHT, 0.5)
      ball(g, 50, 22, 3.6, BRASS)
    },
  },

  /* Clientes del exterior: una carta de correo aéreo. */
  carta: {
    base(g) {
      at(g, 50, 52, -7, () => {
        fill(g, 'M-46-28H48V34H-46z', '#7d7666')
        fill(g, 'M-48-31H46V31H-48z', PAPER, [-46, -30], [46, 31])
        for (let i = 0; i < 12; i++) for (const y of [-31, 26]) fill(g, `M${-48 + i * 8} ${y}h5l-2 5h-5z`, i % 2 ? '#b0433a' : '#33499c')
        fill(g, 'M18-23H40V5H18z', '#fffdf4')
        fill(g, 'M20.500-20.500H37.500V2.500H20.500z', ['#5f7fd0', '#27377f'], [20, -20], [38, 3])
        fill(g, 'M20.500 2.500V-3L27-11 32-5 35-8 37.500-4V2.500z', '#f0e2b8')
      })
    },
    tinta(g) {
      at(g, 50, 52, -7, () => {
        for (const d of [8, 11.5]) pen(g, ring(12, -10, d, d), 1.1, NIGHT, 0.65)
        for (const [y, w] of [[2, 34], [10, 42], [18, 26]]) pen(g, [[-38, y], [-38 + w, y - 1]], 2.2, '#26336e', 0.85)
      })
    },
  },

  /* Ciberseguridad: un candado. */
  candado: {
    base(g) {
      rod(g, 'M28 50V30A22 22 0 0 1 72 30V50', 11, '#3d476f')
      rod(g, 'M26 50V30A24 24 0 0 1 62 11', 4, '#cdd5e8')
      fill(g, 'M12 44H88V84Q88 96 76 96H24Q12 96 12 84z', ['#ffe9ac', '#d9a64a', '#956427', '#533513'], [16, 44], [84, 98])
      ball(g, 50, 65, 8, ['#2a1a12', '#1a1016'])
      fill(g, 'M46 66H54L58 85H42z', '#1a1016')
    },
    tinta(g) {
      pen(g, [[18, 50], [82, 50]], 1.4, '#fff3cc', 0.7)
      pen(g, [[18, 90], [82, 90]], 1, '#4a2f10', 0.6)
      for (const [x, y] of [[20, 56], [80, 56], [20, 84], [80, 84]]) ball(g, x, y, 2.6, ['#fff2c8', '#7a5120'])
    },
  },

  /* Slapjam, tema «Speed»: un cronómetro. */
  cronometro: {
    base(g) {
      box(g, 44, 2, 12, 15, BRASS)
      at(g, 50, 57, 42, () => box(g, -4, -50, 8, 11, BRASS))
      ball(g, 50, 57, 41, ['#fff0ba', '#d9a64c', '#93622a', '#4f3214'])
      ball(g, 50, 57, 33, ['#fffef6', '#f1ead6', '#cbc1aa'])
      fill(g, 'M50 57L50 26A31 31 0 0 1 79 46z', '#c8574a')
    },
    tinta(g) {
      for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; pen(g, [[50 + Math.cos(a) * 30, 57 + Math.sin(a) * 30], [50 + Math.cos(a) * 24.5, 57 + Math.sin(a) * 24.5]], i % 3 ? 1.5 : 2.8, NIGHT, 0.95) }
      pen(g, [[43, 60], [79, 46]], 3, NIGHT, 1)
      ball(g, 50, 57, 4.4, BRASS)
      pen(g, ring(50, 57, 33, 33), 1, '#3d250e', 0.7)
    },
  },

  /* Ciberdefensa: un yelmo con penacho. */
  yelmo: {
    base(g) {
      fill(g, 'M44 20C40 2 66-4 84 8C98 18 98 42 90 60C86 44 78 32 62 26z', RED, [48, 0], [92, 50])
      fill(g, 'M18 52Q18 16 48 14Q80 16 80 52V74Q80 88 70 94H34L22 84z', ['#eef2fa', '#9aa6c6', '#4f5b88', '#232c58'], [20, 18], [78, 92])
      fill(g, 'M10 46L52 38 80 44V56L50 58 12 60z', ['#dfe5f2', '#7885ac', '#36416f'], [14, 40], [78, 60])
      fill(g, 'M17 50L49 46.500V52L18 54.500z', '#0d1230')
      fill(g, 'M45 14H53V92H45z', BRASS, [45, 14], [53, 92])
      fill(g, 'M26 90H76L82 98H20z', BRASS, [20, 90], [82, 98])
    },
    tinta(g) {
      for (const [x, y] of [[26, 66], [34, 65], [26, 74], [34, 73], [28, 82], [36, 81]]) ball(g, x, y, 2.2, ['#0d1230', '#0d1230'])
      pen(g, [[26, 34], [32, 25], [40, 20]], 2.4, '#ffffff', 0.8)
      for (let i = 0; i < 5; i++) pen(g, [[60 + i * 5, 4 + i * 2], [74 + i * 4, 20 + i * 7]], 0.9, '#3a0f1d', 0.5)
    },
  },

  /* Analista QA: la lupa sobre un bicho. */
  lupa: {
    base(g) {
      fill(g, 'M60 70L70 60 98 88Q101 97 91 98z', WOOD, [84, 74], [72, 90])
      fill(g, 'M57 69L67 59 76 68 66 78z', BRASS, [58, 60], [76, 78])
      ball(g, 40, 40, 38, ['#fff0ba', '#d9a64c', '#93622a', '#4f3214'])
      ball(g, 40, 40, 30.5, ['#fdfdf8', '#dbe3f3', '#a9b8de'])
      fill(g, 'M40 27Q54 28 54 44Q53 59 40 61Q27 59 26 44Q26 28 40 27z', ['#c8574a', '#8e2f3a', '#4d1526'], [28, 28], [52, 60])
      ball(g, 40, 25, 8, ['#39457a', '#141a3a'])
    },
    tinta(g) {
      for (const s of [-1, 1]) for (const [y, d] of [[37, -5], [45, 1], [53, 7]]) pen(g, [[40 + s * 13, y], [40 + s * 20, y + d * 0.5], [40 + s * 23, y + d + 2]], 2, NIGHT, 0.95)
      for (const s of [-1, 1]) pen(g, [[40 + s * 3, 19], [40 + s * 8, 13]], 1.6, NIGHT, 0.95)
      pen(g, [[40, 32], [40, 60]], 1.6, NIGHT, 0.9)
      for (const [x, y] of [[33, 40], [47, 40], [34, 51], [46, 51]]) ball(g, x, y, 2.8, [NIGHT, NIGHT])
      pen(g, ring(40, 40, 25, 25, 3.5, 4.3), 2.6, '#ffffff', 0.9)
    },
  },

  /* Analista operativo: un ábaco. */
  abaco: {
    base(g) {
      const colors = [RED, BLUE, ['#ffe7a6', '#dba84c', '#8f6426'], ['#f8f3e4', '#cfc6b2', '#8f8674']]
      for (const [i, n] of [2, 4, 1, 3].entries()) {
        const y = 23 + i * 18
        box(g, 10, y - 1.5, 80, 3, IRON.slice(0, 3))
        for (let k = 0; k < 6; k++) { const x = k < n ? 20 + k * 9.6 : 80 - (5 - k) * 9.6; g.save(); g.translate(x, y); g.scale(0.6, 1); ball(g, 0, 0, 8.4, colors[i]); g.restore() }
      }
      box(g, 4, 6, 92, 8, WOOD)
      box(g, 4, 86, 92, 9, WOOD)
      for (const x of [4, 87]) box(g, x, 4, 9, 93, WOOD)
    },
    tinta(g) {
      pen(g, [[13, 14], [87, 14]], 1, '#2c1719', 0.7)
      for (const x of [13, 87]) pen(g, [[x, 6], [x, 95]], 0.9, '#2c1719', 0.6)
      for (const [x, y] of [[8.500, 10], [91.500, 10], [8.500, 90.500], [91.500, 90.500]]) ball(g, x, y, 2.4, BRASS)
    },
  },

  /* GameJam Argentina, tema «craftear»: el yunque y el martillo. */
  yunque: {
    base(g) {
      fill(g, 'M20 50H90V64Q70 66 64 76L74 88V97H26V88L38 76Q36 68 20 66z', ['#b3bdd6', '#5f6b95', '#262f5c', '#141b40'], [24, 48], [80, 98])
      fill(g, 'M20 50Q4 50 0 56Q8 65 20 66z', ['#a9b4d0', '#46517f'], [0, 50], [20, 66])
      fill(g, 'M18 46H92V54H18z', ['#eef2fa', '#9ba7c6'], [18, 46], [92, 54])
      at(g, 58, 28, -24, () => {
        fill(g, 'M8-4H50V4H8z', WOOD, [0, -4], [0, 5])
        fill(g, 'M-12-15H9V15H-12L-15 11V-11z', IRON, [-14, -14], [9, 16])
      })
    },
    tinta(g) {
      at(g, 58, 28, -24, () => pen(g, [[-10, -11], [5, -11.5]], 1.8, '#f4f7ff', 0.8))
      for (const [a, b] of [[[30, 38], [22, 28]], [[24, 42], [11, 38]], [[38, 36], [36, 24]]]) pen(g, [a, b], 2.4, '#ffd37a', 1)
      pen(g, [[20, 54], [90, 54]], 1, NIGHT, 0.6)
    },
  },

  /* Hoy: el corazón de la flor. Las semillas siguen la espiral de un girasol. */
  corazon: {
    base(g) {
      ball(g, 50, 50, 43, ['#f7d98c', '#c98f34', '#7a4a1c'])
      for (let i = 150; i >= 0; i--) {
        const a = i * 2.39996, d = Math.sqrt(i / 150) * 40
        const x = 50 + Math.cos(a) * d, y = 50 + Math.sin(a) * d
        const t = d / 40
        ball(g, x, y, 1.9 + t * 1.9, t > 0.8 ? ['#fff0b8', '#e0a844', '#8a5a20'] : t > 0.42 ? ['#e3a94c', '#8a5424', '#3f2415'] : ['#c4cf8e', '#6b7c42', '#33402a'])
      }
    },
  },
}

/* ---------- Pintura ---------- */

function pintar(id: string) {
  const { base, tinta } = pieces[id]
  const c = document.createElement('canvas')
  c.width = c.height = Math.round((100 + PAD * 2) * K)
  const prep = (g: G) => { g.scale(K, K); g.translate(PAD, PAD) }
  const g = c.getContext('2d', { willReadFrequently: true })!
  prep(g)
  base(g)
  // Colores gastados, como los del juego: el azul y la plata mandan.
  g.globalCompositeOperation = 'source-atop'
  g.fillStyle = 'rgba(58, 68, 112, .2)'
  g.fillRect(-PAD, -PAD, 200, 200)
  // Pincel más fino que en las reliquias: el objeto mide la mitad.
  const done = oil(c, K * 0.6, id.length * 13 + 3)
  const t = done.getContext('2d')!
  prep(t)
  tinta?.(t)
  return done
}

import('@fontsource-variable/eb-garamond').then(async () => {
  await document.fonts.load('700 20px "EB Garamond Variable"')
  for (const id of Object.keys(pieces)) {
    const c = pintar(id)
    c.id = id
    c.style.width = '300px'
    document.body.append(c)
  }
  document.title = 'listo'
})
Object.assign(window, {
  piezas: () => Object.keys(pieces),
  pieza: (id: string) => (document.getElementById(id) as HTMLCanvasElement).toDataURL('image/webp', 0.86),
})
