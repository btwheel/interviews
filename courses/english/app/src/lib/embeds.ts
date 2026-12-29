export interface YTPlayer {
  playVideo(): void
  pauseVideo(): void
  seekTo(s: number, allowSeekAhead: boolean): void
  getCurrentTime(): number
  getDuration(): number
  setPlaybackRate(r: number): void
  getPlayerState(): number
  loadVideoById(id: string): void
  destroy(): void
}

interface YTNamespace {
  Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer
}

let yt: Promise<YTNamespace> | null = null
export function loadYouTube() {
  yt ??= new Promise((ok) => {
    const w = window as unknown as { YT?: YTNamespace & { loaded?: number }; onYouTubeIframeAPIReady?: () => void }
    if (w.YT?.Player) return ok(w.YT)
    w.onYouTubeIframeAPIReady = () => ok(w.YT!)
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    document.head.append(s)
  })
  return yt
}

export interface YGWidget {
  fetch(q: string, lang: string, accent?: string): void
  next(): void
  previous(): void
  replay(): void
  pause(): void
  play(): void
  setSpeed(r: number): void
  close(): void
}

interface YGNamespace {
  Widget: new (el: string | HTMLElement, opts: Record<string, unknown>) => YGWidget
}

let yg: Promise<YGNamespace> | null = null
export function loadYouGlish() {
  yg ??= new Promise((ok) => {
    const w = window as unknown as { YG?: YGNamespace; onYouglishAPIReady?: () => void }
    if (w.YG?.Widget) return ok(w.YG)
    w.onYouglishAPIReady = () => ok(w.YG!)
    const s = document.createElement('script')
    s.src = 'https://youglish.com/public/emb/widget.js'
    document.head.append(s)
  })
  return yg
}

export function videoId(url: string) {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)
  return m ? m[1] : /^[\w-]{11}$/.test(url) ? url : null
}
