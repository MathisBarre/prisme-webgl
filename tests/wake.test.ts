import assert from 'node:assert/strict'
import test from 'node:test'
import { WakeLock } from '../src/ui/wake.ts'

test('wake lock releases on pause, hidden or closed and recovers when visible', async () => {
  const doc = Object.assign(new EventTarget(), { visibilityState: 'visible' })
  const win = new EventTarget()
  const events = new AbortController()
  let reject = false
  const locks: Array<{ released: boolean }> = []
  Object.assign(globalThis, { document: doc, window: win })
  Object.defineProperty(navigator, 'wakeLock', {
    configurable: true,
    value: {
      async request() {
        if (reject) throw new Error('denied')
        const sentinel = Object.assign(new EventTarget(), {
          released: false,
          async release() {
            this.released = true
          },
        })
        locks.push(sentinel)
        return sentinel
      },
    },
  })
  const wake = new WakeLock(() => {}, events.signal)
  wake.set(true, true)
  await Promise.resolve()
  assert.equal(wake.active, true)
  wake.set(true, false)
  assert.equal(locks[0].released, true)
  wake.set(true, true)
  doc.visibilityState = 'hidden'
  doc.dispatchEvent(new Event('visibilitychange'))
  await Promise.resolve()
  assert.equal(locks[1].released, true)
  doc.visibilityState = 'visible'
  doc.dispatchEvent(new Event('visibilitychange'))
  await Promise.resolve()
  assert.equal(wake.active, true)
  win.dispatchEvent(new Event('pagehide'))
  assert.equal(locks[2].released, true)
  reject = true
  win.dispatchEvent(new Event('pageshow'))
  await Promise.resolve()
  assert.equal(wake.active, false)
  assert.match(wake.status, /refusé/)
  events.abort()
})
