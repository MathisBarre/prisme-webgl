import type { Sample } from '../contracts.ts'

const duration = 6
const aqua = '#78f3db'
const coral = '#ff947d'
const cream = '#fff2c2'
const faint = '#b2b6cb'
const stroke = 'rgba(230,235,255,.09)'
const left = 32
const right = 12

export interface Comparison {
  a: readonly Sample[]
  b: readonly Sample[]
}

export function decimal(value: number, precision = 2) {
  return value.toFixed(precision).replace('.', ',')
}

/** Each horizontal position represents the same instant across both plots and the A/B rows. */
export function createChart(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  let w = 0
  let scale = 0
  let comparing = false
  let cursor: number | null = null
  let keyboard = false
  let rows: readonly Sample[] = []
  let lastIndex = 0

  function resize(compare: boolean) {
    const width = canvas.clientWidth
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    if (w === width && ratio === scale && compare === comparing) return
    w = width
    scale = ratio
    comparing = compare
    const height = compare ? 208 : 162
    canvas.style.height = height + 'px'
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(height * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.font = '10px ui-monospace, Menlo, monospace'
  }

  function line(x1: number, y1: number, x2: number, y2: number, color: string) {
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.strokeStyle = color
    ctx.stroke()
  }

  function dot(x: number, y: number, color: string, radius: number) {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }

  function label(x: number, y: number, text: string, color = faint, align: CanvasTextAlign = 'right') {
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(text, x, y + 3)
  }

  function point(event: PointerEvent) {
    keyboard = false
    cursor = Math.min(
      1,
      Math.max(0, (event.clientX - canvas.getBoundingClientRect().left - left) / (w - left - right)),
    )
  }
  canvas.addEventListener('pointermove', point)
  canvas.addEventListener('pointerdown', point)
  canvas.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') cursor = null
  })
  canvas.addEventListener('blur', () => {
    cursor = null
  })
  canvas.addEventListener('keydown', (event) => {
    if (rows.length === 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    event.stopPropagation()
    keyboard = true
    let i = lastIndex + (event.key === 'ArrowLeft' ? -1 : 1)
    if (event.key === 'Home') i = 0
    if (event.key === 'End') i = rows.length - 1
    lastIndex = Math.min(rows.length - 1, Math.max(0, i))
    cursor = 1 + (rows[lastIndex].time - rows[rows.length - 1].time) / duration
  })

  function draw(history: readonly Sample[], ab: Comparison | null) {
    rows = history
    resize(!!ab)
    const end = history[history.length - 1]?.time ?? 0
    const start = end - duration
    const width = w - left - right
    const x = (s: Sample) => left + ((s.time - start) * width) / duration
    const db = (v: number) => 16 - Math.max(-90, Math.min(12, v)) * 0.8
    let maximum = 1
    for (const s of history) maximum = Math.max(maximum, Math.ceil(s.impulse))
    const yImpulse = (s: Sample) => 136 - (s.impulse / maximum) * 32

    ctx.clearRect(0, 0, w, canvas.height / scale)
    ctx.lineWidth = 1
    for (let i = 0; i <= duration; ++i) {
      const px = left + (width * i) / duration
      line(px, 6, px, 136, stroke)
      label(px, 151, i === duration ? '0 s' : '−' + (duration - i), faint, 'center')
    }
    for (const v of [0, -30, -60, -90]) {
      label(left - 6, db(v), String(v))
      line(left, db(v), w - right, db(v), stroke)
    }
    label(left - 6, 104, String(maximum), cream)
    label(left - 6, 136, '0', cream)
    line(left, 104, w - right, 104, stroke)
    line(left, 136, w - right, 136, stroke)

    // Merge consecutive locked samples into one rectangle, even at subpixel time resolution.
    ctx.fillStyle = 'rgba(255,148,125,.13)'
    for (let i = 0; i < history.length; ++i) {
      if (!history[i].locked) continue
      const first = x(history[i])
      while (i + 1 < history.length && history[i + 1].locked) ++i
      const last = x(history[i + 1] ?? history[i])
      ctx.fillRect(first, 6, Math.max(1, last - first), 82)
    }

    function trace(y: (s: Sample) => number, color: string, baseline?: number) {
      if (history.length === 0) return
      ctx.beginPath()
      for (const s of history) ctx.lineTo(x(s), y(s))
      ctx.strokeStyle = color
      ctx.lineWidth = 1.4
      ctx.stroke()
      if (baseline !== undefined) {
        ctx.lineTo(w - right, baseline)
        ctx.lineTo(x(history[0]), baseline)
        ctx.fillStyle = color + '21'
        ctx.fill()
      }
    }
    trace((s) => db(s.bass), aqua, 88)
    ctx.setLineDash([3, 2])
    trace((s) => db(s.threshold), coral)
    ctx.setLineDash([])
    trace(yImpulse, cream, 136)
    for (const s of history) {
      if (s.impact) {
        dot(x(s), db(s.bass), '#151626', 3.8)
        dot(x(s), db(s.bass), '#fff', 2.5)
      }
    }

    function replay(data: readonly Sample[], name: string, y: number, color: string) {
      label(left - 6, y, name, color)
      line(left, y, w - right, y, stroke)
      ctx.beginPath()
      for (const s of data) ctx.lineTo(x(s), y + 6 - (s.impulse / maximum) * 11)
      ctx.strokeStyle = color + '8a'
      ctx.stroke()
      for (const s of data) if (s.impact) dot(x(s), y + 6 - (s.impulse / maximum) * 11, color, 2.5)
    }
    if (ab) {
      for (const data of [ab.a, ab.b]) {
        for (const s of data) maximum = Math.max(maximum, Math.ceil(s.impulse))
      }
      replay(ab.a, 'A', 173, coral)
      replay(ab.b, 'B', 195, aqua)
    }
    if (!history.length) {
      label(left + width / 2, 45, 'En attente de signal', '#ddddec', 'center')
      return null
    }

    lastIndex = history.length - 1
    if (cursor !== null) {
      // Preserve direct keyboard access to each sample. Snap the pointer to narrow peaks.
      const target = left + cursor * width
      let min = Infinity
      for (let i = 0; i < history.length; ++i) {
        const s = history[i]
        const diff = Math.abs(x(s) - target) - (!keyboard && s.impact ? 2 : 0)
        if (diff < min) {
          lastIndex = i
          min = diff
        }
      }
      const s = history[lastIndex]
      const px = x(s)
      line(px, 6, px, ab ? 201 : 136, 'rgba(255,255,255,.55)')
      dot(px, db(s.bass), aqua, 2.6)
      dot(px, db(s.threshold), coral, 2.6)
      dot(px, yImpulse(s), cream, 2.6)
    }
    const s = history[lastIndex]
    const age = end - s.time
    if (document.activeElement === canvas) {
      canvas.setAttribute('aria-valuenow', String(Math.round(-age * 1000)))
      canvas.setAttribute(
        'aria-valuetext',
        `${s.decision}, graves ${decimal(s.bass, 1)} dBFS, seuil ${decimal(s.threshold, 1)} dBFS, impulsion ${decimal(s.impulse)}`,
      )
    }
    return { sample: s, age, hovering: cursor !== null }
  }
  return { draw }
}
