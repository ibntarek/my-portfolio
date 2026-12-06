import * as THREE from 'three'

// Outline of the shield (unit coordinates, ~2.2 wide × 2.7 tall), optionally scaled.
export function shieldOutline(s = 1) {
  const p = new THREE.Shape()
  p.moveTo(0, 1.25 * s)
  p.bezierCurveTo(0.45 * s, 1.0 * s, 0.95 * s, 0.95 * s, 1.1 * s, 0.95 * s)
  p.lineTo(1.1 * s, 0.1 * s)
  p.bezierCurveTo(1.1 * s, -0.65 * s, 0.6 * s, -1.15 * s, 0, -1.45 * s)
  p.bezierCurveTo(-0.6 * s, -1.15 * s, -1.1 * s, -0.65 * s, -1.1 * s, 0.1 * s)
  p.lineTo(-1.1 * s, 0.95 * s)
  p.bezierCurveTo(-0.95 * s, 0.95 * s, -0.45 * s, 1.0 * s, 0, 1.25 * s)
  return p
}

// Keyhole: circle on top + tapered stem. Used both as a hole and as the dark plug behind it.
export function keyholePath(path = new THREE.Path()) {
  const cy = 0.28, r = 0.3, sx = 0.12
  const sy = cy - Math.sqrt(r * r - sx * sx)
  path.moveTo(sx, sy)
  path.lineTo(0.24, -0.62)
  path.lineTo(-0.24, -0.62)
  path.lineTo(-sx, sy)
  const a0 = Math.atan2(sy - cy, -sx)
  const a1 = Math.atan2(sy - cy, sx)
  path.absarc(0, cy, r, a0, a1, true)
  return path
}

export function shieldGeometry({ scale = 1, depth = 0.3, bevel = 0.1 } = {}) {
  const shape = shieldOutline(scale)
  shape.holes.push(keyholePath())
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 6, curveSegments: 40,
  })
  g.translate(0, 0, -depth / 2)
  return g
}

export function keyholePlugGeometry() {
  const shape = new THREE.Shape()
  keyholePath(shape)
  return new THREE.ShapeGeometry(shape, 32)
}
