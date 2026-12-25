import type { ReactNode } from 'react'
import still from '../assets/megumin.webp'

/** Tinta de los dibujos y sombra rayada, como en un grabado. */
const INK = '#10153c'
const hatch = (d: string, opacity = 0.5) => <path d={d} fill="url(#hatch)" opacity={opacity} />

/** Foto con marco blanco. `x, y`: el centro. */
const photo = (x: number, y: number, a: number, children: ReactNode) => (
    <g key={a} transform={`translate(${x} ${y}) rotate(${a})`}>
      <path d="M-37-45H37V45H-37z" fill="url(#plaster)" stroke={INK} strokeWidth=".8" />
      <path d="M-31-39H31V28H-31z" fill="#1c2766" />
      {children}
      <path d="M-31-39H31V28H-31z" fill="url(#sheen)" />
      <path d="M-22 36H8" stroke={INK} strokeWidth="1.500" opacity=".5" />
    </g>
)

/** Kirei: las fotos de la galería, y la lupa que reconoce al personaje. */
const photos = (
  <>
    {photo(42, 40, -24, <>
      <circle cx="12" cy="-18" r="9" fill="#e9e4d4" />
      <path d="M-31 28V6L-14-12 2 8 14-4 31 14V28z" fill="#0b0f30" /><path d="M-14-12L-19-6-13-3-9-7z" fill="#dfe3f5" />
      {hatch('M-14-12L2 8V28H-10z', 0.35)}
    </>)}
    {photo(158, 42, 21, <>
      <path d="M-31 28V4H-24V-10L-19-24-14-10V4H-6V-20L1-37 8-20V4H14V-8L19-22 24-8V4H31V28z" fill="#cdd4f0" />
      {hatch('M1-37L8-20V28H1zM19-22L24-8V28H19z', 0.6)}
      <path d="M-4 28V16A5 5 0 0 1 6 16V28z" fill={INK} />
    </>)}
    {photo(100, 48, -3, <>
      <svg x="-31" y="-39" width="62" height="67" viewBox="0 0 62 67" overflow="hidden">
        <rect width="62" height="67" fill="#3b4cb4" /><circle cx="24" cy="24" r="26" fill="#e9c06a" opacity=".9" />
        <image href={still} x="-29" y="2" width="112" height="112" preserveAspectRatio="xMidYMin meet" />
      </svg>
    </>)}
    <g transform="translate(4 -12)">
      <path d="M148 128L176 160" stroke={INK} strokeWidth="15" strokeLinecap="round" /><path d="M149 129L175 159" stroke="url(#gilt)" strokeWidth="10" strokeLinecap="round" />
      <circle cx="127" cy="104" r="31" fill="#b9c8ff" opacity=".22" />
      <circle cx="127" cy="104" r="31" fill="none" stroke={INK} strokeWidth="9" /><circle cx="127" cy="104" r="31" fill="none" stroke="url(#gilt)" strokeWidth="6" />
      <path d="M107 94A23 23 0 0 1 124 81" stroke="#fff" strokeWidth="3.500" fill="none" strokeLinecap="round" opacity=".85" />
    </g>
    <path d="M76 24V14H86M116 14H126V24M76 56V66H86" fill="none" stroke="#f6d582" strokeWidth="2.500" />
  </>
)

/** Cattus Manga: el tomo abierto y las hojas que se vuelan. */
const manga = (
  <>
    {[[164, -4, 24, 0.8], [186, 30, -16, 0.6], [150, -24, -30, 0.5]].map(([x, y, a, k]) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`}>
        <path d="M-17-22C-8-27 6-17 17-22V22C6 27-8 17-17 22z" fill="url(#plaster)" stroke={INK} strokeWidth="1.200" />
        <path d="M-12-16C-6-19 6-12 12-15V-1C5 2-6-4-12-1zM-12 4C-6 1-3 3 0 4V17C-4 16-7 15-12 17zM4 5C7 6 9 5 12 4V16C9 18 7 18 4 17z" fill={INK} opacity=".8" />
      </g>
    ))}
    <g transform="translate(58 104) rotate(-7)">
      <path d="M-64-34C-40-46-16-44 0-32 16-44 40-46 64-34V32C40 20 16 22 0 34-16 22-40 20-64 32z" fill="#27348f" stroke={INK} strokeWidth="1.500" />
      <path d="M-60-38C-38-49-15-46 0-34V28C-15 16-38 14-60 25zM60-38C38-49 15-46 0-34V28C15 16 38 14 60 25z" fill="url(#plaster)" stroke={INK} strokeWidth="1" />
      <path d="M-53-32C-38-39-22-38-8-30V-8C-22-15-38-16-53-10zM-53-5C-44-9-38-10-32-10V11C-38 11-46 12-53 16zM-27-10C-20-9-14-7-8-3V18C-14 14-20 12-27 11z" fill="#dfe3f2" stroke={INK} strokeWidth="1.500" />
      {/* Viñeta de acción, gato y onomatopeya. */}
      <path d="M-30-24L-52-31M-30-24L-53-18M-30-24L-44-36M-30-24L-10-29M-30-24L-9-12M-30-24L-24-37M-30-24L-40-14M-30-24L-20-15" stroke={INK} strokeWidth="1" />
      <path d="M-38-15V-26L-35-31-31-27H-26L-22-31-19-26V-13C-26-16-32-17-38-15z" fill={INK} /><path d="M-33-22h2.500M-27-22h2.500" stroke="#fff" strokeWidth="2" />
      <path d="M-48 8L-46-3-42 4-39-5-36 7M-22 5C-20-6-14-3-12 10" stroke={INK} strokeWidth="2" fill="none" />
      <path d="M8-30C22-38 38-39 53-32V16C38 11 22 12 8 18z" fill={INK} />
      <circle cx="36" cy="-20" r="9" fill="#dfe3f2" /><path d="M8 18V2L14-8 19 1V-4L25-14 31-3V3L38-5 45 4 53 0V16C38 11 22 12 8 18z" fill="#8c9bec" stroke="#dfe3f2" strokeWidth="1" />
      {hatch('M0-34C-6-39-13-42-20-43V14C-13 16-6 22 0 28zM0-34C4-37 8-40 12-41V18C8 20 4 24 0 28z', 0.35)}
    </g>
  </>
)

/** YourFitCoach: la mancuerna. */
const plate = (x: number, r: number, w: number) => (
  <g key={x}>
    <path d={`M${x} ${-r}H${x + w}A${r * 0.32} ${r} 0 0 1 ${x + w} ${r}H${x}z`} fill="url(#steel)" stroke={INK} strokeWidth="1.500" />
    <ellipse cx={x} cy="0" rx={r * 0.32} ry={r} fill="url(#steel)" stroke={INK} strokeWidth="1.500" />
    <ellipse cx={x} cy="0" rx={r * 0.26} ry={r * 0.84} fill="none" stroke="url(#gilt)" strokeWidth="2" />
  </g>
)
const dumbbell = (
  <g transform="translate(104 66) rotate(-24)">
    <path d="M-104-6H104V6H-104z" fill="url(#steel)" stroke={INK} strokeWidth="1.500" />
    {plate(72, 32, 12)}{plate(55, 44, 14)}{plate(36, 50, 15)}
    <path d="M-34-7H36V7H-34z" fill="url(#gilt)" stroke={INK} strokeWidth="1.500" />
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${-32 + i * 5}-6l4 12M${-28 + i * 5}-6l-4 12`} stroke={INK} strokeWidth=".9" opacity=".55" />)}
    {plate(-50, 50, 15)}{plate(-68, 44, 14)}{plate(-83, 32, 12)}
    <ellipse cx="-101" cy="0" rx="3" ry="7" fill="url(#gilt)" stroke={INK} />
  </g>
)

/** SchemeDraw: el lápiz a mitad del trazo, y los cursores de los que dibujan con vos. */
const pencil = (
  <>
    <g fill="none" stroke="#27348f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 34C40 31 58 33 74 31 76 44 74 56 75 66 56 69 40 66 23 68 21 56 24 46 22 34M25 37C24 48 26 58 24 65" />
      <path d="M80 50C94 44 104 48 116 56M108 47L117 57 104 60" />
      <path d="M46 92C52 78 78 78 84 92 88 106 66 114 54 108 46 104 44 98 48 90" />
    </g>
    <g transform="translate(118 72) rotate(-52)">
      <path d="M0 0L20-9V9z" fill="#e8d3a4" stroke={INK} strokeWidth="1.500" /><path d="M0 0L7-3.200V3.200z" fill={INK} />
      <path d="M20-9H100V9H20z" fill="#27348f" stroke={INK} strokeWidth="1.500" /><path d="M20-9H100V-3.500H20z" fill="#5f74e6" /><path d="M20 4H100V9H20z" fill="#141b52" />
      <path d="M100-9H112V9H100z" fill="url(#gilt)" stroke={INK} strokeWidth="1.500" /><path d="M103-9V9M108-9V9" stroke={INK} strokeWidth="1" />
      <path d="M112-9H120Q126-9 126 0T120 9H112z" fill="#d9a7a0" stroke={INK} strokeWidth="1.500" />
    </g>
    {[[34, 104, 'url(#gilt)'], [160, 96, '#8c9bec']].map(([x, y, fill]) => (
      <path key={x} d={`M${x} ${y}l3 24 6-7 9 1z`} fill={fill as string} stroke={INK} strokeWidth="1.500" strokeLinejoin="round" />
    ))}
  </>
)

/** Fruit Empire: el puesto de fruta. */
const apple = (x: number, y: number, r: number, fill: string) => (
  <g key={`${x} ${y}`} transform={`translate(${x} ${y}) scale(${r / 10})`}>
    <path d="M0-7C-5-12-12-8-11 0-10 7-5 11 0 9 5 11 10 7 11 0 12-8 5-12 0-7z" fill={fill} stroke={INK} strokeWidth="1.300" />
    <path d="M-7-3C-7-6-5-7-3-7" stroke="#fff" strokeWidth="1.800" fill="none" strokeLinecap="round" opacity=".7" /><path d="M0-7C0-10 1-12 3-13" stroke={INK} strokeWidth="1.600" fill="none" /><path d="M1-10C5-15 9-13 10-11 6-8 3-8 1-10z" fill="#7fae7a" stroke={INK} strokeWidth=".8" />
  </g>
)
const stall = (
  <>
    <path d="M34 34H40V120H34zM160 34H166V120H160z" fill="url(#gilt)" stroke={INK} strokeWidth="1.200" />
    <g className="slab-art">
      {[[58, 70, '#c8453a'], [80, 68, '#d9973a'], [102, 70, '#c8453a'], [124, 68, '#8aa94a'], [144, 70, '#c8453a'], [68, 56, '#8aa94a'], [91, 53, '#c8453a'], [114, 55, '#d9973a'], [135, 57, '#c8453a']].map(([x, y, f]) => apple(x as number, y as number, 12, f as string))}
    </g>
    <path d="M26 78H174L166 122H34z" fill="#e2d2a6" stroke={INK} strokeWidth="1.800" />
    <path d="M29 92H171M32 107H168M60 78L62 122M100 78V122M140 78L138 122" stroke={INK} strokeWidth="1.200" opacity=".6" />
    {hatch('M100 78H174L166 122H100z', 0.35)}
    {Array.from({ length: 8 }, (_, i) => {
      const a = 34 + i * 16.5, b = 14 + i * 21.5
      return <path key={i} d={`M${a}-14H${a + 16.5}L${b + 21.5} 24A10.700 10 0 0 1 ${b} 24z`} fill={i % 2 ? 'url(#plaster)' : '#27348f'} stroke={INK} strokeWidth="1.300" />
    })}
    <path d="M32-18H168V-12H32z" fill="url(#gilt)" stroke={INK} strokeWidth="1.200" />
  </>
)

/** StealA: la bolsa con el botín, que ya se está volcando. */
const coin = (x: number, y: number, r: number, a = 0) => (
  <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${a})`}>
    <ellipse cy={r * 0.24} rx={r} ry={r * 0.46} fill="#8b6728" stroke={INK} strokeWidth="1.300" /><ellipse rx={r} ry={r * 0.46} fill="url(#gilt)" stroke={INK} strokeWidth="1.300" /><ellipse rx={r * 0.66} ry={r * 0.28} fill="none" stroke="#8b6728" strokeWidth="1.300" />
  </g>
)
const loot = (
  <>
    <g transform="translate(92 58) rotate(-11)">
      <path d="M-16-42C-26-56-34-58-30-66-20-62-14-68-4-64 6-70 14-62 24-67 30-58 20-54 14-42z" fill="#cfc7b4" stroke={INK} strokeWidth="1.800" />
      <path d="M-16-40C-50-22-68 10-60 40-54 60 52 62 58 40 66 8 46-24 14-40z" fill="url(#plaster)" stroke={INK} strokeWidth="1.800" />
      {hatch('M14-40C46-24 66 8 58 40 54 56 20 58-4 57 34 44 40 4 14-40z', 0.6)}
      <path d="M-8-36C-24-22-34-4-36 14M2-36C4-26 2-16 6-6M-46 24C-46 34-42 42-36 46" stroke={INK} strokeWidth="1.300" fill="none" opacity=".55" />
      <path d="M-19-43C-8-37 6-37 17-43M-18-38C-8-32 6-32 16-38" stroke="url(#gilt)" strokeWidth="5" fill="none" /><path d="M14-40C24-36 26-26 22-18M16-42C28-44 34-36 36-28" stroke="#d2a650" strokeWidth="3" fill="none" />
      <circle cx="-2" cy="12" r="19" fill="#27348f" stroke={INK} strokeWidth="1.500" /><path d="M5 4C1-1-9 0-9 6-9 13 6 10 6 18 6 25-6 25-10 20M-2-4V28" stroke="#f3dca0" strokeWidth="3.500" fill="none" />
    </g>
    {coin(152, 112, 17)}{coin(150, 103, 17)}{coin(154, 94, 17)}{coin(186, 116, 15, -8)}{coin(26, 116, 15, 6)}{coin(174, 74, 12, 40)}{coin(178, 42, 9, 65)}
  </>
)

/** MakeYourCV: la hoja recién hecha, la pluma y el sello. */
const sheet = (
  <>
    <path d="M70-10L156 4 138 128 52 114z" fill="#b9b3a3" stroke={INK} strokeWidth="1.500" />
    <g transform="translate(94 56) rotate(-6)">
      <path d="M-46-66H34L48-52V64H-46z" fill="url(#plaster)" stroke={INK} strokeWidth="1.500" /><path d="M34-66V-52H48z" fill="#a9a496" stroke={INK} strokeWidth="1.200" />
      <circle cx="-26" cy="-44" r="12" fill="#27348f" /><path d="M-34-37A9 9 0 0 1-18-37 12 12 0 0 1-34-37z" fill="#f3efe2" /><circle cx="-26" cy="-47" r="4.500" fill="#f3efe2" />
      <path d="M-6-50H24M-6-42H14" stroke={INK} strokeWidth="4" /><path d="M-36-20H-8" stroke="#c9a65a" strokeWidth="4" />
      <path d="M-36-10H36M-36-2H30M-36 6H36M-36 30H36M-36 38H26" stroke={INK} strokeWidth="2" opacity=".6" /><path d="M-36 20H0" stroke="#c9a65a" strokeWidth="4" />
    </g>
    <g transform="translate(116 82) rotate(-56)">
      <path d="M0 0L14-3H34V3H14z" fill="url(#gilt)" stroke={INK} strokeWidth="1.200" />
      <path d="M30 0C44-18 78-26 118-14 108-6 112-4 104 2 96 0 98 8 88 8 80 6 78 14 66 13 50 14 40 8 30 0z" fill="#5f74e6" stroke={INK} strokeWidth="1.500" /><path d="M30 0C56-4 88-10 116-14" stroke="#f3efe2" strokeWidth="1.800" fill="none" />
      {hatch('M30 0C56-4 88-10 116-14 108-6 112-4 104 2 96 0 98 8 88 8 80 6 78 14 66 13 50 14 40 8 30 0z', 0.6)}
    </g>
    <path d="M66 98l6-5 7 3 7-3 4 7 7 3-2 8 3 7-7 4-3 7-8-2-7 3-4-7-7-3 2-8z" fill="#7d2531" stroke={INK} strokeWidth="1.300" /><circle cx="80" cy="111" r="8.500" fill="none" stroke="#d08a86" strokeWidth="1.800" />
  </>
)

/** Command Center: su atajo, Ctrl + Alt + C. */
const key = (x: number, y: number, w: number, a: number, label: string, gold = false) => (
  <g key={label} transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d={`M${-w} 0L${-w + 8}-34H${w - 8}L${w} 0V22Q${w} 28 ${w - 6} 28H${-w + 6}Q${-w} 28 ${-w} 22z`} fill={gold ? '#a77d33' : '#8f94a8'} stroke={INK} strokeWidth="1.800" />
    <path d={`M${-w + 12}-36H${w - 12}Q${w - 7}-36 ${w - 6}-31L${w - 2} 4Q${w - 2} 10 ${w - 8} 10H${-w + 8}Q${-w + 2} 10 ${-w + 2} 4L${-w + 6}-31Q${-w + 7}-36 ${-w + 12}-36z`} fill={gold ? 'url(#gilt)' : 'url(#plaster)'} stroke={INK} strokeWidth="1.300" />
    <text y="-5" textAnchor="middle" fontSize={label.length > 1 ? 19 : 27} fill={INK}>{label}</text>
    {hatch(`M${-w + 2} 12H${w - 2}V22Q${w - 2} 26 ${w - 6} 26H${-w + 6}Q${-w + 2} 26 ${-w + 2} 22z`, 0.6)}
  </g>
)
const keys = (
  <>
    {key(56, 38, 41, -9, 'Ctrl')}{key(146, 34, 37, 8, 'Alt')}{key(104, 92, 33, -3, 'C', true)}
  </>
)

/** El objeto de cada proyecto, en un cuadro de 200 de ancho. `at`: dónde va en su panel (x, y del centro, tamaño). */
export const relics: Record<string, { art: ReactNode; at: [x: number, y: number, k: number] }> = {
  kirei: { art: photos, at: [0.5, 0.5, 1.06] },
  cattus: { art: manga, at: [0.4, 0.62, 0.95] },
  yourfitcoach: { art: dumbbell, at: [0.5, 0.5, 0.92] },
  schemedraw: { art: pencil, at: [0.46, 0.5, 0.95] },
  'fruit-empire': { art: stall, at: [0.5, 0.42, 0.98] },
  steala: { art: loot, at: [0.48, 0.44, 0.95] },
  makeyourcv: { art: sheet, at: [0.5, 0.44, 0.98] },
  'command-center': { art: keys, at: [0.5, 0.5, 0.92] },
}
