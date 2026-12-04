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
