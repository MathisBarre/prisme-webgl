import { Activity, AudioLines, Pause, Play, Square, X } from 'lucide'
import type { Sample, Settings, Shared, Source } from '../contracts.ts'
import { button, el, icon, tip } from '../ui/elements.ts'
import { createChart, decimal, type Comparison } from './chart.ts'
import { createSettings, differences } from './settings.ts'
import './lab.css'

const sourceNames: Record<Source, string> = {
  test: 'Test 120 BPM',
  display: 'Son partagé',
  microphone: 'Micro',
  file: 'Fichier',
  silence: 'Silence',
}

function show(node: HTMLElement, value: string) {
  if (node.textContent !== value) node.textContent = value
}

export function createLab(shared: Shared) {
  const { audio } = shared
  const root = el('aside', 'prisme-lab')
  root.setAttribute('aria-label', 'Laboratoire audio')
  root.hidden = true
  const heading = el('header', 'lab-row')
  const close = button(
    'lab-flat lab-x',
    'Fermer le laboratoire audio',
    'D / Échap',
    () => shared.setLab(false),
    icon(X, 18),
  )
  const test = button('lab-test', 'Lancer le test silencieux à 120 BPM', 'B', async () => {
    try {
      await audio.select(audio.source === 'test' ? 'silence' : 'test')
    } catch (error) {
      shared.notify(error instanceof Error ? error.message : 'Test indisponible')
    }
  })
  heading.append(icon(AudioLines, 21), el('h2', '', 'Labo audio'), test, close)

  const body = el('div', 'lab-body')
  const toolbar = el('div', 'lab-row lab-toolbar')
  const source = el('span', 'lab-source')
  const canvas = el('canvas', 'lab-chart')
  canvas.tabIndex = 0
  canvas.role = 'slider'
  canvas.setAttribute(
    'aria-label',
    'Mesures des six dernières secondes. Utilise les flèches pour examiner un instant.',
  )
  canvas.setAttribute('aria-valuemin', '-6000')
  canvas.setAttribute('aria-valuemax', '0')
  canvas.setAttribute('aria-valuenow', '0')
  const chart = createChart(canvas)
  const legend = el('div', 'lab-legend')
  legend.append(
    el('span', 'lab-bass', 'Graves'),
    el('span', 'lab-threshold', 'Seuil'),
    el('span', 'lab-hit', 'Impact'),
    el('span', 'lab-lock', 'Verrou'),
    el('span', 'lab-impulse', 'Impulsion'),
  )
  const comparison = el('div', 'lab-comparison')
  comparison.hidden = true
  const counts = el('strong')
  const changes = el('span')
  comparison.append(counts, changes)
  const readout = el('div', 'lab-readout')
  const decision = el('span')
  const stamp = el('span')
  const measure = el('span', 'lab-measure')
  readout.append(decision, stamp, measure)
  const reaction = el('div', 'lab-reaction')
  const scene = el('span')
  const parameter = el('strong')
  const value = el('strong', 'lab-value')
  const delay = el('span', 'lab-delay')
  reaction.append(scene, delay, parameter, value)
  const tempo = el('p', 'lab-guide')
  const guide = el(
    'p',
    'lab-guide',
    'Le motif de 8 s produit 9 impacts par défaut, dont un seul au début de la basse tenue. Après 5,1 s, fige en A/B puis réduis l’intervalle à 60 ms pour accepter le second coup du doublet.',
  )
  const controls = createSettings(shared)

  // A/B is deliberately a replay of a fixed window. The upper plots stay factual
  // even when moving a slider causes the live detector and B to change.
  let frozen: {
    history: readonly Sample[]
    replay: (settings: Settings) => readonly Sample[]
    source: Source
  } | null = null
  let ab: (Comparison & { reference: Settings }) | null = null
  let lastB = ''
  const freeze = button('', 'Figer le graphe en gardant la scène active', 'H', () => {
    if (frozen) {
      frozen = null
      ab = null
      updateToolbar()
    } else hold()
  })
  const compare = button(
    '',
    'Figer et comparer deux réglages sur les mêmes mesures',
    'C',
    () => {
      if (ab) ab = null
      else {
        if (!frozen) hold()
        if (!frozen) return
        const reference = { ...shared.getProfile().settings }
        const a = frozen.replay(reference)
        ab = { a, b: a, reference }
        lastB = ''
      }
      updateToolbar()
    },
    'A/B',
  )
  function hold() {
    const history = audio.history()
    if (!history.length) {
      shared.notify('Lance une source audio pour figer des mesures.')
      return
    }
    frozen = { history: history.slice(), replay: audio.replaySnapshot(), source: audio.source }
    updateToolbar()
  }
  function updateToolbar() {
    freeze.replaceChildren(icon(frozen ? Play : Pause, 13), frozen ? 'Direct' : 'Figer')
    freeze.setAttribute('aria-pressed', String(!!frozen))
    compare.setAttribute('aria-pressed', String(!!ab))
    comparison.hidden = !ab
    tip(freeze, frozen ? 'Reprendre le graphe en direct' : 'Figer le graphe en gardant la scène active')
    tip(compare, ab ? 'Fermer la comparaison' : 'Figer et comparer deux réglages sur les mêmes mesures')
  }
  updateToolbar()
  toolbar.append(source, compare, freeze)
  body.append(toolbar, legend, canvas, comparison, readout, reaction, tempo, guide, controls.panel)
  root.append(heading, body)
  document.body.append(root)

  let lastSource: Source | undefined
  function updateGraph() {
    if (lastSource !== audio.source) {
      lastSource = audio.source
      const testing = audio.source === 'test'
      test.replaceChildren(
        icon(testing ? Square : Activity, 14),
        testing ? 'Arrêter le test' : 'Test 120 BPM',
      )
      tip(
        test,
        testing ? 'Couper le test et revenir au silence' : 'Lancer le test silencieux à 120 BPM',
        testing ? 'S' : 'B',
      )
      test.setAttribute('aria-pressed', String(testing))
    }

    const history = frozen?.history ?? audio.history()
    const plotted = frozen?.source ?? audio.source
    const bpm = audio.current.sync?.bpm
    show(tempo, bpm ? 'Suivi actif · ' + bpm + ' BPM · Espace pour recaler · T pour libérer' : 'Espace × 4 · Tape en rythme pour guider la détection des graves.')
    guide.hidden = plotted !== 'test' || !!bpm
    show(source, sourceNames[plotted] + ' · ' + (frozen ? 'Figé' : '6 s'))
    if (ab && frozen) {
      const current = shared.getProfile().settings
      const key = JSON.stringify(current)
      if (key !== lastB) {
        lastB = key
        ab.b = frozen.replay(current)
        const hits = (data: readonly Sample[]) => data.filter((s) => s.impact).length
        show(counts, `Impacts simulés sur la sélection    A  ${hits(ab.a)}     B  ${hits(ab.b)}`)
        show(changes, differences(ab.reference, current))
      }
    }
    const selected = chart.draw(history, ab)
    if (selected) {
      const { sample: s, age, hovering } = selected
      show(decision, s.decision)
      const when = hovering ? '−' + decimal(age, 3) + ' s' : frozen ? 'Fin' : 'Direct'
      const phase = plotted === 'test' ? ' · Motif ' + decimal(s.time % 8, hovering ? 3 : 1) + ' s' : ''
      show(stamp, when + phase)
      show(
        measure,
        `Graves ${decimal(s.bass, 1)} · Seuil ${decimal(s.threshold, 1)} dBFS · Impulsion ${decimal(s.impulse)}`,
      )
    } else {
      show(decision, 'Aucune mesure')
      show(stamp, '')
      show(measure, 'Essaie la source de test, sans diffusion sonore.')
    }
    const r = shared.reaction()
    show(scene, r.scene + ' · en direct')
    show(delay, r.delay ? 'Délai ' + Math.round(r.delay) + ' ms' : 'Immédiat')
    show(parameter, r.parameter)
    show(value, decimal(r.value) + ' ' + r.unit)
  }

  function shortcuts(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing) return
    let action = controls.shortcut(event)
    if (
      !action &&
      !(event.target instanceof HTMLTextAreaElement) &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.metaKey &&
      !event.shiftKey
    ) {
      if (event.key.toLowerCase() === 'h') action = freeze
      if (event.key.toLowerCase() === 'c') action = compare
    }
    if (action) {
      event.preventDefault()
      event.stopImmediatePropagation()
      if (!event.repeat) action.click()
    }
  }

  let raf = 0
  let last = -Infinity
  function frame(now: number) {
    if (now - last >= 1000 / 30 - 1) {
      last = now
      controls.update()
      updateGraph()
    }
    raf = requestAnimationFrame(frame)
  }
  return {
    setOpen(open: boolean) {
      if (open === !root.hidden) return
      root.hidden = !open
      if (open) {
        last = -Infinity
        frame(performance.now())
        window.addEventListener('keydown', shortcuts, true)
      } else {
        cancelAnimationFrame(raf)
        window.removeEventListener('keydown', shortcuts, true)
      }
    },
  }
}
