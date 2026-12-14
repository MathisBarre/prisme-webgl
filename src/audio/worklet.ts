import type { BeatGrid } from './tempo.ts'
import type { Settings } from '../contracts.ts'
import { Detector, toDb } from './detector.ts'
import { Spectrum, HZ } from './spectrum.ts'
import { testSignal } from './test-signal.ts'

// The DOM library describes AudioWorkletNode but not its processor global scope.
declare const sampleRate: number
declare class AudioWorkletProcessor {
  readonly port: MessagePort
}
declare function registerProcessor(name: string, processor: typeof PrismeProcessor): void

class PrismeProcessor extends AudioWorkletProcessor {
  private spectrum = new Spectrum(sampleRate)
  private detector = new Detector()
  private settings: Settings
  private synthetic: boolean
  private frame = 0
  private count = 0
  private alive = true

  constructor(options: { processorOptions: { settings: Settings; test: boolean } }) {
    super()
    this.settings = options.processorOptions.settings
    this.synthetic = options.processorOptions.test
    this.port.onmessage = ({ data }: MessageEvent<Settings | { grid: BeatGrid | null } | null>) => {
      if (data === null) this.alive = false
      else if ('grid' in data) this.detector.follower.set(data.grid)
      else this.settings = data
    }
  }

  process(inputs: Float32Array[][], outputs: Float32Array[][]) {
    if (!this.alive) return false
    const input = inputs[0]?.[0]
    const spectrum = this.spectrum
    // Outputs arrive zero-filled. We deliberately never write audio to them.
    for (let i = 0; i < outputs[0][0].length; i++) {
      const x = this.synthetic ? testSignal(this.frame++ / sampleRate) : (input?.[i] ?? 0)
      if (!spectrum.push(x)) continue
      this.port.postMessage(
        this.detector.measure(
          {
            time: ++this.count / HZ,
            bass: toDb(spectrum.bass),
            mid: Math.min(1, Math.sqrt(spectrum.mid * 2.5)),
            high: Math.min(1, Math.sqrt(spectrum.high * 4)),
          },
          this.settings,
        ),
      )
    }
    return true
  }
}

registerProcessor('prisme', PrismeProcessor)
