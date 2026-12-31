import { asset } from './assets'
import type { Lang } from './i18n'
// Loading is delayed until there is a gesture. A blocked or unsupported
// audio device must never interrupt a game.
const clips = new Map<string, HTMLAudioElement>()
let narrator: HTMLAudioElement | undefined

function start(clip: HTMLAudioElement) {
  clip.currentTime = 0
  void clip.play().catch(() => {})
}

export function play(name: 'tap' | 'win') {
  if (name === 'win') stopHint()
  if (!clips.has(name)) clips.set(name, new Audio(asset(`sounds/${name}.mp3`)))
  const clip = clips.get(name)!
  clip.volume = name === 'win' ? 0.94 : 0.35
  start(clip)
}

export function stopHint() {
  narrator?.pause()
}

export function speak(id: string, lang: Lang = 'en') {
  stopHint()
  narrator = new Audio(asset(lang === 'tr' ? `hints/tr/${id}.mp3` : `hints/${id}.mp3`))
  start(narrator)
}

export function silence() {
  stopHint()
  for (const clip of clips.values()) clip.pause()
}
