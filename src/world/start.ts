import { createAudio } from '../audio/index.ts'
import type { ControlsOptions, Profile, Quality } from '../contracts.ts'
import { createLab } from '../lab/index.ts'
import { defaults, parseProfile } from '../profile.ts'
import { duration, markers, startTime, Travel } from '../travel.ts'
import { createControls } from '../ui/index.ts'
import { createWorld, reactionAt } from './renderer.ts'

const key = 'prisme.prefs.v1'
const scales = [550_000, 860_000, 1_300_000, 1_960_000, 2_950_000, 3_700_000]
const manual = { low: 0, medium: 2, high: 5 }
export function start() {
  const canvas = document.querySelector<HTMLCanvasElement>('#world')!
  const alert = document.querySelector<HTMLElement>('#fault')!
  function fault(message: string) {
    alert.hidden = false
    alert.textContent = message
  }
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  })
  if (!gl)
    return fault(
      'Prisme a besoin de WebGL 2. Active l’accélération graphique et relance ton navigateur ou ouvre cette page dans une version récente de Chrome, Safari ou Firefox.',
    )
  let draw: ReturnType<typeof createWorld>
  function compile(context: WebGL2RenderingContext) {
    try {
      draw = createWorld(context)
      alert.hidden = true
      return true
    } catch (error) {
      console.error(error)
      fault(
        'Le pilote graphique n’a pas pu initialiser la scène. Essaie un autre navigateur compatible WebGL 2.',
      )
      return false
    }
  }
  if (!compile(gl)) return
  const travel = new Travel()
  travel.time = startTime(location.hash)
  const stats = { fps: 0, width: 0, height: 0 }
  let profile: Profile = { version: 1, speed: 1, settings: { ...defaults } }
  let quality: Quality = 'auto'
  let level = 3
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}')
    if (saved.profile) profile = parseProfile(JSON.stringify(saved.profile))
    if (['auto', 'low', 'medium', 'high'].includes(saved.quality)) quality = saved.quality
    travel.gallery = saved.gallery === true
  } catch {
    /* Storage is optional, including in file mode. */
  }
  travel.speed = profile.speed
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ profile, quality, gallery: travel.gallery }))
    } catch {
      /* Private tab */
    }
  }
  function resize() {
    const w = canvas.clientWidth || innerWidth,
      h = canvas.clientHeight || innerHeight
    const cap = scales[quality === 'auto' ? level : manual[quality]]
    const ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(cap / (w * h)), 4096 / Math.max(w, h))
    const width = Math.max(1, Math.round(w * ratio)),
      height = Math.max(1, Math.round(h * ratio))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    stats.width = width
    stats.height = height
  }
  let labOpen = false
  const notify = (message: string) => ui.notify(message)
  const audio = createAudio(profile.settings, notify)
  let liveSample = audio.current
  const options: ControlsOptions = {
    audio,
    notify,
    markers,
    duration,
    getProfile: () => profile,
    setProfile(next) {
      profile = parseProfile(JSON.stringify(next))
      travel.speed = profile.speed
      audio.configure(profile.settings)
      save()
    },
    position: () => travel.position,
    step: (sign) => travel.step(sign),
    seek: (index) => travel.seek(index),
    setPaused: (paused) => travel.togglePause(paused),
    paused: () => travel.paused,
    quality: () => quality,
    setQuality(q) {
      quality = q
      resize()
      save()
    },
    gallery: () => travel.gallery,
    setGallery(enabled) {
      travel.gallery = enabled
      save()
    },
    reaction: () => reactionAt(travel.position, liveSample),
    setLab(open) {
      labOpen = open
      lab.setOpen(open)
    },
    isLabOpen: () => labOpen,
    stats: () => stats,
  }
  const lab = createLab(options)
  const ui = createControls(options)
  let animation = 0,
    last = 0,
    samples = 0,
    elapsed = 0,
    headroom = 0,
    life = travel.time,
    lost = false
  function frame(now: number) {
    if (lost || document.hidden) return
    const dt = last ? Math.max(0, (now - last) / 1000) : 0
    last = now
    const delta = Math.min(0.12, dt)
    life += delta
    const t = travel.tick(delta)
    liveSample = audio.current
    draw(t, life, liveSample)
    if (dt > 0) {
      elapsed += dt
      samples++
    }
    if (elapsed > 1.5) {
      stats.fps = samples / elapsed
      if (quality === 'auto') {
        headroom = stats.fps > 58 ? headroom + 1 : 0
        if (stats.fps < 49 && level > 0) {
          level--
          resize()
        } else if (headroom >= 5 && level < scales.length - 1) {
          level++
          headroom = 0
          resize()
        }
      }
      elapsed = 0
      samples = 0
    }
    animation = requestAnimationFrame(frame)
  }
  function resume() {
    cancelAnimationFrame(animation)
    last = 0
    elapsed = 0
    samples = 0
    if (!lost && !document.hidden) {
      resize()
      animation = requestAnimationFrame(frame)
    }
  }
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    lost = true
    cancelAnimationFrame(animation)
    fault('Le navigateur a suspendu le rendu 3D. Reprise dès que le contexte est rétabli.')
  })
  canvas.addEventListener('webglcontextrestored', () => {
    lost = !compile(gl)
    resume()
  })
  addEventListener('resize', resize)
  document.addEventListener('visibilitychange', resume)
  addEventListener('pagehide', () => {
    cancelAnimationFrame(animation)
    audio.dispose()
  })
  addEventListener('pageshow', resume)
  resume()
}
