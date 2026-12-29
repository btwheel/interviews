export function voices() {
  return speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
}

const VOICE_KEY = 'english-voice'
export const savedVoice = () => localStorage.getItem(VOICE_KEY) ?? ''
export const saveVoice = (name: string) => localStorage.setItem(VOICE_KEY, name)

function pickVoice() {
  const all = voices()
  const saved = savedVoice()
  return (
    all.find((v) => v.name === saved) ??
    all.find((v) => v.lang === 'en-US' && /Samantha|Ava|Allison|Google US/.test(v.name)) ??
    all.find((v) => v.lang === 'en-US') ??
    all[0]
  )
}

export function speak(text: string, rate = 1, onEnd?: () => void) {
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const v = pickVoice()
  if (v) {
    u.voice = v
    u.lang = v.lang
  } else u.lang = 'en-US'
  u.rate = rate
  if (onEnd) u.onend = onEnd
  speechSynthesis.speak(u)
}

interface Recognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  start(): void
  stop(): void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error: string }) => void) | null
}

const Rec =
  (window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition })
    .SpeechRecognition ??
  (window as unknown as { webkitSpeechRecognition?: new () => Recognition }).webkitSpeechRecognition

export const canRecognize = !!Rec

export function listen(opts: {
  onText: (text: string, final: boolean) => void
  onEnd: () => void
  onError?: (e: string) => void
  continuous?: boolean
}) {
  if (!Rec) {
    opts.onError?.('Speech recognition is not available in this browser. Use Chrome or Safari, or type instead.')
    opts.onEnd()
    return () => {}
  }
  const r = new Rec()
  r.lang = 'en-US'
  r.interimResults = true
  r.continuous = opts.continuous ?? false
  r.onresult = (e) => {
    let text = ''
    let final = true
    for (let i = 0; i < e.results.length; i++) {
      text += e.results[i][0].transcript
      if (!e.results[i].isFinal) final = false
    }
    opts.onText(text.trim(), final)
  }
  r.onerror = (e) =>
    opts.onError?.(
      e.error === 'not-allowed' ? 'Microphone access was blocked. Allow it in the browser settings.' : e.error,
    )
  r.onend = opts.onEnd
  r.start()
  return () => r.stop()
}

export async function record() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const rec = new MediaRecorder(stream)
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => chunks.push(e.data)
  rec.start()
  return () =>
    new Promise<string>((ok) => {
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        ok(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })))
      }
      rec.stop()
    })
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)

// Word-level match of what was heard against the target, in order (longest common subsequence).
export function compare(target: string, heard: string) {
  const a = norm(target)
  const b = norm(heard)
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const hit = new Array<boolean>(a.length).fill(false)
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) {
      hit[i] = true
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++
    else j++
  }
  const words = target.split(/\s+/).filter(Boolean)
  return {
    score: a.length ? Math.round((dp[0][0] / a.length) * 100) : 0,
    words: words.map((w, i) => ({ w, ok: hit[i] ?? false })),
  }
}
