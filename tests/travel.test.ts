import { acts } from '../src/world/acts.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Travel, duration, markers, startTime, wrap } from '../src/travel.ts'
import { defaults, parseProfile } from '../src/profile.ts'
import { Path, track, span } from '../src/world/path.ts'
import { reactionAt } from '../src/world/renderer.ts'

const near = (x: number, y: number, precision = 1e-6) =>
  assert.ok(Math.abs(x - y) < precision, `${x} vs ${y}`)

test('gallery links accept timestamps inside the journey and ignore unrelated or invalid fragments', () => {
  for (const second of [0, 52, 150, 272, 368, 488, 638, 720, 1000, 1320, duration - 1]) {
    assert.equal(startTime('#t=' + second), second)
  }
  for (const hash of ['', '#123', '#t=-1', '#t=1440', '#t=12.3', '#t=1e2', '#t=12&mic=true']) {
    assert.equal(startTime(hash), 0)
  }
})

test('all sixty chapters stay on time across several laps at both speed limits', () => {
  assert.equal(duration, 1440)
  assert.equal(markers.length, 60)
  assert.equal(new Set(markers.map((marker) => marker.name)).size, 60)
  for (const speed of [0.25, 3]) {
    const travel = new Travel()
    travel.speed = speed
    travel.time = duration - 0.125
    for (let frame = 1; frame <= (60 * duration * 2) / speed; frame++) {
      travel.tick(1 / 60)
      if (frame % 60 === 0) near(travel.position, wrap((frame * speed) / 60 - 0.125))
    }
    near(travel.time, duration * 3 - 0.125)
  }
})

test('random access takes the shorter route and keeps the selected speed after arrival', () => {
  const travel = new Travel()
  travel.speed = 2.75
  for (let n = 0; n < markers.length; n++) {
    const index = (n * 19 + 29) % markers.length
    const before = travel.time
    travel.seek(index)
    travel.tick(5)
    assert.ok(Math.abs(travel.time - before) <= duration / 2)
    near(travel.position, markers[index].time)
    near(travel.tick(0.25), markers[index].time + travel.speed * 0.25)
  }
})

test('position, aim, FOV and roll are C1 across all joins in both directions', () => {
  const epsilon = 0.0001
  for (let t = 0; t <= duration; t += 6)
    for (let k = 0; k < 8; k++) {
      const current = track(t, k)
      near(current + ([2, 5].includes(k) ? span : 0), track(t + duration, k))
      near((current - track(t - epsilon, k)) / epsilon, (track(t + epsilon, k) - current) / epsilon, 0.001)
    }
  for (let t = 0; t < duration; t += 0.05) {
    const dx = track(t, 3) - track(t, 0)
    const dy = track(t, 4) - track(t, 1)
    const dz = track(t, 5) - track(t, 2)
    // The camera can now orbit and turn back. Keep the look direction clear
    // of the vertical axis even with the added horizontal sway.
    assert.ok(Math.hypot(dx, dy, dz) > 1 && Math.hypot(dx, dz) > 0.4, String(t))
    assert.ok(track(t, 6) > 20 && track(t, 6) < 110)
    if (t < 714) {
      assert.ok(dz > 8)
      assert.ok(track(t + 0.05, 2) > track(t, 2))
    }
  }
})

test('paused travel stays fixed while internal time and sound remain independent', () => {
  const travel = new Travel()
  travel.togglePause(true)
  const path = new Path()
  const position = path.pose(travel.tick(1), 0, 1.6).position.clone()
  assert.ok(path.pose(travel.tick(1), 1, 1.6).position.distanceTo(position) > 0.05)
  assert.equal(travel.time, 0)
  for (const marker of markers) {
    const t = marker.time
    const off = { age: 60, impulse: 0, mid: 0, high: 0 }
    assert.equal(reactionAt(t, off).value, 0)
    const age = reactionAt(t, off).delay / 1000
    assert.ok(reactionAt(t, { ...off, age, impulse: 0.5 }).value > 0)
  }
})

test('each step at rest reaches its neighbour in both directions including across zero', () => {
  const travel = new Travel()
  travel.togglePause(true)
  for (const sign of [-1, 1] as const)
    for (let i = 0; i < markers.length; i++) {
      const start = travel.time
      travel.step(sign)
      for (let frame = 0; frame < 320; frame++) travel.tick(1 / 60)
      near(travel.time, start + sign * 24)
      near(travel.position, wrap(start + sign * 24))
    }
})

test('rapid reversals preserve position and signed velocity, then settle on the requested marker', () => {
  const t = new Travel()
  t.togglePause(true)
  t.step(1)
  t.tick(0.8)
  for (let i = 0; i < 40; i++) {
    const a = t.time
    t.tick(0.000001)
    const b = t.time
    t.step(i % 2 ? -1 : 1)
    near(t.time, b)
    t.tick(0.000001)
    near(b - a, t.time - b, 1e-9)
    t.tick(0.04)
  }
  t.seek(3)
  for (let i = 0; i < 400; i++) t.tick(1 / 60)
  near(t.position, 72)
})

test('gallery runs each chapter in 15 s, speed and pause are independent', () => {
  const travel = new Travel()
  for (const speed of [0.25, 3]) {
    travel.time = 0
    travel.speed = speed
    travel.gallery = true
    for (let j = 0; j < markers.length; j++) near(travel.tick(15), wrap((j + 1) * 24))
    travel.togglePause(true)
    near(travel.tick(100), 0)
    travel.togglePause(false)
    travel.gallery = false
    near(travel.tick(2), speed * 2)
  }
})

test('JSON v1 round trip, bounds, version, non-numeric inputs and missing values', () => {
  const profile = {
    version: 1,
    speed: 2.75,
    settings: { ...defaults, attack: 1.75, interval: 90, gain: 2.2 },
  }
  assert.deepEqual(parseProfile(JSON.stringify(profile)), profile)
  for (const invalid of [
    {},
    { version: 2 },
    { speed: 0.1 },
    { speed: '1' },
    { settings: {} },
    { settings: { ...defaults, decay: 1 } },
    { settings: { ...defaults, gain: 4 } },
  ]) {
    if (!Object.keys(invalid).length) assert.throws(() => parseProfile('!'))
    else assert.throws(() => parseProfile(JSON.stringify({ ...profile, ...invalid })))
  }
})

test('the six nested worlds cover the second half and fit the WebGL index buffer', () => {
  assert.equal(acts.length, 6)
  for (const [i, act] of acts.entries()) {
    assert.equal(act.shots.length, 20)
    assert.equal(act.chapters.length, 5)
    assert.ok(act.shots.every((shot) => shot.length === 8 && shot.every(Number.isFinite)))
    for (const [j, [title]] of act.chapters.entries()) {
      const entry = markers[30 + i * 5 + j]
      assert.equal(entry.name, title)
      assert.equal(entry.time, 720 + i * 120 + j * 24)
      assert.ok(entry.palette.every(Number.isFinite))
    }
    for (const { u, v, count } of act.layers) {
      assert.ok([u, v, count].every((n) => Number.isInteger(n) && n > 0))
      assert.ok((u + 1) * (v + 1) <= 65535)
    }
  }
})

test('the banking camera stays smooth throughout the whale orbit and the tree climb', () => {
  const path = new Path()
  for (const aspect of [9 / 16, 16 / 9]) {
    const orientation = path.pose(720, 720, aspect).quaternion.clone()
    for (let frame = 1; frame <= 720 * 20; frame++) {
      const t = 720 + frame / 20
      const { quaternion } = path.pose(t, t, aspect)
      assert.ok(orientation.angleTo(quaternion) < Math.PI / 120, 'unexpected turn at ' + t)
      orientation.copy(quaternion)
    }
  }
})
