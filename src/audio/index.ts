import type { Settings } from '../contracts.ts'
import { createEngine } from './engine.ts'
import workletUrl from './worklet.ts?worker&url'

export function createAudio(settings: Settings, notify: (message: string) => void) {
  return createEngine(settings, notify, workletUrl)
}
