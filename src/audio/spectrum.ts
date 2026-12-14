/** Exactly one measurement per 5 ms, including at 44.1 kHz. */
export const HZ = 200

// Butterworth filter in transposed direct form II. No frame-sized FFT needed.
class Filter {
  private readonly b: number
  private readonly sign: number
  private readonly a1: number
  private readonly a2: number
  private s1 = 0
  private s2 = 0

  constructor(rate: number, cutoff: number, highPass = false) {
    const k = Math.tan((Math.PI * cutoff) / rate)
    const n = 1 / (1 + Math.SQRT2 * k + k * k)
    this.b = highPass ? n : k * k * n
    this.sign = highPass ? -2 : 2
    this.a1 = 2 * (k * k - 1) * n
    this.a2 = (1 - Math.SQRT2 * k + k * k) * n
  }

  filter(x: number) {
    const b = x * this.b
    const y = b + this.s1
    this.s1 = this.sign * b - this.a1 * y + this.s2
    this.s2 = b - this.a2 * y
    return y
  }
}

/** Streaming analyser. No PCM leaves this stage or needs to be retained. */
export class Spectrum {
  private readonly rate: number
  private readonly low: Filter
  private readonly low2: Filter
  private readonly wide: Filter
  private readonly midPass: Filter
  private readonly hiPass: Filter
  private readonly dcRate: number
  private dc = 0
  private next = 0
  private count = 0
  private sub = 0
  private body = 0
  private air = 0
  private energy = 0
  private filtered = 0
  bass = 0
  mid = 0
  high = 0

  constructor(rate: number) {
    this.rate = rate
    this.dcRate = 1 - Math.exp((-2 * Math.PI * 25) / rate)
    this.low = new Filter(rate, 145)
    this.low2 = new Filter(rate, 145)
    this.wide = new Filter(rate, 2400)
    this.midPass = new Filter(rate, 220, true)
    this.hiPass = new Filter(rate, 2400, true)
  }

  /** Returns true only when the band's RMS values are ready for detection. */
  push(input: number) {
    this.dc += (input - this.dc) * this.dcRate
    const x = input - this.dc
    const sub = this.low2.filter(this.low.filter(x))
    const wide = this.wide.filter(x)
    const body = this.midPass.filter(wide)
    const air = this.hiPass.filter(x)
    this.sub += sub * sub
    this.body += body * body
    this.air += air * air
    this.count++
    this.next += HZ
    if (this.next < this.rate) return false
    this.next -= this.rate

    // Two short integrations reduce the twice-frequency ripple of sustained
    // bass notes while preserving the leading edge of a drum transient.
    this.energy += (this.sub / this.count - this.energy) * 0.48
    this.filtered += (this.energy - this.filtered) * 0.48
    this.bass = Math.sqrt(this.filtered)
    this.mid += (Math.sqrt(this.body / this.count) - this.mid) * 0.22
    this.high += (Math.sqrt(this.air / this.count) - this.high) * 0.22
    this.sub = this.body = this.air = this.count = 0
    return true
  }
}
