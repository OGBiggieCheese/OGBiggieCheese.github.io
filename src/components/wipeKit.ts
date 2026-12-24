export type Point = { x: number; y: number }

export const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
export const nextFrame = () => new Promise<number>(requestAnimationFrame)

export const animate = async (ms: number, draw: (t: number) => void) => {
  const start = await nextFrame()
  for (let t = 0; t < 1; ) {
    const now = await nextFrame()
    t = Math.min(1, (now - start) / ms)
    draw(t)
  }
}
