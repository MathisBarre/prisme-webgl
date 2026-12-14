import type { AudioEngine, Sample, Settings, Source } from '../contracts.ts'
import { Taps } from './tempo.ts'
import { History } from './history.ts'

interface Session {
  context: AudioContext
  stream?: MediaStream
  media?: HTMLAudioElement
  input?: AudioNode
  meter?: AudioWorkletNode
}

class SourceError extends Error {}

function explain(error: unknown, source: Source) {
  if (error instanceof SourceError) return error
  if (error instanceof DOMException) {
    if (error.name === 'NotAllowedError' || error.name === 'AbortError')
      return new Error('Autorisation refusée ou sélection annulée. Retour au silence.')
    if (error.name === 'NotFoundError' || error.name === 'NotReadableError')
      return new Error('Source audio absente ou déjà utilisée. Essayez un fichier local.')
  }
  if (source === 'file') return new Error('Lecture impossible. Essayez un fichier MP3 ou WAV.')
  return new Error('Analyse audio indisponible. Essayez un navigateur récent sur localhost ou HTTPS.')
}

async function prepareMeter(context: AudioContext, workletUrl: string) {
  if (!context.audioWorklet)
    throw new SourceError('AudioWorklet indisponible. Utilisez un navigateur récent sur localhost ou HTTPS.')
  // The standalone HTML embeds the bundled worklet as a base64 data URI.
  const embedded = workletUrl.startsWith('data:')
  const url = embedded
    ? URL.createObjectURL(
        new Blob(
          [Uint8Array.from(atob(workletUrl.slice(workletUrl.indexOf(',') + 1)), (c) => c.charCodeAt(0))],
          { type: 'text/javascript' },
        ),
      )
    : workletUrl
  try {
    await context.audioWorklet.addModule(url)
  } catch {
    throw new SourceError('Impossible de charger l’analyse audio. Essayez la version sur localhost ou HTTPS.')
  } finally {
    if (embedded) URL.revokeObjectURL(url)
  }
}

function stopTracks(stream?: MediaStream) {
  stream?.getTracks().forEach((track) => track.stop())
}

export function createEngine(
  initial: Settings,
  notify: (message: string) => void,
  workletUrl: string,
): AudioEngine {
  let settings = initial
  let active: Session | undefined
  let source: Source = 'silence'
  const taps = new Taps()
  let history = new History()
  const quiet: Sample = {
    time: 0,
    bass: -90,
    threshold: settings.floor,
    impact: false,
    locked: false,
    decision: 'Silence',
    impulse: 0,
    mid: 0,
    high: 0,
    age: 60,
  }
  let current = quiet
  let playing = ''

  function stop() {
    const session = active
    active = undefined
    source = 'silence'
    playing = ''
    taps.reset()
    history = new History()
    current = quiet
    if (!session) return
    const { media, stream, input, meter, context } = session
    stopTracks(stream)
    input?.disconnect()
    if (meter) {
      meter.port.onmessage = null
      meter.port.postMessage(null)
      meter.port.close()
      meter.disconnect()
    }
    if (media) {
      media.pause()
      URL.revokeObjectURL(media.src)
      media.removeAttribute('src')
      media.load()
    }
    void context.close().catch(() => {})
  }

  async function connect(session: Session, kind: Source, file?: File | readonly File[]) {
    function ended(message: string) {
      // A late event from the previous source must never stop the new one.
      if (active !== session) return
      stop()
      notify(message)
    }
    if (kind === 'file') {
      const files: readonly File[] = file instanceof File ? [file] : (file ?? [])
      if (!files.length) throw new SourceError('Sélectionnez un fichier audio local.')
      let index = 0
      const next = () => {
        const track = files[index]
        playing = (files.length > 1 ? index + 1 + ' / ' + files.length + ' · ' : '') + track.name
        return URL.createObjectURL(track)
      }
      const media = (session.media = new Audio(next()))
      // Reusing the element preserves the user's playback gesture, AudioContext
      // and worklet. Only the current file has a live blob URL.
      media.addEventListener('ended', () => {
        if (active !== session) return
        if (++index >= files.length) return ended('Fin de la lecture. Retour au silence.')
        URL.revokeObjectURL(media.src)
        taps.reset()
        history = new History()
        session.meter?.port.postMessage({ grid: null })
        media.src = next()
        void media.play().catch(() => ended('Lecture interrompue. Retour au silence.'))
      })
      media.addEventListener('error', () => ended('Fichier illisible. Essayez un MP3 ou un WAV.'))
      session.input = session.context.createMediaElementSource(media)
      // This is the only audible route. The analyser always outputs silence.
      session.input.connect(session.context.destination)
      await media.play()
    }
    if (kind !== 'display' && kind !== 'microphone') return
    const devices = navigator.mediaDevices
    if (kind === 'display' && !devices?.getDisplayMedia)
      throw new SourceError('Partage audio indisponible. Essayez le micro ou un fichier local.')
    if (kind === 'microphone' && !devices?.getUserMedia)
      throw new SourceError('Micro indisponible. Essayez un fichier local.')
    const options = { video: true, audio: true, systemAudio: 'include' } as const
    const stream =
      kind === 'display'
        ? await devices.getDisplayMedia(options)
        : await devices.getUserMedia({
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
          })
    if (active !== session) {
      stopTracks(stream)
      return
    }
    session.stream = stream
    if (!stream.getAudioTracks().some((track) => track.readyState === 'live'))
      throw new SourceError(
        'Aucune piste audio. Cochez « Partager l’audio » ou utilisez le micro ou un fichier.',
      )
    // Sharing requires video permission. Never process frames or display them.
    stream.getVideoTracks().forEach((track) => {
      track.enabled = false
    })
    stream
      .getTracks()
      .forEach((track) =>
        track.addEventListener('ended', () => ended('Source déconnectée. Retour au silence.'), {
          once: true,
        }),
      )
    session.input = session.context.createMediaStreamSource(stream)
  }

  async function select(kind: Source, file?: File | readonly File[]) {
    stop()
    if (kind === 'silence') return
    if (!window.isSecureContext || !window.AudioContext)
      throw new SourceError('L’audio nécessite un navigateur récent sur localhost ou HTTPS.')
    let context: AudioContext
    try {
      context = new AudioContext({ latencyHint: 'interactive' })
    } catch {
      throw new SourceError('Le navigateur ne peut pas ouvrir le moteur audio. Retour au silence.')
    }
    const session: Session = { context }
    active = session
    try {
      // Invoke privileged APIs synchronously in the user's gesture. Other
      // source choices can supersede an unresolved permission prompt.
      await Promise.all([connect(session, kind, file), context.resume(), prepareMeter(context, workletUrl)])
      if (active !== session) return
      const meter = (session.meter = new AudioWorkletNode(context, 'prisme', {
        numberOfInputs: kind === 'test' ? 0 : 1,
        numberOfOutputs: 1,
        outputChannelCount: [1],
        channelCount: 1,
        channelCountMode: 'explicit',
        processorOptions: { settings, test: kind === 'test' },
      }))
      meter.port.onmessage = ({ data }: MessageEvent<Sample>) => {
        if (active !== session) return
        current = data
        history.push(data)
      }
      meter.onprocessorerror = () => {
        if (active !== session) return
        stop()
        notify('Analyse interrompue. Retour au silence.')
      }
      session.input?.connect(meter)
      meter.connect(context.destination)
      source = kind
    } catch (error) {
      if (active !== session) return
      stop()
      throw explain(error, kind)
    }
  }

  return {
    get source() {
      return source
    },
    get playing() {
      return playing
    },
    get current() {
      return current
    },
    history: () => history.recent(),
    replay: (profile) => history.snapshot()(profile),
    replaySnapshot: () => history.snapshot(),
    tap(reset = false) {
      if (reset) {
        taps.reset()
        active?.meter?.port.postMessage({ grid: null })
        notify('Tempo libre · Détection automatique')
        return
      }
      if (!active?.meter || !current.time) {
        notify('Choisis une source avec I ou lance le test avec B, puis tape en rythme.')
        return
      }
      const result = taps.add(current.time, history.recent())
      if (result.grid) active.meter.port.postMessage({ grid: result.grid })
      notify(result.message)
    },
    configure(next) {
      settings = next
      quiet.threshold = next.floor
      active?.meter?.port.postMessage(next)
    },
    select,
    dispose: stop,
  }
}
