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
