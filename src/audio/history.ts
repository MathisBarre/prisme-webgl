import type { Sample, Settings } from '../contracts.ts'
import { Detector } from './detector.ts'
import { HZ } from './spectrum.ts'

const windowSize = 6 * HZ + 1
// Allow detector state to settle before the visible six seconds. Only low-rate
// measurements are kept. No waveform or frequency bins are stored.
const capacity = windowSize + 10 * HZ

export class History {
  private rows: Sample[] = []
  private head = 0

  push(sample: Sample) {
    this.rows[this.head] = sample
    this.head = (this.head + 1) % capacity
  }

  recent(size = windowSize): Sample[] {
    const n = Math.min(this.rows.length, size)
    if (this.head >= n) return this.rows.slice(this.head - n, this.head)
    return this.rows.slice(capacity + this.head - n).concat(this.rows.slice(0, this.head))
  }

  snapshot() {
    const rows = this.recent(capacity)
    return (settings: Settings) => {
      const detector = new Detector()
      const replay: Sample[] = []
      for (let i = 0; i < rows.length; i++) {
        const sample = detector.measure(rows[i], settings)
        if (i >= rows.length - windowSize) replay.push(sample)
      }
      return replay
    }
  }
}
