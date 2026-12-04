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

export function createFilmWorld(
  canvas: HTMLCanvasElement,
  opts: {
    logoSrc: string
    lowPower: boolean
    /** Desktop only: where the phone sits sideways at scroll progress p, from -1 (left) to 1 (right), so it clears the story text */
    shift?: (p: number) => number
  }
): FilmWorld | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.lowPower, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const maxDpr = opts.lowPower ? 1.5 : 2
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x12110f, 0.05)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex
  scene.environmentIntensity = 0.55

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)

  const key = new THREE.DirectionalLight(0xffd9b0, 2.4)
  key.position.set(2, 3, 2.5)
  const rim = new THREE.DirectionalLight(0xf47721, 3.2)
  rim.position.set(-3, 1.2, -2.5)
  const fill = new THREE.HemisphereLight(0xb8aa98, 0x140a04, 0.35)
  scene.add(key, rim, fill)

  // ---- shared textures ----
  const glowC = document.createElement('canvas')
  glowC.width = glowC.height = 256
  paintGlowTexture(glowC.getContext('2d')!, 256)
  const glowTex = canvasTex(glowC, 1)
  const alphaC = document.createElement('canvas')
  alphaC.width = alphaC.height = 256
  const actx = alphaC.getContext('2d')!
  actx.fillStyle = '#000'
  actx.fillRect(0, 0, 256, 256)
  paintGlowTexture(actx, 256)
  const radialAlpha = canvasTex(alphaC, 1, false)

  // ---- floor + contact shadow ----
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1c1a17, roughness: 0.34, metalness: 0.55, transparent: true, alphaMap: radialAlpha })
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = FLOOR_Y
  scene.add(floor)
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: radialAlpha, transparent: true, opacity: 0.7, depthWrite: false })
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = FLOOR_Y + 0.002
  scene.add(shadow)

  // ---- phone ----
  const phone = new THREE.Group()
  scene.add(phone)
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W, H, R), {
    depth: D, bevelEnabled: true, bevelThickness: BT, bevelSize: BT, bevelSegments: 5, curveSegments: 20,
  })
  bodyGeo.center()
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xc49a6c, metalness: 1, roughness: 0.28, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 1.2 })
  phone.add(new THREE.Mesh(bodyGeo, metal))

  const glass = new THREE.Mesh(
    shapePlane(W - 0.03, H - 0.03, R - 0.014),
    new THREE.MeshPhysicalMaterial({ color: 0x050608, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 })
  )
  glass.position.z = FRONT_Z + 0.001
  phone.add(glass)

  const screenC = document.createElement('canvas')
  screenC.width = SCREEN_W
  screenC.height = SCREEN_H
  const sctx = screenC.getContext('2d')!
  const screenTex = canvasTex(screenC, aniso)
  const SW = 0.67, SH = (SW * SCREEN_H) / SCREEN_W
  const screen = new THREE.Mesh(
    shapePlane(SW, SH, 0.085, SW, SH),
    new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, fog: false })
  )
  screen.position.z = FRONT_Z + 0.002
  phone.add(screen)

  const island = new THREE.Mesh(shapePlane(0.19, 0.052, 0.026), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }))
  island.position.set(0, SH / 2 - 0.062, FRONT_Z + 0.003)
  phone.add(island)

  const btnR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.2, 0.032), metal)
  btnR.position.set(W / 2 + BT + 0.003, 0.25, 0)
  const btnL1 = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.12, 0.032), metal)
  btnL1.position.set(-W / 2 - BT - 0.003, 0.3, 0)
  const btnL2 = btnL1.clone()
  btnL2.position.y = 0.12
  phone.add(btnR, btnL1, btnL2)

  // ---- floating story cards ----
  const mkCard = (paint: (c: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas')
    c.width = CARD_W
    c.height = CARD_H
    paint(c.getContext('2d')!)
    const mat = new THREE.MeshBasicMaterial({ map: canvasTex(c, aniso), transparent: true, depthWrite: false, toneMapped: false, fog: false, opacity: 0 })
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, (1.05 * CARD_H) / CARD_W), mat)
    scene.add(m)
    return m
  }
  // window = [fade-in start, fully in, fade-out start, gone]; side is opposite the chapter's text card so they never collide
  // The member's flow (WhatsApp, payment) is shown on the phone itself, so only the organiser's steps get cards.
  const CARDS = [
    { mesh: mkCard(paintCreatedCard), win: [0.235, 0.255, 0.28, 0.295], side: -1, y: 0.12 },
    { mesh: mkCard(paintRsvpCard), win: [0.33, 0.35, 0.38, 0.395], side: 1, y: -0.28 },
  ]

  // ---- the flock: particles that murmurate around the phone ----
  const COUNT = opts.lowPower ? 220 : 480
  const seed = new Float32Array(COUNT * 5) // radius, angle, speed, yOff, tilt
  const colors = new Float32Array(COUNT * 3)
  let s = 7
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  const cO = new THREE.Color(0xff8000), cW = new THREE.Color(0xfff1e2), cA = new THREE.Color(0xffb366)
  for (let i = 0; i < COUNT; i++) {
    seed.set([0.9 + rnd() * 1.5, rnd() * Math.PI * 2, 0.25 + rnd() * 0.55, (rnd() - 0.5) * 1.6, (rnd() - 0.5) * 0.9], i * 5)
    const r = rnd()
    const col = r < 0.55 ? cO : r < 0.8 ? cA : cW
    colors.set([col.r, col.g, col.b], i * 3)
  }
  const pGeo = new THREE.BufferGeometry()
  const pPos = new Float32Array(COUNT * 3)
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const pMat = new THREE.PointsMaterial({ map: glowTex, size: 0.05, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, opacity: 0 })
  const points = new THREE.Points(pGeo, pMat)
  points.frustumCulled = false
  scene.add(points)

  // ---- logo asset for the final screen ----
  const assets: Assets = { logo: null }
  let lastKey = -1
  let disposed = false
  const img = new Image()
  img.onload = () => {
    if (disposed) return
    assets.logo = img
    lastKey = -1
  }
  img.src = opts.logoSrc
  // canvas text uses the site font: redraw the screen once it has loaded
  Promise.all([document.fonts?.load('500 14px "Inter Variable"'), document.fonts?.load('800 20px "Inter Variable"')])
    .then(() => {
      if (!disposed) lastKey = -1
    })
    .catch(() => {})

  // ---- state ----
  const S: number[] = new Array(NK).fill(0)
  let aspect = 1
  let vw = 1, vh = 1
  let lastShift = NaN
  let px = 0, py = 0 // pointer parallax target
  let cpx = 0, cpy = 0
  const look = new THREE.Vector3()

  function setSize(w: number, h: number) {
    if (w < 2 || h < 2) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
    renderer.setSize(w, h, false)
    aspect = w / h
    vw = w
    vh = h
    lastShift = NaN
    camera.aspect = aspect
    camera.fov = aspect < 0.9 ? 40 : 32
    camera.updateProjectionMatrix()
    lastKey = -1
  }

  function update(p: number, t: number) {
    p = clamp(p)
    sampleKeys(p, S)
    const narrow = aspect < 0.9
    // Pull the camera back on portrait screens so the phone always fits; on wide screens never closer than
    // MIN_DIST, so the whole phone (top included) stays in frame
    const dist = Math.max(0.01, S[2] - S[5])
    const k = narrow ? 1.5 : Math.max(1, MIN_DIST / dist)
    const dy = narrow ? -0.38 : 0
    cpx += (px - cpx) * 0.06
    cpy += (py - cpy) * 0.06
    look.set(S[3], S[4] + dy, S[5])
    camera.position.set(
      S[3] + (S[0] - S[3]) * k + cpx * 0.22,
      S[4] + (S[1] - S[4]) * k + dy + cpy * 0.14,
      S[5] + (S[2] - S[5]) * k
    )
    camera.lookAt(look)

    // Slide the rendered frame sideways (a screen-space offset, so the 3D pose is untouched)
    const shift = narrow || !opts.shift ? 0 : opts.shift(p) * SHIFT_FRAC
    if (shift !== lastShift) {
      lastShift = shift
      if (shift === 0) camera.clearViewOffset()
      else camera.setViewOffset(vw, vh, -shift * vw, 0, vw, vh)
    }

    phone.position.set(S[6], S[7] + Math.sin(t * 1.2) * 0.012 * sm(0.08, 0.2, p), S[8])
    phone.rotation.set(S[9], S[10], S[11])
    // On portrait screens the phone lies across the narrow width in the opening desk shot: shrink it so it never clips
    phone.scale.setScalar(S[12] * (narrow ? 1 - 0.24 * (1 - sm(0.05, 0.2, p)) : 1))

    // desk + contact shadow (the phone lifts off the desk and the shadow softens away)
    const floorOp = 1 - sm(0.06, 0.18, p)
    floor.visible = floorOp > 0.01
    floorMat.opacity = floorOp
    const lift = Math.max(0, S[7] + 0.008)
    shadow.visible = floorOp > 0.01
    shadow.position.set(S[6], FLOOR_Y + 0.002, S[8])
    const sc = 1.5 + lift * 2.2
    shadow.scale.set(sc, sc * 1.25, 1)
    shadowMat.opacity = 0.75 * floorOp * (1 - clamp(lift * 2.2))

    // screen texture (redraw only when needed)
    const key6 = Math.round(p * 1600)
    if (key6 !== lastKey) {
      lastKey = key6
      paintScreen(sctx, p, assets, t)
      screenTex.needsUpdate = true
    }

    // floating cards: each flies in beside the phone during its chapter, then drifts away
    const cs = narrow ? 0.7 : 0.85
    // When the frame slides sideways (wide screens), the phone moves towards the card's side:
    // tuck the card in closer and a little smaller so it stays on screen and clear of the chapter rail
    const tuck = narrow || !opts.shift ? 0 : Math.abs(opts.shift(p))
    CARDS.forEach(({ mesh, win, side, y }, i) => {
      const op = sm(win[0], win[1], p) * (1 - sm(win[2], win[3], p))
      const mat = mesh.material as THREE.MeshBasicMaterial
      mat.opacity = op
      mesh.visible = op > 0.01
      const settle = sm(win[0], win[1] + 0.04, p)
      mesh.position.set(
        side * ((narrow ? 0.36 : 0.74) - 0.56 * tuck) + side * (1 - settle) * 0.3,
        S[7] + y + Math.sin(t * 1.4 + i) * 0.015,
        0.45 + settle * 0.2
      )
      mesh.rotation.set(-0.05 * side, -side * (0.38 - 0.12 * sm(win[0], win[2], p)), 0.04 * side)
      mesh.scale.setScalar(cs * (1 - 0.22 * tuck))
    })

    // flock: drifts wide, then gathers tight around the phone as the story resolves
    const vis = 0.1 + 0.9 * sm(0.4, 0.5, p)
    pMat.opacity = vis * 0.9
    pMat.size = narrow ? 0.07 : 0.05
    const conv = sm(0.72, 0.97, p)
    const spread = 1 + (1 - conv) * 1.1
    for (let i = 0; i < COUNT; i++) {
      const o = i * 5
      const th = seed[o + 1] + t * seed[o + 2] * 0.45 + p * 3.2
      const rad = seed[o] * spread * (narrow ? 0.8 : 1) * (0.78 + 0.22 * Math.sin(t * 0.6 + i))
      const y0 = seed[o + 3] * (1 - conv * 0.72) + Math.sin(th * 2 + seed[o + 4] * 6) * 0.14
      const x = Math.cos(th) * rad
      const z = Math.sin(th) * rad
      const tl = seed[o + 4] * 0.8
      pPos[i * 3] = x * Math.cos(tl) - y0 * Math.sin(tl) + S[6]
      pPos[i * 3 + 1] = x * Math.sin(tl) + y0 * Math.cos(tl) + S[7]
      pPos[i * 3 + 2] = z
    }
    pGeo.attributes.position.needsUpdate = true
  }

  return {
    setSize,
    setPointer(nx, ny) { px = nx; py = ny },
    update,
    render() { renderer.render(scene, camera) },
    dispose() {
      disposed = true
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose?.()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        ;(Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
          ;(x as THREE.MeshBasicMaterial).map?.dispose()
          x.dispose()
        })
      })
      glowTex.dispose(); radialAlpha.dispose(); screenTex.dispose(); envTex.dispose(); pmrem.dispose()
      // NOTE: no forceContextLoss(): React StrictMode remounts reuse the same <canvas>, and a lost context can't be recreated.
      renderer.dispose()
    },
  }
}
