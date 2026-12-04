import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import {
  SCREEN_W, SCREEN_H, CARD_W, CARD_H,
  paintScreen, paintCreatedCard, paintRsvpCard, paintGlowTexture,
  type Assets,
} from './screens'

export interface FilmWorld {
  setSize(w: number, h: number): void
  setPointer(nx: number, ny: number): void
  /** p = scroll progress 0..1, t = elapsed seconds (ambient motion only). Story state is a pure function of p. */
  update(p: number, t: number): void
  render(): void
  dispose(): void
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const sm = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// Phone geometry (world units)
const W = 0.74, H = 1.56, R = 0.12, D = 0.075, BT = 0.014
const FRONT_Z = D / 2 + BT
const FLOOR_Y = -0.06

function roundedRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape()
  const x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
  return s
}

function shapePlane(w: number, h: number, r: number, uvW?: number, uvH?: number): THREE.ShapeGeometry {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 16)
  if (uvW && uvH) {
    const pos = g.attributes.position
    const uv = g.attributes.uv
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / uvW + 0.5, pos.getY(i) / uvH + 0.5)
    uv.needsUpdate = true
  }
  return g
}

// [p, camX,camY,camZ, lookX,lookY,lookZ, phoneX,phoneY,phoneZ, rotX,rotY,rotZ, scale]
// Stages (see screens.ts STAGES): desk, sign in .05, home .12, create .17, schedule .29,
// member's lock screen .40, WhatsApp .465, activity page .52, order .575, Razorpay .655,
// payment confirmed .725, joined .775, community .855, end .935.
// Through the member's flow the camera stays close and nearly square-on so the screens stay readable.
const KEYS: number[][] = [
  [0.00, 0.15, 0.42, 3.0, 0, -0.02, 0, 0, -0.008, 0, -1.5, 0, 0.62, 1],
  [0.045, -0.35, 0.5, 2.75, 0, 0, 0, 0, -0.008, 0, -1.5, 0, 0.5, 1],
  [0.12, 0.1, 0.4, 3.4, 0, 0.15, 0, 0, 0.18, 0, -0.5, 0.15, 0.1, 1],
  [0.19, 0.3, 0.15, 3.15, 0, 0.1, 0, 0, 0.12, 0, -0.08, -0.25, 0, 1],
  [0.29, 0, 0.05, 2.85, 0, 0.05, 0, 0, 0.05, 0, 0, -0.1, 0, 1],
  [0.35, -0.35, 0.1, 2.85, 0, 0.05, 0, 0, 0.05, 0, 0.03, 0.2, 0, 1],
  [0.42, 0.3, 0.12, 2.7, 0, 0.06, 0, 0, 0.06, 0, 0, -0.12, 0.02, 1],
  [0.49, -0.28, 0.08, 2.7, 0, 0.05, 0, 0, 0.06, 0, 0, 0.1, 0, 1],
  [0.56, 0.24, 0.06, 2.68, 0, 0.05, 0, 0, 0.06, 0, 0, -0.08, 0, 1],
  [0.63, -0.2, 0.05, 2.64, 0, 0.05, 0, 0, 0.06, 0, 0, 0.07, 0, 1],
  [0.70, 0.18, 0.05, 2.64, 0, 0.05, 0, 0, 0.06, 0, 0, -0.06, 0, 1],
  [0.76, 0, 0.06, 2.6, 0, 0.05, 0, 0, 0.07, 0, 0, 0, 0, 1],
  [0.81, -0.3, 0.1, 2.8, 0, 0.05, 0, 0, 0.08, 0, 0, 0.1, 0, 1],
  [0.88, -0.2, 0.05, 3.25, 0, 0.06, 0, 0, 0.1, 0, 0, 0, 0, 1],
  [1.0, 0, 0, 3.3, 0, 0.08, 0, 0, 0.1, 0, 0, 0, 0, 1.05],
]
const NK = KEYS[0].length - 1
/** Closest the camera gets to the phone on wide screens */
const MIN_DIST = 3.0
/** How far the phone slides sideways on wide screens, as a fraction of the viewport width */
const SHIFT_FRAC = 0.13

/** Catmull-Rom style cubic Hermite through the keys: smooth, and exactly reversible with scroll. */
function sampleKeys(p: number, out: number[]) {
  const n = KEYS.length
  let i = 0
  while (i < n - 2 && p >= KEYS[i + 1][0]) i++
  const a = KEYS[i], b = KEYS[i + 1]
  const prev = KEYS[Math.max(0, i - 1)], next = KEYS[Math.min(n - 1, i + 2)]
  const h = b[0] - a[0]
  const t = clamp((p - a[0]) / h)
  const t2 = t * t, t3 = t2 * t
  const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2
  for (let k = 1; k <= NK; k++) {
    const m0 = (b[k] - prev[k]) / (b[0] - prev[0])
    const m1 = (next[k] - a[k]) / (next[0] - a[0])
    out[k - 1] = h00 * a[k] + h10 * h * m0 + h01 * b[k] + h11 * h * m1
  }
}

function canvasTex(c: HTMLCanvasElement, aniso: number, srgb = true) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = aniso
  return t
}
