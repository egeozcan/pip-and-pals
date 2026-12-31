import { asset } from './assets'
import { isAudioMuted, note, playFanfare, playScale, recentSfx, setAudioMuted, sfx, unlockAudio } from './audio'
import type { Lang } from './i18n'

// Loading is delayed until there is a gesture. A blocked or unsupported
// audio device must never interrupt a game.
const clips = new Map<string, HTMLAudioElement>()
let narrator: HTMLAudioElement | undefined
const speakingListeners = new Set<(speaking: boolean) => void>()

function notifySpeaking(active: boolean) {
  for (const fn of speakingListeners) fn(active)
}

export function onSpeakingChange(fn: (speaking: boolean) => void) {
  speakingListeners.add(fn)
  return () => {
    speakingListeners.delete(fn)
  }
}

function start(clip: HTMLAudioElement) {
  clip.currentTime = 0
  void clip.play().catch(() => {})
}

export function play(name: 'tap' | 'win') {
  unlockAudio()
  if (isAudioMuted()) return
  if (name === 'win') stopHint()
  if (!clips.has(name)) clips.set(name, new Audio(asset(`sounds/${name}.mp3`)))
  const clip = clips.get(name)!
  clip.volume = name === 'win' ? 0.9 : 0.3
  start(clip)
}

export function stopHint() {
  if (narrator) {
    narrator.pause()
    narrator.onended = null
    narrator.onerror = null
  }
  notifySpeaking(false)
}

export function speak(id: string, lang: Lang = 'en') {
  unlockAudio()
  stopHint()
  if (isAudioMuted()) return
  narrator = new Audio(asset(lang === 'tr' ? `hints/tr/${id}.mp3` : `hints/${id}.mp3`))
  notifySpeaking(true)
  narrator.onended = () => notifySpeaking(false)
  narrator.onerror = () => notifySpeaking(false)
  start(narrator)
}

export function silence() {
  stopHint()
  for (const clip of clips.values()) clip.pause()
}

export { isAudioMuted, note, playFanfare, playScale, recentSfx, setAudioMuted, sfx, unlockAudio }
export type { SfxName, VoiceName } from './audio'
