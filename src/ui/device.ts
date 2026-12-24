/** O que depende do aparelho: som, tela acesa, toque, compartilhar e a Ilha do iPhone. */

let audio: AudioContext | null = null

/** O iPhone só libera som depois de um toque na tela. */
export function wakeSound(): void {
  try {
    if (!audio) {
      const nav = navigator as Navigator & { audioSession?: { type: string } }
      if (nav.audioSession) nav.audioSession.type = 'ambient'
      audio = new AudioContext()
    }
    if (audio.state !== 'running') void audio.resume()
  } catch {
    audio = null
  }
}

export function ring(): void {
  if (!audio) return
  try {
    const start = audio.currentTime + 0.02
    for (const [offset, tone] of [
      [0, 659],
      [0.22, 784],
      [0.44, 988],
    ]) {
      const wave = audio.createOscillator()
      const gain = audio.createGain()
      wave.type = 'triangle'
      wave.frequency.value = tone
      gain.gain.setValueAtTime(0.0001, start + offset)
      gain.gain.exponentialRampToValueAtTime(0.5, start + offset + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.5)
      wave.connect(gain).connect(audio.destination)
      wave.start(start + offset)
      wave.stop(start + offset + 0.55)
    }
  } catch {
    /* sem som, sem drama */
  }
}

let switchLabel: HTMLLabelElement | null = null
/** Toque curto. No iPhone quem vibra é o interruptor nativo. */
export function tap(): void {
  try {
    if (navigator.vibrate) {
      navigator.vibrate(10)
      return
    }
    if (!switchLabel) {
      switchLabel = document.createElement('label')
      switchLabel.className = 'haptic'
      switchLabel.setAttribute('aria-hidden', 'true')
      switchLabel.innerHTML = '<input type="checkbox" switch tabindex="-1">'
      document.body.appendChild(switchLabel)
    }
    switchLabel.click()
    const input = switchLabel.firstElementChild
    if (input instanceof HTMLElement && document.activeElement === input) input.blur()
  } catch {
    /* aparelho sem vibração */
  }
}

type Lock = { release: () => Promise<void>; addEventListener: (type: 'release', fn: () => void) => void }
let lock: Lock | null = null
let asking = false
export async function keepAwake(on: boolean): Promise<void> {
  const nav = navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<Lock> } }
  try {
    if (on && !lock && !asking && nav.wakeLock && document.visibilityState === 'visible') {
      asking = true
      const next = await nav.wakeLock.request('screen')
      lock = next
      next.addEventListener('release', () => {
        if (lock === next) lock = null
      })
    } else if (!on && lock) {
      const old = lock
      lock = null
      await old.release()
    }
  } catch {
    lock = null
  } finally {
    asking = false
  }
}

/** Timer do iPhone, pelo mesmo atalho que o FOCO usa. É ele que aparece na Ilha Dinâmica. */
export function islandUrl(seconds: number, back: boolean): string {
  const run = `run-shortcut?name=FOCO%20Descanso&input=text&text=${Math.max(1, Math.round(seconds))}`
  if (!back) return `shortcuts://${run}`
  const home = encodeURIComponent(`webapp://${window.location.host}${window.location.pathname}`)
  return `shortcuts://x-callback-url/${run}&x-success=${home}`
}

/** Devolve o que aconteceu para a mensagem na tela. */
export async function shareText(text: string): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  try {
    if (navigator.share) {
      await navigator.share({ text })
      return 'shared'
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
  }
  return (await copyText(text)) ? 'copied' : 'failed'
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.cssText = 'position:fixed;opacity:0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      area.remove()
      return ok
    } catch {
      return false
    }
  }
}

/** Folha de compartilhar do iPhone; no computador, baixa o arquivo. */
export async function shareFile(name: string, text: string): Promise<'shared' | 'saved' | 'cancelled'> {
  const blob = new Blob([text], { type: 'application/json' })
  try {
    const file = new File([blob], name, { type: 'application/json' })
    const touch = window.matchMedia('(pointer: coarse)').matches
    if (touch && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: name })
      return 'shared'
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 4000)
  return 'saved'
}

export function isInstalled(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || Boolean(nav.standalone)
}

export function isIPhone(): boolean {
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1)
  )
}
