import type { Sample, Settings } from '../contracts.ts'
import { BeatFollower } from './tempo.ts'
import { HZ } from './spectrum.ts'

type Measurement = Pick<Sample, 'time' | 'bass' | 'mid' | 'high'>
const slow = 1 - Math.exp(-1 / (HZ * 0.22))
const fast = 1 - Math.exp(-1 / (HZ * 0.028))

/** Runs in the audio thread, also used without audio for the lab's A/B replay. */
export class Detector {
  readonly follower = new BeatFollower()
  private candidate = false
  private reference = 0
  private recent = 0
  private last = -Infinity
  private strength = 0
  private rising = false

  measure({ time, bass, mid, high, sync: recorded }: Measurement & Pick<Sample, 'sync'>, settings: Settings): Sample {
    const { attack, floor, interval, decay, gain } = settings
    const level = bass <= -90 ? 0 : 10 ** (bass / 20)
    const candidate = level > this.recent * 1.25 && bass >= floor && level >= this.reference * 1.12
    const edge = candidate && !this.candidate
    this.candidate = candidate
    const sync = recorded ?? this.follower.sample(time, edge)
    const sensitivity = sync && !sync.offbeat ? Math.max(1.05, attack * 0.8) : attack
    const threshold = Math.max(floor, toDb(this.reference * sensitivity))

    // Separate the 28 ms leading edge from the 220 ms adaptive level. Require
    // a new edge so a long tone cannot retrigger when the lock expires.
    const climbing = level > 1.25 * this.recent
    const onset = bass >= threshold && climbing
    const blocked = (time - this.last) * 1000 + 1e-6 < interval
    const impact = onset && !this.rising && !blocked && !sync?.offbeat
    let decision: string
    if (impact) {
      this.last = time
      this.strength = 0
      decision = 'Impact'
    } else if (blocked) decision = 'Verrouillage'
    else if (bass < floor) decision = 'Sous le plancher'
    else if (bass < threshold) decision = 'Sous le seuil'
    else if (!climbing) decision = 'Montée trop lente'
    else if (sync?.offbeat) decision = 'Hors tempo'
    else decision = 'Basse tenue'

    this.rising = onset
    this.recent += (level - this.recent) * fast
    this.reference += (level - this.reference) * slow

    // React on the very first frame, then refine strength over the next 20 ms.
    const age = Math.min(60, time - this.last)
    if (age <= 0.02) {
      this.strength = Math.max(this.strength, Math.min(1, 0.18 + 1.22 * Math.sqrt(level)))
    }
    const impulse = this.strength * gain * Math.exp((-1000 * age) / decay)
    return { time, bass, mid, high, edge, sync, threshold, impact, locked: blocked || impact, decision, impulse, age }
  }
}

export function toDb(rms: number) {
  return 20 * Math.log10(Math.max(0.000031622776601683795, rms))
}
