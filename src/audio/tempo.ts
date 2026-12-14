import type { Sample } from '../contracts.ts'

export type BeatGrid = { period: number; anchor: number }

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return (sorted[mid] + sorted[(sorted.length - 1) - mid]) / 2
}

// Taps establish the intended subdivision. Fit the actual phase and period to
// nearby attacks, including candidates the previous grid may have rejected.
export class Taps {
  private times: number[] = []

  reset() {
    this.times = []
  }

  add(time: number, rows: readonly Sample[]): { message: string; grid?: BeatGrid } {
    const gap = time - (this.times.at(-1) ?? -Infinity)
    if (gap > 1.55 || gap <= 0) this.reset()
    else if (gap < 0.21) return { message: 'Frappe trop rapprochée' }
    this.times.push(time)
    this.times = this.times.slice(-8)
    const taps = this.times
    if (taps.length < 4) return { message: `Tempo · ${taps.length}/4 · Continue en rythme` }
    const gaps = taps.slice(1).map((t, i) => t - taps[i])
    const typical = median(gaps)
    if (gaps.some(g => Math.abs(g - typical) > typical * 0.24)) {
      this.times = taps.slice(-3)
      return { message: 'Frappes irrégulières · Continue en rythme' }
    }

    const edges = rows.filter(r => r.edge || r.impact)
    const matches: { i: number; time: number }[] = []
    taps.forEach((tap, i) => {
      let distance = Math.min(0.16, typical * 0.35)
      let best: Sample | undefined
      for (const row of edges) {
        const d = Math.abs(row.time - tap)
        if (d < distance) {
          distance = d
          best = row
        }
      }
      if (best) matches.push({ i, time: best.time })
    })
    const points = matches.length >= 3 ? matches : taps.map((time, i) => ({ time, i }))
    const slopes = points.flatMap((p, i) => points.slice(i + 1).map(q => (q.time - p.time) / (q.i - p.i)))
    const fit = median(slopes)
    const period = Math.abs(fit - typical) < typical * 0.14 ? fit : typical
    const anchor = median(points.map(p => p.time + (taps.length - 1 - p.i) * period))
    return {
      grid: { period, anchor },
      message: `${Math.round(60 / period)} BPM · ${matches.length >= 3 ? 'Calé sur les graves' : 'Recherche des attaques'} · T pour arrêter`,
    }
  }
}

// Phase-locked loop. Only real onsets drive the visuals. A sustained note
// never becomes a train of synthetic beats when the window opens.
export class BeatFollower {
  private grid?: BeatGrid
  private last = -Infinity

  set(grid: BeatGrid | null) {
    this.grid = grid ? { ...grid } : undefined
    this.last = -Infinity
  }

  sample(time: number, edge: boolean) {
    const grid = this.grid
    if (!grid) return undefined
    const n = Math.round((time - grid.anchor) / grid.period)
    const error = time - grid.anchor - n * grid.period
    const window = Math.min(0.115, grid.period * 0.21)
    const missed = time - grid.anchor > Math.max(3, grid.period * 7)
    if (missed) {
      this.set(null)
      return undefined
    }
    const offbeat = Math.abs(error) > window
    if (edge && !offbeat && time - this.last > grid.period * 0.56) {
      grid.anchor = time - error * 0.42
      if (n > 0) grid.period += (error / n) * 0.13
      this.last = time
    }
    return { bpm: Math.round(60 / grid.period), offbeat }
  }
}
