const art = import.meta.glob<string>('../assets/medallones/*.webp', { eager: true, import: 'default' })

export type PieceName =
  | 'interfaces' | 'maquetado' | 'lenguajes' | 'servidor' | 'datos' | '3d' | 'juegos' | 'diseno' | 'versiones'
  | 'trompo' | 'computadora' | 'cuaderno' | 'tomo' | 'maletin' | 'columnas' | 'carta' | 'candado'
  | 'cronometro' | 'yelmo' | 'lupa' | 'abaco' | 'yunque' | 'corazon'

/** Objeto pintado de un medallón. Se pintan en herramientas/medallones.ts. */
export const Piece = ({ name }: { name: PieceName }) => <img className="piece" src={art[`../assets/medallones/${name}.webp`]} alt="" draggable={false} />
