import { createElement, type IconNode } from 'lucide'

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  content = '',
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (content) node.textContent = content
  return node
}

export function tip(node: HTMLElement, label: string, shortcut?: string) {
  if (node.dataset.tip !== label) {
    node.dataset.tip = label
    node.setAttribute('aria-label', label)
  }
  if (shortcut) node.dataset.key = shortcut
}

export function icon(shape: IconNode, size = 17) {
  const svg = createElement(shape)
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('stroke-width', '1.8')
  return svg
}

export function button(
  className: string,
  label: string,
  shortcut: string,
  onClick: () => void,
  ...children: (Node | string)[]
) {
  const node = el('button', className)
  node.type = 'button'
  tip(node, label, shortcut)
  node.addEventListener('click', onClick)
  node.append(...children)
  return node
}

export function option(shape: IconNode, title: string, shortcut: string, label: string, action: () => void) {
  return button(
    'pr-option',
    label,
    shortcut,
    action,
    icon(shape),
    el('span', '', title),
    el('kbd', '', shortcut),
  )
}

export const pad = (value: number) => String(value).padStart(2, '0')
export const timestamp = (time: number) => `${pad(Math.floor(time / 60))}:${pad(Math.floor(time % 60))}`
const format = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
export const factor = (value: number) => `${format.format(value)}×`
