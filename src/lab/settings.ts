import { Check, ClipboardPaste, Copy, RotateCcw, X } from 'lucide'
import type { Settings, Shared } from '../contracts.ts'
import { defaults, limits, parseProfile } from '../profile.ts'
import { button, el, factor, icon } from '../ui/elements.ts'

const specs = {
  attack: [
    'Seuil d’attaque',
    'Multiplier la référence des graves. Plus le seuil est élevé, moins les attaques passent.',
    factor,
  ],
  floor: [
    'Niveau minimal',
    'Ignorer tout son plus faible que ce niveau, même si sa montée est rapide.',
    (v: number) => v + ' dBFS',
  ],
  interval: [
    'Intervalle',
    'Durée du verrouillage après chaque impact. Augmenter pour éviter les doubles frappes.',
    (v: number) => v + ' ms',
  ],
  decay: [
    'Décroissance',
    'Temps nécessaire pour que l’impulsion retombe à 37 % de sa force initiale.',
    (v: number) => v + ' ms',
  ],
  gain: ['Gain visuel', 'Amplifier l’impulsion envoyée à la scène sans changer la détection.', factor],
} satisfies Record<keyof Settings, [string, string, (v: number) => string]>

export function differences(a: Settings, b: Settings) {
  const changes = []
  for (const key of Object.keys(specs) as (keyof Settings)[]) {
    if (a[key] === b[key]) continue
    const [name, , format] = specs[key]
    changes.push(`${name}  ${format(a[key])} → ${format(b[key])}`)
  }
  return changes.join(' · ') || 'A garde tes réglages de départ. Ajuste B avec les curseurs.'
}

export function createSettings(shared: Shared) {
  const panel = el('div', 'lab-settings')
  const sliders = new Map<keyof Settings, (value: number) => void>()
  const reset = button(
    'lab-flat',
    'Rétablir les cinq réglages audio',
    'Maj + R',
    () => {
      shared.setProfile({ ...shared.getProfile(), settings: { ...defaults } })
      shared.notify('Réglages audio réinitialisés')
    },
    icon(RotateCcw, 13),
    'Réinitialiser',
  )

  function addSlider(key: keyof Settings) {
    const [name, hint, format] = specs[key]
    const [min, max, step] = limits[key]
    const input = el('input')
    input.type = 'range'
    input.min = String(min)
    input.max = String(max)
    input.step = String(step)
    input.setAttribute('aria-label', name)
    input.setAttribute('aria-description', hint)
    if (key === 'gain') input.setAttribute('aria-keyshortcuts', '+ -')
    const label = el('label', 'lab-slider')
    label.dataset.tip = hint
    if (key === 'gain') label.dataset.key = '+ / −'
    const output = el('span', 'lab-value')
    label.append(el('span', '', name), input, output)
    let previous: number | undefined
    function update(value: number) {
      if (value === previous) return
      previous = value
      input.value = String(value)
      input.style.setProperty('--level', ((value - min) / (max - min)) * 100 + '%')
      output.textContent = format(value)
      input.setAttribute('aria-valuetext', format(value))
    }
    input.oninput = () => {
      const current = shared.getProfile()
      shared.setProfile({ ...current, settings: { ...current.settings, [key]: input.valueAsNumber } })
      update(input.valueAsNumber)
    }
    sliders.set(key, update)
    panel.append(label)
  }

  const heading = el('div', 'lab-row')
  heading.append(el('h3', '', 'Détection'), reset)
  panel.append(heading)
  addSlider('attack')
  addSlider('floor')
  addSlider('interval')
  panel.append(el('h3', 'lab-effect', 'Réponse visuelle'))
  addSlider('decay')
  addSlider('gain')

  const profile = el('div', 'lab-row lab-profile')
  const speed = el('span', 'lab-speed')
  const editor = el('div', 'lab-editor')
  const area = el('textarea')
  const msg = el('span')
  msg.role = 'status'
  const editorActions = el('div', 'lab-row')
  editor.hidden = true
  area.rows = 7
  area.spellcheck = false
  area.autocomplete = 'off'
  area.setAttribute('aria-label', 'Profil Prisme en JSON')
  area.placeholder = 'Colle ici le profil JSON puis valide.'
  function showEditor(value = '') {
    editor.hidden = false
    area.value = value
    msg.textContent = value ? 'Copie manuelle avec ⌘C ou Ctrl+C.' : ''
    area.focus()
    area.select()
    editor.scrollIntoView({ block: 'nearest' })
  }
  function hideEditor() {
    editor.hidden = true
    area.value = ''
    paste.focus({ preventScroll: true })
  }
  function apply() {
    try {
      const parsed = parseProfile(area.value)
      shared.setGallery(false)
      shared.setProfile(parsed)
      hideEditor()
      shared.notify('Profil appliqué, vitesse incluse')
    } catch (error) {
      msg.textContent = error instanceof Error ? error.message : 'Profil non reconnu.'
      area.focus()
    }
  }
  const cancel = button('lab-flat', 'Fermer l’éditeur de profil', 'Échap', hideEditor, icon(X, 14), 'Fermer')
  const validate = button(
    'lab-accent',
    'Valider et appliquer le profil',
    '⌘ / Ctrl + Entrée',
    apply,
    icon(Check, 14),
    'Appliquer',
  )
  editorActions.append(msg, cancel, validate)
  editor.append(area, editorActions)
  const copy = button(
    '',
    'Copier le profil JSON avec la vitesse',
    'Maj + C',
    async () => {
      const json = JSON.stringify(shared.getProfile(), null, 2)
      try {
        await navigator.clipboard.writeText(json)
        shared.notify('Profil JSON copié')
      } catch {
        showEditor(json)
      }
    },
    icon(Copy, 14),
    'Copier',
  )
  const paste = button(
    '',
    'Coller un profil JSON dans l’éditeur',
    'Maj + V',
    () => showEditor(),
    icon(ClipboardPaste, 14),
    'Coller',
  )
  profile.append(speed, copy, paste)
  panel.append(profile, editor)

  return {
    panel,
    update() {
      const current = shared.getProfile()
      for (const [key, refresh] of sliders) refresh(current.settings[key])
      const text = 'Profil JSON · ' + factor(current.speed)
      if (speed.textContent !== text) speed.textContent = text
    },
    shortcut(e: KeyboardEvent) {
      if (!editor.hidden && e.key === 'Escape') return cancel
      if (e.target === area && (e.metaKey || e.ctrlKey) && e.key === 'Enter') return validate
      if (!e.shiftKey || e.target instanceof HTMLTextAreaElement || e.altKey || e.ctrlKey || e.metaKey) return
      switch (e.key.toLowerCase()) {
        case 'r':
          return reset
        case 'c':
          return copy
        case 'v':
          return paste
      }
    },
  }
}
