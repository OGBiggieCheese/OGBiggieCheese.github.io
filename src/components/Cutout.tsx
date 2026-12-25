import { useEffect, useRef } from 'react'
import { paintCutout, type CutoutKind } from '../scene/cutout'

const SIZE = 260

/** Disco de papel de un hito. */
export function Cutout({ kind, seed }: { kind: CutoutKind; seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => paintCutout(ref.current!.getContext('2d')!, SIZE, kind, seed), [kind, seed])
  return <canvas ref={ref} width={SIZE} height={SIZE} />
}
