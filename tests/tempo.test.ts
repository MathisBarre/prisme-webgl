import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Taps, BeatFollower } from '../src/audio/tempo.ts'
import { Detector } from '../src/audio/detector.ts'
import { defaults } from '../src/profile.ts'
import { History } from '../src/audio/history.ts'

test('uneven taps 80 ms late lock to every other kick and preserve A/B playback', () => {
  const taps = new Taps()
  const detector = new Detector()
  const history = new History()
  for (let i = 0; i < 1200; i++) {
    const time = i / 200
    const row = detector.measure({ time, bass: i % 50 < 5 ? -9 : -90, mid: 0, high: 0 }, defaults)
    history.push(row)
    if ([15, 119, 213, 318].includes(i)) {
      const result = taps.add(time, history.recent())
      if (i === 318) {
        assert.deepEqual(result.grid, { period: 0.5, anchor: 1.5 })
        detector.follower.set(result.grid!)
      } else assert.equal(result.grid, undefined)
    }
  }
  for (const rows of [history.recent(), history.snapshot()(defaults)]) {
    assert.deepEqual(rows.filter(s => s.time > 1.6 && s.impact).map(s => s.time), [2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5])
    assert.equal(rows[450].decision, 'Hors tempo')
  }
  detector.follower.set(null)
  assert.equal(detector.follower.sample(6, true), undefined)
})

test('gradual tempo changes follow audio while subdivisions stay rejected', () => {
  const tracker = new BeatFollower()
  tracker.set({ anchor: 0, period: 0.5 })
  let time = 0
  for (let n = 0; n < 60; n++) {
    time += 0.5 - n * 0.001
    const beat = tracker.sample(time, true)
    assert.equal(beat?.offbeat, false)
    assert.equal(tracker.sample(time + 0.22, true)?.offbeat, true)
    if (n === 59) assert.ok(beat!.bpm >= 133 && beat!.bpm <= 137)
  }
})

test('held bass and silence never generate synthetic hits and the lock expires', () => {
  const detector = new Detector()
  detector.follower.set({ anchor: 0, period: 0.5 })
  for (let i = 0; i < 1000; i++) {
    const row = detector.measure({ time: i / 200, bass: i < 400 ? -12 : -90, mid: 0, high: 0 }, defaults)
    assert.equal(row.impact, i === 0)
    if (i === 999) assert.equal(row.sync, undefined)
  }
})

test('ignore stray taps and allow a fresh, slower rhythm', () => {
  const taps = new Taps()
  for (const t of [0, 0.08, 0.5, 1.2, 1.45, 4, 5, 6]) assert.equal(taps.add(t, []).grid, undefined)
  assert.deepEqual(taps.add(7, []).grid, { period: 1, anchor: 7 })
  taps.reset()
  assert.equal(taps.add(8, []).grid, undefined)
})
