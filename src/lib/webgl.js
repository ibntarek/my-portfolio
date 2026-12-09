// Should the 3D scenes run on this device, and how rich should they be?
// The scenes are skipped only when they truly cannot run (no WebGL, data saver on, almost no memory). Every other device gets them, in a quality
// that fits it: phones and tablets draw fewer pixels (and low-end ones skip anti-aliasing), and the scenes lower their own resolution further if
// they notice the screen cannot keep up (see adaptive()).
//   ?3d=off   force the static logo     ?3d=on   force the 3D scenes     ?3d=debug   show why / what was chosen (handy to test a tablet)
let info
const flag = () => { try { return new URLSearchParams(location.search).get('3d') } catch { return null } }

function probe() {
  if (info) return info
  const n = navigator
  const mem = n.deviceMemory, cores = n.hardwareConcurrency || 4, save = !!n.connection?.saveData
  const coarse = matchMedia('(pointer: coarse)').matches
  let gl = null, renderer = ''
  try {
    const c = document.createElement('canvas')
    gl = c.getContext('webgl2') || c.getContext('webgl')
    if (gl) { const x = gl.getExtension('WEBGL_debug_renderer_info'); renderer = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; gl.getExtension('WEBGL_lose_context')?.loseContext() }
  } catch {}
  let has2d = true
  try { has2d = !!document.createElement('canvas').getContext('2d') } catch { has2d = false }   // the scenes draw their textures on a 2D canvas
  const soft = /swiftshader|llvmpipe|software|basic render/i.test(renderer)
  const f = flag()
  let ok = true, reason = 'ok'
  if (f === 'off') { ok = false; reason = 'switched off with ?3d=off' }
  else if (!gl) { ok = false; reason = 'this browser/device has no WebGL' }
  else if (!has2d) { ok = false; reason = 'no 2D canvas' }
  else if (f !== 'on') {
    if (save) { ok = false; reason = 'the browser is in data-saver mode' }
    else if (mem && mem < 1) { ok = false; reason = 'less than 1 GB of memory' }
  }
  // Full quality (pixel ratio up to 2, anti-aliasing) for every normal phone, tablet and computer. Only clearly weak devices start lower:
  // 'mid' (≤ 4 cores) and 'low' (software rendering, ≤ 2 cores or ≤ 1 GB). Memory is no longer a reason to lower quality (the browser rounds it down, so a 3 GB tablet says 2). adaptive() lowers any scene that still struggles.
  const tier = soft || cores <= 2 || (mem && mem <= 1) ? 'low' : cores <= 4 ? 'mid' : 'high'
  info = { ok, reason, tier, maxDpr: { low: 1, mid: 1.5, high: 2 }[tier], antialias: tier !== 'low', memoryGB: mem ?? 'n/a', cores, dataSaver: save, touch: coarse, gpu: renderer || 'n/a' }
  window.__3d = info
  return info
}

export const canUse3D = () => probe().ok
export const quality = () => { const i = probe(); return { dpr: Math.max(0.75, Math.min(devicePixelRatio || 1, i.maxDpr)), antialias: i.antialias } }

// Call with every frame's duration. The first ~2.5 s are ignored (the scene is still compiling shaders and uploading textures), then if two
// windows in a row run below ~25 fps the scene lowers its resolution (up to three times), so a weak device stays smooth and a good one is never touched.
export function adaptive(renderer, resize) {
  let seen = 0, acc = 0, count = 0, slow = 0, steps = 0
  return (dt) => {
    if (++seen < 150) return
    acc += dt; count++
    if (count < 120) return
    const avg = acc / count; acc = 0; count = 0
    slow = avg > 0.04 ? slow + 1 : 0
    const cur = renderer.getPixelRatio()
    if (slow >= 2 && cur > 0.75 && steps < 3) { steps++; slow = 0; renderer.setPixelRatio(Math.max(0.75, cur - 0.5)); resize() }
  }
}

// ?3d=debug → a small badge with the decision (for testing on a tablet)
export function showDebug() {
  if (flag() !== 'debug') return
  const i = probe()
  const el = document.createElement('pre')
  el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483600;margin:0;padding:8px 10px;max-width:92vw;font:11px/1.45 monospace;color:#fff;background:rgba(0,0,0,.82);border:1px solid #FC734D;border-radius:8px;white-space:pre-wrap;pointer-events:none'
  const paint = () => { el.textContent = '3D: ' + (i.ok ? 'ON' : 'OFF') + ' — ' + i.reason + '\ntier ' + i.tier + ' · max pixel ratio ' + i.maxDpr + ' · antialias ' + i.antialias + '\nmemory ' + i.memoryGB + ' GB · cores ' + i.cores + ' · touch ' + i.touch + '\ndata saver ' + i.dataSaver + '\nGPU ' + i.gpu + '\ncanvases on page: ' + document.querySelectorAll('canvas').length }
  paint(); document.body.appendChild(el); setInterval(paint, 1500)
}
