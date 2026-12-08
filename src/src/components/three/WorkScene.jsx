import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ICONS } from './icons'
import { WORK3D } from '../../lib/scenePalette'
import { canUse3D, quality, adaptive } from '../../lib/webgl'

const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim()
const TAU = Math.PI * 2

// Icon (white strokes on transparent) → texture, so each tile shows its category symbol.
function iconTexture(inner) {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  const img = new Image()
  img.onload = () => { c.getContext('2d')?.drawImage(img, 0, 0, 256, 256); tex.needsUpdate = true }
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`)
  return tex
}

// A 3D "cover-flow" ring: one glossy glass tile per Work category. Choosing a category (tile, arrow, tab)
// spins the ring so that tile faces you; the content itself is shown in the HTML panel below.
export default function WorkScene({ layers, active, onPick, onFail }) {
  const box = useRef(null)
  const st = useRef({ hover: null, active: 0, onPick, redraw: null })
  const [failed, setFailed] = useState(false)
  const N = layers.length
  const activeIdx = Math.max(0, layers.findIndex((l) => l.id === active))
  st.current.active = activeIdx
  st.current.onPick = onPick
  const sig = layers.map((l) => l.id).join('|')
  const fail = () => { setFailed(true); onFail?.() }

  useEffect(() => { st.current.redraw?.() }, [activeIdx])

  useEffect(() => {
    const el = box.current
    const state = st.current
    if (!canUse3D()) { fail(); return }
    let renderer
    try { renderer = new THREE.WebGLRenderer({ antialias: quality().antialias, alpha: true, powerPreference: 'high-performance' }) } catch { fail(); return }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    renderer.setPixelRatio(quality().dpr)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    const canvas = renderer.domElement
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab'
    el.prepend(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    scene.environmentIntensity = 0.85
    const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(3, 6, 8)
    const rim = new THREE.DirectionalLight(0xffffff, 2.2); rim.position.set(-6, 3, -4)
    scene.add(key, rim)
    const root = new THREE.Group(); scene.add(root)

    // ── tiles ──
    const tileGeo = new RoundedBoxGeometry(2, 2, 0.26, 5, 0.14)
    const planeGeo = new THREE.PlaneGeometry(1.05, 1.05)
    const haloGeo = new THREE.CircleGeometry(0.85, 48)
    const textures = layers.map((l) => iconTexture(ICONS[l.id] || ICONS.projects))
    const tiles = layers.map((l, i) => {
      const g = new THREE.Group()
      const bodyMat = new THREE.MeshPhysicalMaterial({ metalness: 0.25, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12 })
      const body = new THREE.Mesh(tileGeo, bodyMat)
      const hullMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, toneMapped: false })
      const hull = new THREE.Mesh(tileGeo, hullMat); hull.scale.set(1.035, 1.035, 1.5)
      const iconMat = new THREE.MeshBasicMaterial({ map: textures[i], transparent: true, toneMapped: false })
      const front = new THREE.Mesh(planeGeo, iconMat); front.position.z = 0.14
      const back = new THREE.Mesh(planeGeo, iconMat); back.position.z = -0.14; back.rotation.y = Math.PI
      const haloMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })
      const halo = new THREE.Mesh(haloGeo, haloMat); halo.position.z = 0.135
      g.add(body, hull, halo, front, back)
      root.add(g)
      return { g, body, bodyMat, hullMat, iconMat, haloMat, scale: 1, lift: 0, glow: 0 }
    })

    // ── stage: soft floor glow, ellipse track with a marker per tile, drifting dust ──
    const sc = document.createElement('canvas'); sc.width = sc.height = 256
    const sg = sc.getContext('2d'), grad = sg.createRadialGradient(128, 128, 4, 128, 128, 128)
    grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(1, 'rgba(255,255,255,0)'); sg.fillStyle = grad; sg.fillRect(0, 0, 256, 256)
    const stageTex = new THREE.CanvasTexture(sc)
    const stageMat = new THREE.MeshBasicMaterial({ map: stageTex, transparent: true, depthWrite: false, toneMapped: false })
    const stageGeo = new THREE.PlaneGeometry(1, 1)
    const stage = new THREE.Mesh(stageGeo, stageMat); stage.rotation.x = -Math.PI / 2; stage.position.y = -1.45
    const trackMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55, toneMapped: false })
    const track = new THREE.LineLoop(new THREE.BufferGeometry(), trackMat); track.position.y = -1.44
    const dotGeo = new THREE.SphereGeometry(0.07, 16, 16)
    const dots = layers.map(() => new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ toneMapped: false })))
    dots.forEach((d) => { d.position.y = -1.44; root.add(d) })
    root.add(stage, track)
    const DUST = 110, dustPos = new Float32Array(DUST * 3)
    for (let i = 0; i < DUST; i++) { dustPos[i * 3] = (Math.random() - 0.5) * 22; dustPos[i * 3 + 1] = -1.4 + Math.random() * 5; dustPos[i * 3 + 2] = (Math.random() - 0.5) * 9 }
    const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
    const dustMat = new THREE.PointsMaterial({ size: 0.05, transparent: true, depthWrite: false, toneMapped: false })
    const dust = new THREE.Points(dustGeo, dustMat); scene.add(dust)

    const fade = new THREE.Color(), tileCol = new THREE.Color(), tmp = new THREE.Color(), segs = layers.map(() => new THREE.Color())
    let theme = WORK3D.dark
    const applyTheme = () => {
      const light = document.documentElement.dataset.theme === 'light'
      theme = light ? WORK3D.light : WORK3D.dark
      tileCol.set(theme.tile); fade.set(theme.fade)
      const accent = new THREE.Color(css('--accent'))
      layers.forEach((_, i) => {
        segs[i].set(css(`--seg${(i % 4) + 1}`))
        tiles[i].hullMat.color.copy(segs[i]); tiles[i].iconMat.color.copy(segs[i]); tiles[i].haloMat.color.copy(segs[i])
        dots[i].material.color.copy(segs[i])
        if (light) { tiles[i].iconMat.color.set('#FFFFFF'); tiles[i].haloMat.color.set('#7FA4FF'); tiles[i].hullMat.color.copy(accent) }   // light mode: white symbol on deep-blue glass with an orange rim
      })
      stageMat.color.copy(accent); stageMat.opacity = theme.stage
      trackMat.color.copy(accent)
      dustMat.color.set(theme.particles); dustMat.opacity = theme.particleOpacity
      key.intensity = light ? 1.1 : 1.5
    }
    applyTheme()

    // ── geometry that depends on the container shape ──
    const dim = { Rx: 3, Rz: 1.5 }
    const size = { w: 1, h: 1 }
    const buildTrack = () => {
      const pts = []
      for (let k = 0; k < 96; k++) { const a = (k / 96) * TAU; pts.push(new THREE.Vector3(Math.sin(a) * dim.Rx, 0, Math.cos(a) * dim.Rz)) }
      track.geometry.setFromPoints(pts)
      stage.scale.set(dim.Rx * 2.6, dim.Rz * 3.6, 1)
    }
    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1
      size.w = w; size.h = h
      renderer.setSize(w, h, false)
      const aspect = w / h
      camera.aspect = aspect
      dim.Rx = Math.min(5.6, Math.max(2.5, 1.75 * aspect)); dim.Rz = 1.5
      camera.position.set(0, 1.5, aspect < 1.4 ? 13.2 : 11.6)
      camera.lookAt(0, 0.05, 0)
      camera.updateProjectionMatrix()
      buildTrack()
      if (reduce) frame(0, 0)
    }

    // ── interaction ──
    const mouse = { x: 0, y: 0 }
    const onMove = (e) => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1 }
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2()
    const pick = (e) => {
      const r = canvas.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(tiles.map((t) => t.body), false)[0]
      return hit ? tiles.findIndex((t) => t.body === hit.object) : null
    }
    const onHover = (e) => { const i = pick(e); st.current.hover = i; canvas.style.cursor = i == null ? 'grab' : 'pointer' }
    const onLeave = () => { st.current.hover = null }
    const onClick = (e) => { if (dragged) return; const i = pick(e); if (i != null) st.current.onPick(layers[i].id) }

    // Drag / swipe (finger or mouse): the ring follows the pointer; on release it settles on the nearest tile (a quick flick carries it further)
    // and that category opens. Vertical movement still scrolls the page (touch-action: pan-y). A tap on a tile still selects it.
    let drag = null, dragging = false, dragged = false
    const radPerPx = () => step / Math.max(120, size.w * 0.24)           // a swipe over about a quarter of the width = one tile
    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      drag = { id: e.pointerId, x: e.clientX, rot0: rot, lastX: e.clientX, lastT: performance.now(), v: 0, on: false }
    }
    const onDragMove = (e) => {
      if (drag && e.pointerId === drag.id) {
        const dx = e.clientX - drag.x
        if (!drag.on && Math.abs(dx) > 7) { drag.on = true; dragging = dragged = true; st.current.hover = null; try { canvas.setPointerCapture(e.pointerId) } catch {} canvas.style.cursor = 'grabbing' }
        if (drag.on) {
          rot = drag.rot0 + dx * radPerPx()
          const now = performance.now(), dt = Math.max(1, now - drag.lastT)
          drag.v = 0.75 * drag.v + 0.25 * ((e.clientX - drag.lastX) / dt)   // px per ms
          drag.lastX = e.clientX; drag.lastT = now
          if (reduce) frame(0, 0)
          return
        }
      }
      if (e.pointerType === 'mouse') onHover(e)
    }
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      const d = drag; drag = null
      if (!d.on) return
      dragging = false
      try { canvas.releasePointerCapture(e.pointerId) } catch {}
      canvas.style.cursor = 'grab'
      const carry = Math.max(-0.8 * step, Math.min(0.8 * step, d.v * 70 * radPerPx()))   // a flick carries the ring on a little, never more than one tile
      const idx = ((Math.round(-(rot + carry) / step) % N) + N) % N
      st.current.onPick(layers[idx].id)
      if (reduce) frame(0, 0)
      setTimeout(() => { dragged = false }, 60)                           // swallow the click that follows a drag
    }
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onDragMove); canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp); canvas.addEventListener('pointerleave', onLeave); canvas.addEventListener('click', onClick)

    // ── per-frame ──
    const step = TAU / N
    let rot = -st.current.active * step, ready = false
    function frame(t, dt) {
      const act = st.current.active
      const goal0 = -act * step
      const goal = goal0 + TAU * Math.round((rot - goal0) / TAU)           // shortest way round
      if (!dragging) rot = reduce ? goal : rot + (goal - rot) * Math.min(1, dt * 6 + 0.02)
      const hov = st.current.hover
      tiles.forEach((tl, i) => {
        const a = i * step + rot
        const f = (Math.cos(a) + 1) / 2                                   // 1 in front → 0 at the back
        const isAct = i === act, isHot = hov === i
        const sTarget = (0.72 + 0.36 * f) * (isAct ? 1.07 : 1) * (isHot ? 1.04 : 1)
        tl.scale += (sTarget - tl.scale) * 0.12
        tl.lift += (((isHot ? 0.16 : 0) + (isAct ? 0.06 : 0)) - tl.lift) * 0.12
        tl.glow += (((isAct ? 1 : 0) + (isHot ? 0.5 : 0)) - tl.glow) * 0.1
        const bob = reduce ? 0 : Math.sin(t * 0.9 + i * 1.7) * 0.05
        tl.g.position.set(Math.sin(a) * dim.Rx, tl.lift + bob, Math.cos(a) * dim.Rz)
        tl.g.rotation.y = Math.sin(a) * 0.9
        tl.g.scale.setScalar(tl.scale)
        const vis = 0.3 + 0.7 * f
        tmp.copy(fade).lerp(tileCol, vis); tl.bodyMat.color.copy(tmp)
        tl.bodyMat.emissive.copy(segs[i]); tl.bodyMat.emissiveIntensity = tl.glow * 0.12
        tl.hullMat.opacity = (0.28 + 0.72 * f) * (0.55 + 0.45 * Math.min(1, tl.glow))
        tl.iconMat.opacity = 0.35 + 0.65 * f
        tl.haloMat.opacity = Math.min(1, tl.glow) * 0.3 * f + 0.05
        const d = dots[i]; d.position.set(Math.sin(a) * dim.Rx, -1.44, Math.cos(a) * dim.Rz); d.scale.setScalar(isAct ? 1.9 + Math.sin(t * 4) * 0.2 : 1)
      })
      root.rotation.y = reduce ? 0 : mouse.x * 0.12
      root.rotation.x = reduce ? 0 : mouse.y * 0.04
      if (!reduce) { dust.rotation.y = t * 0.015; dust.position.y = Math.sin(t * 0.3) * 0.1 }
      if (!ready) { ready = true; el.dataset.ready = '1' }
      renderer.render(scene, camera)
    }
    state.redraw = () => { if (reduce) frame(0, 0) }

    let visible = true, raf = 0
    const t0 = performance.now(); let last = t0
    const adapt = adaptive(renderer, () => resize())
    const tick = () => { raf = requestAnimationFrame(tick); const now = performance.now(), dt = Math.min((now - last) / 1000, 0.05); last = now; if (visible && !document.hidden) { adapt(dt); frame((now - t0) / 1000, dt) } }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
    const ro = new ResizeObserver(resize); ro.observe(el)
    const mo = new MutationObserver(() => { applyTheme(); if (reduce) frame(0, 0) })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    resize()
    if (reduce) frame(0, 0)
    else { addEventListener('pointermove', onMove); tick() }

    return () => {
      state.redraw = null
      cancelAnimationFrame(raf); removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onDragMove); canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp); canvas.removeEventListener('pointerleave', onLeave); canvas.removeEventListener('click', onClick)
      io.disconnect(); ro.disconnect(); mo.disconnect()
      ;[tileGeo, planeGeo, haloGeo, stageGeo, dotGeo, dustGeo, track.geometry].forEach((g) => g.dispose())
      ;[stageMat, trackMat, dustMat, stageTex, ...textures].forEach((m) => m.dispose())
      tiles.forEach((t) => { [t.bodyMat, t.hullMat, t.iconMat, t.haloMat].forEach((m) => m.dispose()) })
      dots.forEach((d) => d.material.dispose())
      env.dispose(); pmrem.dispose(); renderer.dispose(); canvas.remove()
      delete el.dataset.ready
    }
  }, [sig]) // eslint-disable-line react-hooks/exhaustive-deps

  if (failed) return null
  const go = (d) => st.current.onPick(layers[(activeIdx + d + N) % N].id)
  return (
    <div ref={box} className="xscene3d absolute inset-0" aria-hidden="true">
      <button type="button" tabIndex={-1} className="xarrow left-1" onClick={() => go(-1)} aria-label="Previous"><ChevronLeft className="size-5" /></button>
      <button type="button" tabIndex={-1} className="xarrow right-1" onClick={() => go(1)} aria-label="Next"><ChevronRight className="size-5" /></button>
      <div className="xcap"><span key={activeIdx}>{layers[activeIdx].label}</span></div>
    </div>
  )
}
