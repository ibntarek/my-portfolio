import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { shieldGeometry, keyholePlugGeometry } from './shield'
import logo from '../../assets/logo-3d.webp'
import { markReady } from '../../lib/intro'
import { canUse3D, quality, adaptive } from '../../lib/webgl'
import { HERO3D } from '../../lib/scenePalette'

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

// A glossy shield with a keyhole, an orbiting ring and a small satellite.
// Colours are read from the theme (--primary / --accent) and update when the theme changes.
export default function ShieldScene() {
  const box = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = box.current
    let renderer
    if (!canUse3D()) { setFailed(true); markReady('hero3d'); return }   // no WebGL / data-saver / almost no memory → static logo
    try {
      renderer = new THREE.WebGLRenderer({ antialias: quality().antialias, alpha: true, powerPreference: 'high-performance' })
    } catch { setFailed(true); markReady('hero3d'); return }

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    renderer.setPixelRatio(quality().dpr)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block'
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
    camera.position.set(0, 0, 9.5)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envMap
    scene.environmentIntensity = 0.9

    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 4, 6)
    const rim = new THREE.DirectionalLight(0xffffff, 3.2); rim.position.set(-5, 1.5, -3)
    scene.add(key, rim)

    const body = new THREE.MeshPhysicalMaterial({ metalness: 0.2, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 })
    const plate = new THREE.MeshPhysicalMaterial({ metalness: 0.25, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.12 })
    const plug = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0 })
    const ringMat = new THREE.MeshBasicMaterial()
    const orbMat = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1, emissiveIntensity: 0.7 })

    const geos = [
      shieldGeometry({ scale: 1, depth: 0.3, bevel: 0.1 }),
      shieldGeometry({ scale: 0.8, depth: 0.3, bevel: 0.07 }),
      keyholePlugGeometry(),
      new THREE.TorusGeometry(2.05, 0.022, 16, 200),
      new THREE.SphereGeometry(0.11, 24, 24),
    ]
    const [gBody, gPlate, gPlug, gRing, gOrb] = geos

    const pivot = new THREE.Group()
    pivot.scale.setScalar(1.12)
    scene.add(pivot)
    const shield = new THREE.Group()
    const bodyMesh = new THREE.Mesh(gBody, body)
    const plateMesh = new THREE.Mesh(gPlate, plate); plateMesh.position.z = 0.1
    const plugMesh = new THREE.Mesh(gPlug, plug); plugMesh.position.z = -0.06
    shield.add(bodyMesh, plateMesh, plugMesh)
    pivot.add(shield)

    const ring = new THREE.Group()
    ring.rotation.set(1.18, 0.12, 0.38)
    ring.add(new THREE.Mesh(gRing, ringMat))
    const orb = new THREE.Mesh(gOrb, orbMat)
    ring.add(orb)
    pivot.add(ring)

    const applyTheme = () => {
      const light = document.documentElement.dataset.theme === 'light'
      const primary = new THREE.Color(light ? HERO3D.light.body : css('--primary'))
      const accent = new THREE.Color(css('--accent'))
      body.color.copy(primary)
      plate.color.copy(light ? new THREE.Color(HERO3D.light.plate) : primary.clone().multiplyScalar(0.5))
      plug.color.set(light ? HERO3D.light.plug : HERO3D.dark.plug)
      ringMat.color.copy(accent)
      orbMat.color.copy(accent); orbMat.emissive.copy(accent)
      rim.color.copy(accent)
      key.intensity = light ? 1.2 : 1.6
    }
    applyTheme()

    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      if (reduce) draw()
    }
    const adapt = adaptive(renderer, resize)
    let first = true
    const draw = () => { renderer.render(scene, camera); if (first) { first = false; markReady('hero3d') } }

    const mouse = { x: 0, y: 0 }
    const onMove = (e) => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1 }
    let visible = true, raf = 0
    const t0 = performance.now(); let lastT = t0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible || document.hidden) { lastT = performance.now(); return }
      const now = performance.now(); adapt(Math.min((now - lastT) / 1000, 0.05)); lastT = now
      const t = (now - t0) / 1000
      pivot.position.y = Math.sin(t * 0.9) * 0.1
      pivot.rotation.y += (Math.sin(t * 0.5) * 0.45 + mouse.x * 0.35 - pivot.rotation.y) * 0.05
      pivot.rotation.x += (mouse.y * 0.18 - pivot.rotation.x) * 0.05
      const a = t * 0.9
      orb.position.set(Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0)
      ring.rotation.z = 0.38 + Math.sin(t * 0.3) * 0.05
      draw()
    }

    const ro = new ResizeObserver(resize); ro.observe(el)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
    const mo = new MutationObserver(() => { applyTheme(); if (reduce) draw() })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    resize()
    if (reduce) { pivot.rotation.y = -0.35; orb.position.set(1.4, 1.5, 0); draw() }
    else { addEventListener('pointermove', onMove); tick() }

    return () => {
      cancelAnimationFrame(raf); removeEventListener('pointermove', onMove)
      ro.disconnect(); io.disconnect(); mo.disconnect()
      geos.forEach((g) => g.dispose()); [body, plate, plug, ringMat, orbMat].forEach((m) => m.dispose())
      envMap.dispose(); pmrem.dispose(); renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  if (failed) return <img src={logo} alt="" className="mx-auto size-2/3 object-contain" />
  return <div ref={box} role="img" aria-label="3D shield with a keyhole" className="size-full" />
}
