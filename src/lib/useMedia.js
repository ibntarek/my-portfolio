import { useSyncExternalStore } from 'react'

// True while the media query matches (re-renders when it changes, e.g. rotating a tablet).
export function useMedia(query) {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
    () => matchMedia(query).matches,
    () => false,
  )
}
