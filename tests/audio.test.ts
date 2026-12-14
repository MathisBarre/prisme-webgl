import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Sample, Settings } from '../src/contracts.ts'
import { defaults } from '../src/profile.ts'
import { Detector, toDb } from '../src/audio/detector.ts'
import { Spectrum, HZ } from '../src/audio/spectrum.ts'
import { testSignal } from '../src/audio/test-signal.ts'
import { History } from '../src/audio/history.ts'
import { createEngine } from '../src/audio/engine.ts'

function analyse(rate: number, seconds: number, signal = testSignal, settings: Settings = defaults) {
  const meter = new Spectrum(rate)
  const detector = new Detector()
  const rows: Sample[] = []
  for (let frame = 0; frame < rate * seconds; frame++) {
    if (!meter.push(signal(frame / rate))) continue
    const { bass, mid, high } = meter
    rows.push(detector.measure({ time: (rows.length + 1) / HZ, bass: toDb(bass), mid, high }, settings))
  }
  return rows
}

const impacts = (rows: readonly Sample[]) => rows.filter((s) => s.impact).map((s) => s.time)

test('120 BPM at common sample rates, no repeats on the held note, lockout and silence', () => {
  for (const rate of [44100, 48000, 96000]) {
    const phrase = analyse(rate, 8)
    assert.equal(phrase.length, 8 * HZ)
    assert.deepEqual(impacts(phrase), [0.005, 0.51, 1.005, 1.51, 2.01, 4.01, 4.51, 5.005, 5.515])
    const double = phrase.find((s) => s.time === 5.11)!
    assert.ok(double.bass >= double.threshold && double.locked)
    assert.equal(double.decision, 'Verrouillage')
    assert.ok(phrase.at(-1)!.impulse < 0.001)
  }
})

test('steady bass, high notes and a signal below the noise floor', () => {
  const tone =
    (hz: number, amp = 0.35) =>
    (t: number) =>
      amp * Math.sin(2 * Math.PI * hz * t)
  for (const frequency of [28, 47, 60, 110]) {
    assert.equal(impacts(analyse(48000, 3, tone(frequency), { ...defaults, attack: 1.05 })).length, 1)
  }
  for (const sound of [tone(4200), tone(60, 0.003), () => 0]) {
    assert.equal(impacts(analyse(48000, 1, sound)).length, 0)
  }
})

test('gain and decay leave detector decisions unchanged', () => {
  const a = analyse(48000, 8)
  const b = analyse(48000, 8, testSignal, { ...defaults, gain: 2, decay: 500 })
  assert.deepEqual(impacts(a), impacts(b))
  assert.equal(b[0].impulse, a[0].impulse * 2)
  assert.ok(b[50].impulse > a[50].impulse * 2)
  assert.equal(a[50].age, 0.25)
})

test('six-second window wraps, A/B starts warm and a frozen comparison stays frozen', () => {
  const rows = analyse(44100, 32)
  const buffer = new History()
  for (const row of rows.slice(0, 6 * HZ)) buffer.push(row)
  const frozen = buffer.snapshot()
  for (const row of rows.slice(6 * HZ)) buffer.push(row)
  assert.deepEqual(buffer.recent(), rows.slice(-6 * HZ - 1))
  assert.deepEqual(impacts(buffer.snapshot()(defaults)), impacts(buffer.recent()))
  assert.equal(impacts(frozen(defaults)).length, 9)
  assert.equal(impacts(frozen({ ...defaults, interval: 60 })).length, 10)
  assert.equal(impacts(frozen({ ...defaults, attack: 3 })).length, 5)
  assert.deepEqual(frozen(defaults), rows.slice(0, 6 * HZ))
})

test('actual worklet code with mocked processor host, 128-sample blocks and zero audio output', async () => {
  const rows: Sample[] = []
  class Processor {
    port = { postMessage: (s: Sample) => rows.push(s) }
  }
  let Worklet: any
  Object.assign(globalThis, {
    AudioWorkletProcessor: Processor,
    sampleRate: 48000,
    registerProcessor: (_: string, ctor: unknown) => {
      Worklet = ctor
    },
  })
  await import('../src/audio/worklet.ts')
  const worklet = new Worklet({ processorOptions: { test: true, settings: defaults } })
  const output = new Float32Array(128)
  for (let i = 0; i < (8 * 48000) / output.length; i++) worklet.process([], [[output]])
  assert.ok(output.every((v) => v === 0))
  assert.deepEqual(impacts(rows), impacts(analyse(48000, 8)))
  worklet.port.onmessage({ data: { ...defaults, gain: 0 } })
  for (let i = 0; i < 20; i++) worklet.process([], [[output]])
  assert.equal(rows.at(-1)!.impulse, 0)
  worklet.port.onmessage({ data: null })
  assert.equal(worklet.process([], [[output]]), false)
})

test('mocked media lifecycle, denied permissions, missing tracks, cancellation, source loss and file end', async () => {
  class Track extends EventTarget {
    readyState = 'live'
    enabled = true
    stop() {
      this.readyState = 'ended'
    }
  }
  function capture(hasAudio = true) {
    const video = new Track()
    const audio = new Track()
    return {
      getAudioTracks: () => (hasAudio ? [audio] : []),
      getVideoTracks: () => [video],
      getTracks: () => (hasAudio ? [audio, video] : [video]),
    }
  }
  const speakers = {}
  let contexts = 0
  let audibleInputs = 0
  class Node {
    connect(target: unknown) {
      if (target === speakers) audibleInputs++
    }
    disconnect() {}
  }
  class Context {
    constructor() {
      contexts++
    }
    destination = speakers
    audioWorklet = { addModule: async () => {} }
    async close() {
      contexts--
    }
    async resume() {}
    createMediaStreamSource() {
      return new Node()
    }
    createMediaElementSource() {
      return new Node()
    }
  }
  class Meter extends Node {
    port = { postMessage() {}, close() {} }
    connect() {} // Processors route silence to the destination.
  }
  let player: Player
  class Player extends EventTarget {
    src: string
    paused = false
    constructor(url: string) {
      super()
      this.src = url
      player = this
    }
    async play() {}
    pause() {
      this.paused = true
    }
    load() {}
    removeAttribute() {
      this.src = ''
    }
  }
  let resolvePermission!: (stream: ReturnType<typeof capture>) => void
  const devices = {
    getDisplayMedia: () =>
      new Promise<ReturnType<typeof capture>>((resolve) => {
        resolvePermission = resolve
      }),
    getUserMedia: async () => {
      throw new DOMException('Refused', 'NotAllowedError')
    },
  }
  Object.assign(globalThis, {
    window: { isSecureContext: true, AudioContext: Context },
    AudioContext: Context,
    AudioWorkletNode: Meter,
    Audio: Player,
  })
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: devices })
  const messages: string[] = []
  const audio = createEngine(defaults, (message) => messages.push(message), 'worklet.js')
  assert.equal(contexts, 0)
  await assert.rejects(audio.select('microphone'), /refusée/)
  const silent = capture(false)
  const missing = audio.select('display')
  resolvePermission(silent)
  await assert.rejects(missing, /Aucune piste/)
  assert.equal(silent.getTracks()[0].readyState, 'ended')
  const stale = capture()
  const first = audio.select('display')
  await audio.select('test')
  resolvePermission(stale)
  await first
  assert.ok(stale.getTracks().every((t) => t.readyState === 'ended'))
  assert.equal(audio.source, 'test')
  const live = capture()
  const second = audio.select('display')
  resolvePermission(live)
  await second
  assert.equal(audio.source, 'display')
  assert.equal(audibleInputs, 0)
  live.getVideoTracks()[0].dispatchEvent(new Event('ended'))
  assert.ok(live.getTracks().every((t) => t.readyState === 'ended'))
  assert.equal(audio.source, 'silence')
  assert.equal(messages.length, 1)
  await audio.select('file', new File([], 'sample.wav'))
  assert.equal(audibleInputs, 1)
  player!.dispatchEvent(new Event('ended'))
  assert.ok(player!.paused)
  assert.equal(audio.source, 'silence')
  assert.equal(messages.length, 2)
  await audio.select('file', [new File([], 'un.wav'), new File([], 'deux.mp3')])
  assert.match(audio.playing, /1 \/ 2 · un.wav/)
  const previous = player!.src
  player!.dispatchEvent(new Event('ended'))
  assert.match(audio.playing, /2 \/ 2 · deux.mp3/)
  assert.notEqual(player!.src, previous)
  assert.equal(audio.source, 'file')
  assert.equal(contexts, 1)
  player!.dispatchEvent(new Event('ended'))
  assert.equal(audio.playing, '')
  assert.equal(contexts, 0)
  await audio.select('test')
  await audio.select('silence')
  audio.dispose()
  assert.equal(contexts, 0)
})
