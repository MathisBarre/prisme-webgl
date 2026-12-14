/** Keep the preference separate from the lock. The browser may revoke it at any time. */
export class WakeLock {
  enabled = false
  private playing = false
  private present = true
  private pending = false
  private failure = ''
  private lock?: WakeLockSentinel
  private changed: () => void

  constructor(changed: () => void, signal: AbortSignal) {
    this.changed = changed
    document.addEventListener('visibilitychange', () => this.sync(), { signal })
    window.addEventListener(
      'pagehide',
      () => {
        this.present = false
        this.sync()
      },
      { signal },
    )
    window.addEventListener(
      'pageshow',
      () => {
        this.present = true
        this.sync()
      },
      { signal },
    )
    signal.addEventListener(
      'abort',
      () => {
        this.present = false
        this.sync()
      },
      { once: true },
    )
  }

  get supported() {
    return Boolean(navigator.wakeLock?.request)
  }
  get active() {
    return Boolean(this.lock && !this.lock.released)
  }
  get requesting() {
    return this.pending && this.desired
  }
  private get desired() {
    return this.enabled && this.playing && this.present && document.visibilityState === 'visible'
  }

  get status(): string {
    if (!this.supported) return 'Indisponible sur ce navigateur ou hors HTTPS et localhost.'
    if (this.active) return 'Écran maintenu allumé pendant la lecture.'
    if (!this.enabled) return 'Mise en veille autorisée.'
    if (!this.desired) return 'En attente de la reprise au premier plan.'
    if (this.pending) return 'Autorisation en attente…'
    return this.failure || 'Verrou libéré par le système. Désactivez puis réactivez pour réessayer.'
  }

  set(enabled: boolean, playing: boolean) {
    if (enabled === this.enabled && playing === this.playing) return
    this.enabled = enabled
    this.playing = playing
    this.sync()
  }

  private async sync() {
    if (!this.supported) return
    if (!this.desired) {
      const current = this.lock
      this.lock = undefined
      if (current && !current.released) void current.release().catch(() => {})
      this.changed()
      return
    }
    if (this.pending || this.active) return
    this.pending = true
    this.failure = ''
    this.changed()
    try {
      const lock = await navigator.wakeLock.request('screen')
      if (!this.desired) {
        void lock.release().catch(() => {})
        return
      }
      this.lock = lock
      lock.addEventListener(
        'release',
        () => {
          if (this.lock !== lock) return
          this.lock = undefined
          this.changed()
        },
        { once: true },
      )
    } catch {
      this.failure = 'Maintien refusé. Vérifiez les autorisations ou le mode économie d’énergie.'
    } finally {
      this.pending = false
      this.changed()
    }
  }
}
