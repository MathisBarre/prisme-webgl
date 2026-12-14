import {
  AudioLines,
  ChevronDown,
  FlaskConical,
  Gauge,
  ListVideo,
  Maximize,
  Mic,
  Minimize,
  MonitorSpeaker,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  SkipBack,
  SkipForward,
  Sun,
  VolumeX,
  type IconNode,
} from 'lucide'
import type { ControlsOptions, Quality, Source } from '../contracts.ts'
import { limits } from '../profile.ts'
import { button, el, factor, icon, option, pad, timestamp, tip } from './elements.ts'
import { createTooltips } from './tooltips.ts'
import { WakeLock } from './wake.ts'
import './ui.css'

const sources: Record<Source, [IconNode, string, string, string, string]> = {
  display: [
    MonitorSpeaker,
    'Onglet ou ordinateur',
    'Partage',
    'O',
    'Partager le son d’un onglet ou du système',
  ],
  microphone: [Mic, 'Microphone', 'Micro', 'M', 'Écouter le microphone'],
  file: [Music2, 'Fichiers audio locaux', 'Fichier', 'L', 'Lire un ou plusieurs morceaux locaux'],
  test: [AudioLines, 'Test silencieux · 120 BPM', 'Test', 'B', 'Lancer le rythme synthétique silencieux'],
  silence: [VolumeX, 'Silence', 'Silence', 'S', 'Couper et libérer la source audio'],
}
const qualityLabels: Record<Quality, string> = {
  auto: 'Auto',
  low: 'Basse',
  medium: 'Moyenne',
  high: 'Haute',
}
const wakeKey = 'prisme.wake'
const within = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function createControls(opts: ControlsOptions) {
  const events = new AbortController()
  const { signal } = events
  const tips = createTooltips(signal)
  const root = el('div', 'prisme-ui')
  const bar = el('div', 'pr-bar')
  bar.setAttribute('role', 'group')
  bar.setAttribute('aria-label', 'Commandes du voyage')
  const row = el('div', 'pr-row')
  const panel = el('section', 'pr-panel')
  panel.id = 'pr-panel'
  panel.hidden = true
  const toast = el('div', 'prisme-notice')
  toast.setAttribute('role', 'status')
  const file = el('input')
  file.type = 'file'
  file.accept = 'audio/*'
  file.multiple = true
  file.hidden = true
  root.append(bar, panel, file)
  document.body.append(root, toast)

  let toastTimer = 0
  function notify(message: string) {
    window.clearTimeout(toastTimer)
    toast.textContent = message
    toast.classList.add('visible')
    toastTimer = window.setTimeout(() => toast.classList.remove('visible'), message.length > 60 ? 6400 : 2800)
  }

  type Menu = 'chapters' | 'source' | 'speed' | 'settings'
  let menu: Menu | null = null
  let digits = ''
  let hideTimer = 0
  function deferHide() {
    window.clearTimeout(hideTimer)
    hideTimer = window.setTimeout(() => {
      if (menu || opts.isLabOpen() || root.matches(':active')) {
        deferHide()
        return
      }
      // A shortcut can leave keyboard focus on the closed menu's trigger.
      // Retire that focus so Enter cannot activate an invisible control.
      const focused = document.activeElement
      if (focused instanceof HTMLElement && root.contains(focused)) focused.blur()
      root.classList.add('asleep')
      document.documentElement.classList.add('prisme-idle')
      tips.hide()
    }, 3000)
  }
  function show() {
    if (root.classList.contains('asleep')) {
      root.classList.remove('asleep')
      document.documentElement.classList.remove('prisme-idle')
      refresh()
    }
    deferHide()
  }
  function closeMenu() {
    if (!menu) return
    const anchor = menus[menu].anchor
    if (panel.contains(document.activeElement)) anchor.focus({ preventScroll: true })
    anchor.setAttribute('aria-expanded', 'false')
    panel.hidden = true
    tips.hide()
    menu = null
    refresh()
    deferHide()
  }
  function placePanel() {
    if (!menu) return
    const anchor = menus[menu].anchor.getBoundingClientRect()
    const { left, width } = root.getBoundingClientRect()
    const x = anchor.left - left + (anchor.width - panel.offsetWidth) / 2
    panel.style.left = `${within(x, 0, width - panel.offsetWidth)}px`
  }
  function toggleMenu(name: Menu) {
    const active = name === menu
    closeMenu()
    if (active) return
    show()
    tips.hide()
    const { anchor, title, contents } = menus[name]
    digits = ''
    menu = name
    anchor.setAttribute('aria-expanded', 'true')
    panel.setAttribute('aria-label', title)
    panel.replaceChildren(el('h2', '', title), ...contents)
    panel.hidden = false
    refresh()
    placePanel()
    const current = name === 'chapters' ? markerButtons[previousIndex]?.item : null
    const first = current ?? panel.querySelector<HTMLElement>('button:not(:disabled),input[type=range]')
    panel.scrollTop = current ? Math.max(0, current.offsetTop - panel.clientHeight / 2) : 0
    if (anchor.matches(':focus-visible') || document.activeElement === document.body)
      first?.focus({ preventScroll: true })
  }

  function togglePause() {
    opts.setPaused(!opts.paused())
    refresh()
  }
  function jump(index: number) {
    opts.seek(index)
    closeMenu()
  }
  function toggleGallery() {
    opts.setGallery(!opts.gallery())
    refresh()
  }
  function toggleLab() {
    closeMenu()
    opts.setLab(!opts.isLabOpen())
    tips.hide()
    show()
    refresh()
  }
  async function fullscreen() {
    closeMenu()
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      notify('Ce navigateur n’autorise pas le plein écran ici.')
    }
  }

  let pending: Source | undefined
  let requestId = 0
  async function select(source: Source, audioFile?: File[]) {
    closeMenu()
    if (source === 'file' && !audioFile) {
      file.value = ''
      file.click()
      return
    }
    const id = ++requestId
    pending = source
    refresh()
    if (source === 'display')
      notify('Sélectionnez un onglet puis cochez « Partager l’audio » dans le sélecteur.')
    try {
      await opts.audio.select(source, audioFile)
      if (id === requestId && source === 'display' && opts.audio.source === 'display')
        notify('Écoute du son partagé activée.')
    } catch (error) {
      if (id === requestId) notify(error instanceof Error ? error.message : 'Source indisponible.')
    } finally {
      if (id === requestId) {
        pending = undefined
        refresh()
      }
    }
  }
  file.addEventListener('change', () => {
    const chosen = Array.from(file.files ?? [])
    if (chosen.length) void select('file', chosen)
    file.value = ''
  })

  function activeSpeed() {
    return opts.gallery() ? opts.duration / opts.markers.length / 15 : opts.getProfile().speed
  }
  function setSpeed(speed: number) {
    if (opts.gallery()) {
      opts.setGallery(false)
      notify('Retour au voyage continu.')
    }
    opts.setProfile({ ...opts.getProfile(), speed: within(Math.round(speed * 100) / 100, 0.25, 3) })
    refresh()
  }
  function adjustGain(direction: number) {
    const profile = opts.getProfile()
    const [min, max, step] = limits.gain
    const value = profile.settings.gain + direction * step
    const gain = within(Math.round(value * 100) / 100, min, max)
    opts.setProfile({ ...profile, settings: { ...profile.settings, gain } })
    notify(`Effet des graves · ${factor(gain)}`)
    refresh()
  }

  const arcs = [
    'Le fil',
    'La graine',
    'Les marées',
    'Les révolutions',
    'Le papier',
    'Le vent',
    'L’anneau',
    'Les cétacés',
    'La forêt',
    'La ruche',
    'Le ciel de verre',
    'La goutte',
  ]
  const track = el('div', 'pr-track')
  const markerButtons = opts.markers.map(({ name, time }, index) => {
    const label = `Rejoindre « ${name} » · ${timestamp(time)}`
    const key = index < 9 ? String(index + 1) : 'R puis ' + pad(index + 1)
    const go = () => jump(index)
    const fill = el('span')
    const segment = button('pr-segment', label, key, go, fill)
    segment.style.flexGrow = String((opts.markers[index + 1]?.time ?? opts.duration) - time)
    track.append(segment)
    const item = button(
      'pr-option',
      label,
      pad(index + 1),
      go,
      el('small', '', pad(index + 1)),
      el('span', '', name),
      el('small', '', timestamp(time)),
    )
    return { item, fill }
  })
  const title = el('strong')
  const clock = el('small')
  const chapterName = el('span', 'pr-chapter-name')
  chapterName.append(title, clock)
  const chapter = button(
    'pr-chapter',
    'Choisir un passage',
    'R',
    () => toggleMenu('chapters'),
    chapterName,
    icon(ChevronDown, 13),
  )
  const play = button('pr-play', 'Suspendre le voyage', 'A', togglePause)
  const sourceName = el('span')
  const source = button('pr-source', 'Choisir la source audio', 'I', () => toggleMenu('source'))
  const speed = button('pr-speed', 'Régler la vitesse', 'V', () => toggleMenu('speed'))
  const lab = button('pr-lab', 'Ouvrir le laboratoire audio', 'D', toggleLab, icon(FlaskConical))
  const settings = button(
    'pr-settings',
    'Régler l’affichage',
    'P',
    () => toggleMenu('settings'),
    icon(Settings2),
  )
  const screen = button('pr-screen', 'Passer en plein écran', 'F', fullscreen)
  row.append(
    button('pr-step', 'Revenir au repère précédent', '←', () => opts.step(-1), icon(SkipBack, 15)),
    play,
    button('pr-step', 'Rejoindre le repère suivant', '→', () => opts.step(1), icon(SkipForward, 15)),
    chapter,
    speed,
    el('div', 'pr-divider'),
    source,
    lab,
    settings,
    screen,
  )
  bar.append(track, row)

  const gallery = option(ListVideo, 'Galerie · 15 s par vue', 'G', 'Activer la galerie', toggleGallery)
  const sourceButtons = (Object.keys(sources) as Source[]).map((id) => {
    const [shape, title, , key, label] = sources[id]
    return {
      id,
      node: option(shape, title, key, label, () => {
        void select(id)
      }),
    }
  })
  const tap = option(
    AudioLines,
    'Battre le tempo',
    'Espace',
    'Taper quatre fois sur les temps à suivre',
    () => opts.audio.tap(),
  )
  const clearTempo = option(
    RotateCcw,
    'Tempo libre',
    'T',
    'Effacer le tempo et revenir au suivi automatique',
    () => opts.audio.tap(true),
  )
  const playingTrack = el('p', 'pr-playing')
  const gainLabel = el('strong')
  const gainRow = el('div', 'pr-adjust')
  gainRow.append(
    el('span', '', 'Effet des graves'),
    button('', 'Atténuer l’effet des graves', '−', () => adjustGain(-1), '−'),
    gainLabel,
    button('', 'Renforcer l’effet des graves', '+', () => adjustGain(1), '+'),
  )
  const speedInput = el('input', 'pr-slider')
  speedInput.type = 'range'
  speedInput.min = '0.25'
  speedInput.max = '3'
  speedInput.step = '0.05'
  tip(speedInput, 'Vitesse de progression', '↑ ↓')
  speedInput.addEventListener('input', () => setSpeed(speedInput.valueAsNumber))
  const speedLabel = el('strong')
  const speedRow = el('div', 'pr-adjust')
  speedRow.append(icon(Gauge), speedInput, speedLabel)

  const qualityRow = el('div', 'pr-quality')
  const qualities = (Object.keys(qualityLabels) as Quality[]).map((id, i) => {
    const title = qualityLabels[id]
    const node = button(
      '',
      id === 'auto' ? 'Adapter la définition au débit d’images' : `Choisir la qualité ${title.toLowerCase()}`,
      String(i + 1),
      () => chooseQuality(id),
      title,
    )
    qualityRow.append(node)
    return { id, node }
  })
  function chooseQuality(id: Quality) {
    opts.setQuality(id)
    refresh()
  }
  const stats = el('p', 'pr-stats')
  const wakeButton = option(Sun, 'Écran toujours allumé', 'E', 'Maintenir l’écran allumé', toggleWake)
  const wakeStatus = el('p')
  const wake = new WakeLock(renderWake, signal)
  let wakeNotice = false
  function renderWake() {
    wakeButton.setAttribute('aria-pressed', String(wake.enabled))
    wakeButton.disabled = !wake.supported
    tip(
      wakeButton,
      !wake.supported
        ? 'Maintien indisponible'
        : wake.enabled
          ? 'Autoriser la mise en veille'
          : 'Maintenir l’écran allumé pendant la lecture',
    )
    wakeStatus.textContent = wake.status
    wakeStatus.classList.toggle('pr-active', wake.active)
    if (wakeNotice && !wake.requesting) {
      notify(wake.status)
      wakeNotice = false
    }
  }
  function toggleWake() {
    wakeNotice = menu !== 'settings'
    if (wake.supported) {
      wake.set(!wake.enabled, !opts.paused())
      try {
        localStorage.setItem(wakeKey, String(wake.enabled))
      } catch {
        /* Optional preference */
      }
    }
    renderWake()
  }

  const menus = {
    chapters: {
      anchor: chapter,
      title: 'Repères du voyage',
      contents: [
        gallery,
        option(SkipForward, 'Mondes imbriqués · 12:00', '31', 'Entrer dans les anneaux', () => jump(30)),
        ...markerButtons.flatMap(({ item }, i) =>
          i % 5 === 0 ? [el('h3', 'pr-arc', pad(i / 5 + 1) + ' · ' + arcs[i / 5]), item] : [item],
        ),
      ],
    },
    source: {
      anchor: source,
      title: 'Source audio',
      contents: [
        ...sourceButtons.map((s) => s.node),
        playingTrack,
        el('hr'),
        tap,
        clearTempo,
        el(
          'p',
          '',
          'Tape au moins quatre fois avec la musique. Les graves proches de tes frappes guideront les effets.',
        ),
        el(
          'p',
          '',
          'Pour le partage, choisissez un onglet et cochez « Partager l’audio ». Le son système dépend du navigateur et de l’OS.',
        ),
        el('p', '', 'Analyse locale, sans enregistrement ni envoi.'),
        el('hr'),
        gainRow,
      ],
    },
    speed: {
      anchor: speed,
      title: 'Vitesse du voyage',
      contents: [
        speedRow,
        option(RotateCcw, 'Revenir à 1×', '0', 'Revenir à la vitesse normale', () => setSpeed(1)),
        el('p', '', '↑ et ↓ par pas de 0,25×. La musique reste à sa vitesse d’origine.'),
      ],
    },
    settings: {
      anchor: settings,
      title: 'Qualité de rendu',
      contents: [
        qualityRow,
        stats,
        el('hr'),
        wakeButton,
        wakeStatus,
        el('p', '', 'Le navigateur peut libérer le verrou pour économiser la batterie.'),
      ],
    },
  }
  for (const { anchor } of Object.values(menus)) {
    anchor.setAttribute('aria-expanded', 'false')
    anchor.setAttribute('aria-controls', panel.id)
  }

  let previousPause: boolean | undefined
  let previousScreen: boolean | undefined
  let previousSource = ''
  let previousTime = ''
  let previousIndex = -1
  let previousSpeed = ''
  function refresh() {
    const paused = opts.paused()
    if (paused !== previousPause) {
      previousPause = paused
      tip(play, paused ? 'Reprendre le voyage' : 'Suspendre le voyage')
      play.replaceChildren(icon(paused ? Play : Pause, 15))
      wake.set(wake.enabled, !paused)
    }
    const full = Boolean(document.fullscreenElement)
    if (full !== previousScreen) {
      previousScreen = full
      screen.replaceChildren(icon(full ? Minimize : Maximize))
      tip(screen, full ? 'Quitter le plein écran' : 'Passer en plein écran')
    }
    const currentSpeed = activeSpeed()
    const displaySpeed = factor(currentSpeed)
    if (previousSpeed !== displaySpeed) {
      previousSpeed = displaySpeed
      speedLabel.textContent = speed.textContent = displaySpeed
      speedInput.value = String(currentSpeed)
    }
    const playing = opts.audio.source
    const selected = pending ?? playing
    const [, , name] = sources[selected]
    const bpm = opts.audio.current.sync?.bpm
    const key = pending ? 'pending' + selected : playing + (bpm ?? '')
    if (previousSource !== key) {
      previousSource = key
      sourceName.textContent = pending ? 'Attente…' : bpm ? bpm + ' BPM' : name
      source.replaceChildren(icon(sources[selected][0]), sourceName, icon(ChevronDown, 13))
      source.classList.toggle('pr-active', selected !== 'silence')
    }
    const t = ((opts.position() % opts.duration) + opts.duration) % opts.duration
    let current = 0
    opts.markers.forEach(({ time }, i) => {
      if (t >= time) current = i
      const length = (opts.markers[i + 1]?.time ?? opts.duration) - time
      const value = within((t - time) / length, 0, 1)
      markerButtons[i].fill.style.transform = `scaleX(${value})`
    })
    if (previousIndex !== current) {
      previousIndex = current
      title.textContent = opts.markers[current].name
      markerButtons.forEach(({ item }, i) => item.setAttribute('aria-current', String(i === current)))
    }
    const timeLabel = opts.gallery()
      ? `Galerie  ·  ${pad(current + 1)}`
      : `${timestamp(t)} / ${timestamp(opts.duration)}`
    if (previousTime !== timeLabel) {
      previousTime = timeLabel
      clock.textContent = timeLabel
    }
    const open = opts.isLabOpen()
    tip(lab, open ? 'Fermer le laboratoire audio' : 'Ouvrir le laboratoire audio')
    lab.setAttribute('aria-pressed', String(open))
    tip(chapter, menu === 'chapters' ? 'Fermer les repères' : `Choisir un passage · ${title.textContent}`)
    tip(source, menu === 'source' ? 'Fermer les sources audio' : `Choisir la source audio · ${name}`)
    tip(speed, menu === 'speed' ? 'Fermer la vitesse' : 'Régler la vitesse · ↑ ↓')
    tip(settings, menu === 'settings' ? 'Fermer les réglages' : 'Régler l’affichage')
    if (menu === 'settings') {
      const { fps, width, height } = opts.stats()
      stats.textContent = `${fps > 0 ? Math.round(fps) : '–'} images/s  ·  ${width} × ${height} px`
      qualities.forEach(({ id, node }) => node.setAttribute('aria-pressed', String(id === opts.quality())))
    } else if (menu === 'source') {
      playingTrack.hidden = !opts.audio.playing
      if (playingTrack.textContent !== opts.audio.playing) playingTrack.textContent = opts.audio.playing
      gainLabel.textContent = factor(opts.getProfile().settings.gain)
      sourceButtons.forEach(({ id, node }) =>
        node.setAttribute('aria-pressed', String(id === playing && !pending)),
      )
    } else if (menu === 'chapters') {
      gallery.setAttribute('aria-pressed', String(opts.gallery()))
      tip(gallery, opts.gallery() ? 'Revenir au voyage continu' : 'Activer la galerie automatique')
    }
  }

  window.addEventListener(
    'keydown',
    (event) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey)
        return
      const target = event.target
      const key = event.key.toLowerCase()
      if (key === 'escape') {
        if (menu) closeMenu()
        else if (opts.isLabOpen()) toggleLab()
        return
      }
      if (target instanceof HTMLElement) {
        if (target.isContentEditable || target.matches('textarea,select,input:not([type=range])')) return
        if (
          key.startsWith('arrow') &&
          target.matches('input,[role=slider]') &&
          !(target === speedInput && (key === 'arrowup' || key === 'arrowdown'))
        )
          return
      }
      // Never call show() or reset the inactivity timer on directional seeks.
      if (key === 'arrowleft' || key === 'arrowright') {
        event.preventDefault()
        if (!event.repeat) opts.step(key === 'arrowleft' ? -1 : 1)
        return
      }
      if (key === 'tab') return show()
      if (key === ' ' || key === 't') {
        if (
          key === ' ' &&
          target instanceof HTMLElement &&
          target.closest('button:focus-visible') &&
          !tap.contains(target)
        )
          return
        event.preventDefault()
        if (!event.repeat) opts.audio.tap(key === 't')
        return
      }
      const gainUp = key === '+' || key === '='
      const gainDown = key === '-' || key === '−'
      if (event.repeat && !key.startsWith('arrow') && !gainDown && !gainUp) return
      if (menu === 'chapters' && /^[0-9]$/.test(key)) {
        event.preventDefault()
        digits += key
        if (digits.length === 2) {
          const index = Number(digits) - 1
          digits = ''
          if (opts.markers[index]) jump(index)
          else {
            closeMenu()
            notify('Choisis un repère de 01 à ' + opts.markers.length)
          }
        } else {
          const heading = panel.querySelector('h2')
          if (heading) heading.textContent = 'Repère ' + digits + '…'
        }
        return
      }
      const sourceKey = sourceButtons.find(({ id }) => sources[id][3].toLowerCase() === key)
      if (sourceKey) void select(sourceKey.id)
      else if (key === 'a') togglePause()
      else if (key === 'g') toggleGallery()
      else if (key === 'd') toggleLab()
      else if (key === 'f') void fullscreen()
      else if (key === 'e') toggleWake()
      else if (key === 'r') toggleMenu('chapters')
      else if (key === 'i') toggleMenu('source')
      else if (key === 'p') toggleMenu('settings')
      else if (key === 'v') toggleMenu('speed')
      else if (gainUp || gainDown) adjustGain(gainUp ? 1 : -1)
      else if (key === '0') setSpeed(1)
      else if (key === 'arrowup' || key === 'arrowdown')
        setSpeed(activeSpeed() + (key === 'arrowup' ? 0.25 : -0.25))
      else if (/^[1-9]$/.test(key)) {
        const index = Number(key) - 1
        if (menu === 'settings' && qualities[index]) chooseQuality(qualities[index].id)
        else if (opts.markers[index]) jump(index)
      } else return
      event.preventDefault()
      show()
    },
    { signal },
  )
  window.addEventListener('pointermove', show, { passive: true, signal })
  document.addEventListener(
    'pointerdown',
    (event) => {
      show()
      if (!root.contains(event.target as Node)) closeMenu()
    },
    { signal },
  )
  document.addEventListener(
    'dblclick',
    (event) => {
      if (!(event.target as Element).closest('.prisme-ui,.prisme-lab,button,input,textarea'))
        void fullscreen()
    },
    { signal },
  )
  document.addEventListener('fullscreenchange', refresh, { signal })
  window.addEventListener('resize', placePanel, { signal })

  try {
    wake.set(localStorage.getItem(wakeKey) === 'true', !opts.paused())
  } catch {
    /* Optional preference */
  }
  renderWake()
  refresh()
  show()
  const poll = window.setInterval(() => {
    if (!document.hidden && !root.classList.contains('asleep')) refresh()
  }, 160)

  return {
    notify,
    dispose() {
      events.abort()
      window.clearTimeout(hideTimer)
      window.clearTimeout(toastTimer)
      window.clearInterval(poll)
      document.documentElement.classList.remove('prisme-idle')
      root.remove()
      toast.remove()
    },
  }
}
