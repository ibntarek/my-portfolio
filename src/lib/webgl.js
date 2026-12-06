// Should we run the 3D scenes? Skip them on data-saver / very low-memory devices (they get the static fallback).
export function canUse3D() {
  try {
    const c = navigator.connection
    if (c?.saveData) return false
    if (navigator.deviceMemory && navigator.deviceMemory <= 2) return false
  } catch {}
  try { if (!document.createElement('canvas').getContext('2d')) return false } catch { return false }   // textures need a 2D canvas
  return true
}
