import { score } from './score.ts'
export const duration = score.length * 24
export const markers = score
export const wrap = (t: number, period = duration) => ((t % period) + period) % period

// Gallery links store whole seconds in the URL fragment. Never restore an audio source.
export function startTime(hash: string) {
  const match = /^#t=(\d{1,3})$/.exec(hash)
  const seconds = match ? Number(match[1]) : 0
  return seconds < duration ? seconds : 0
}

export class Travel {
  paused = false
  gallery = false
  speed = 1
  time = 0
  private velocity = 1
  private glide?: { from: number; to: number; initial: number; age: number; length: number }
  get position() {
    return wrap(this.time)
  }
  get rate() {
    return this.paused ? 0 : this.gallery ? 24 / 15 : this.speed
  }
  step(sign: -1 | 1) {
    const current = this.glide?.to ?? this.time
    const index = sign === 1 ? Math.floor((current + 0.02) / 24) : Math.ceil((current - 0.02) / 24)
    this.move((index + sign) * 24)
  }
  seek(index: number) {
    this.move(this.time + wrap(index * 24 - this.time + duration / 2) - duration / 2)
  }
  private move(to: number) {
    const length = Math.min(5, 0.85 + Math.sqrt(Math.abs(to - this.time)) * 0.44)
    this.glide = { from: this.time, to, initial: this.velocity, age: 0, length }
  }
  togglePause(pause: boolean) {
    this.paused = pause
    this.glide = undefined
    this.velocity = this.rate
  }
  tick(dt: number) {
    const g = this.glide
    if (!g) {
      this.velocity = this.rate
      this.time += dt * this.velocity
    } else {
      g.age += dt
      const u = Math.min(1, g.age / g.length),
        v = 1 - u
      // Cubic Hermite keeps both position and signed velocity across reversals.
      this.time =
        g.from + (g.to - g.from) * u * u * (3 - 2 * u) + g.length * u * v * (v * g.initial - u * this.rate)
      this.velocity =
        (6 * u * v * (g.to - g.from)) / g.length + v * (1 - 3 * u) * g.initial + u * (3 * u - 2) * this.rate
      if (u === 1) this.glide = undefined
    }
    return this.position
  }
}
