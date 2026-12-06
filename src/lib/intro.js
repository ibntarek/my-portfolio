import { useSyncExternalStore } from 'react'

// Opening sequence state.
//  • introDone  — the intro screen has lifted (hero entrance + typing start now)
//  • readiness  — things the intro must wait for so the page appears fully loaded in ONE step
//                 (web fonts, the hero 3D scene). Nothing shows half-loaded behind the intro.
export const seen = (() => { try { return !!sessionStorage.getItem('pl') } catch { return false } })() // visited earlier this session → shorter intro

let done = false
let need = new Set()
const ready = new Set()
const subs = new Set()
const emit = () => subs.forEach((f) => f())
const sub = (f) => (subs.add(f), () => subs.delete(f))

export const introDone = () => done
export function finishIntro() {
  if (done) return
  done = true
  try { sessionStorage.setItem('pl', '1') } catch {}
  emit()
}
export const useIntroDone = () => useSyncExternalStore(sub, () => done, () => true)

// The name has been typed on the intro screen → only now do we start the heavy 3D hero (keeps the typing smooth).
let typed = false
export const markTyped = () => { if (typed) return; typed = true; emit() }
export const useTyped = () => useSyncExternalStore(sub, () => typed, () => true)

export const markReady = (name) => { ready.add(name); emit() }
export const waitFor = (names) => { need = new Set(names); emit() }
export const forceReady = () => { need = new Set(); emit() }
const allReady = () => [...need].every((n) => ready.has(n))
export const useAssetsReady = () => useSyncExternalStore(sub, allReady, () => true)

// Fonts: request the faces the first screen uses, wait (max 3.5s) until they are loaded.
if (typeof document !== 'undefined' && document.fonts?.load) {
  const faces = ['400 1em Anton', '700 1em "Space Grotesk"', '400 1em Inter', '500 1em "JetBrains Mono"', '900 1em Tajawal', '400 1em "IBM Plex Sans Arabic"']
  Promise.race([Promise.all(faces.map((f) => document.fonts.load(f).catch(() => null))), new Promise((r) => setTimeout(r, 3500))]).then(() => markReady('fonts'))
} else markReady('fonts')
