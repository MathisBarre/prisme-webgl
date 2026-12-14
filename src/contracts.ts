export type Source = 'silence' | 'microphone' | 'display' | 'file' | 'test'
export interface Settings {
  attack: number // multiplier
  floor: number // dBFS
  interval: number // ms
  decay: number // ms
  gain: number // multiplier
}
export interface Sample {
  time: number // seconds
  bass: number // dBFS
  edge?: boolean
  sync?: { bpm: number; offbeat: boolean }
  threshold: number // dBFS
  impact: boolean
  locked: boolean
  decision: string
  impulse: number
  mid: number // 0..1
  high: number // 0..1
  age: number // seconds from last impact
}
export interface AudioEngine {
  readonly source: Source
  readonly current: Sample
  readonly playing: string
  history(): readonly Sample[]
  replaySnapshot(): (settings: Settings) => readonly Sample[]
  replay(settings: Settings): readonly Sample[]
  tap(reset?: boolean): void
  configure(settings: Settings): void
  select(source: Source, file?: File | readonly File[]): Promise<void> // reject with French message
  dispose(): void
}
export interface Profile {
  version: 1
  speed: number
  settings: Settings
}
export type Quality = 'auto' | 'low' | 'medium' | 'high'
export interface Reaction {
  scene: string
  parameter: string
  value: number
  unit: string
  delay: number // ms
}
export interface Shared {
  audio: AudioEngine
  getProfile(): Profile
  setProfile(profile: Profile): void
  gallery(): boolean
  setGallery(enabled: boolean): void
  reaction(): Reaction
  notify(message: string): void
  setLab(open: boolean): void
  isLabOpen(): boolean
}
export interface ControlsOptions extends Shared {
  markers: readonly { time: number; name: string }[]
  duration: number
  position(): number // seconds
  step(direction: -1 | 1): void
  seek(index: number): void
  paused(): boolean
  setPaused(paused: boolean): void
  quality(): Quality
  setQuality(quality: Quality): void
  stats(): { fps: number; width: number; height: number }
}
