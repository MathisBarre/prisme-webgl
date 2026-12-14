/** A single tooltip for the controls and the lab. Keep it outside clipped/scrollable panels. */
export function createTooltips(signal: AbortSignal) {
  const box = document.createElement('div')
  box.className = 'prisme-tip'
  box.setAttribute('aria-hidden', 'true') // controls already have accessible labels
  const label = document.createElement('span')
  const key = document.createElement('kbd')
  box.append(label, key)
  box.hidden = true
  document.body.append(box)
  let current: HTMLElement | null = null
  const observe = new MutationObserver(place)

  function hide() {
    current = null
    observe.disconnect()
    box.hidden = true
  }

  function place() {
    if (!current?.dataset.tip || !current.getClientRects().length) return hide()
    label.textContent = current.dataset.tip
    key.textContent = current.dataset.key ?? ''
    key.hidden = !key.textContent
    box.hidden = false
    const target = current.getBoundingClientRect()
    const { width, height } = box.getBoundingClientRect()
    const preferred = target.left + (target.width - width) / 2
    const x = Math.max(6, Math.min(innerWidth - width - 6, preferred))
    const y = target.top > height + 12 ? target.top - height - 8 : target.bottom + 8
    box.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
  }

  function show(event: Event) {
    const target = event.target instanceof Element && event.target.closest<HTMLElement>('[data-tip]')
    if (!target || target === current) return
    if (event.type === 'focusin' && !target.matches(':focus-visible')) return
    if (event instanceof PointerEvent && event.pointerType === 'touch') return
    current = target
    observe.disconnect()
    observe.observe(target, { attributeFilter: ['data-tip', 'data-key'] })
    place()
  }

  function leave(event: MouseEvent | FocusEvent) {
    if (current && !(event.relatedTarget instanceof Node && current.contains(event.relatedTarget))) hide()
  }

  document.addEventListener('pointerover', show, { signal })
  document.addEventListener('focusin', show, { signal })
  document.addEventListener('pointerout', leave, { signal })
  document.addEventListener('focusout', leave, { signal })
  document.addEventListener(
    'click',
    () => {
      if (!current?.matches(':hover,:focus-visible')) hide()
      else place()
    },
    { signal },
  )
  document.addEventListener('scroll', hide, { capture: true, signal })
  window.addEventListener('resize', hide, { signal })
  window.addEventListener('blur', hide, { signal })
  signal.addEventListener(
    'abort',
    () => {
      hide()
      box.remove()
    },
    { once: true },
  )
  return { hide }
}
