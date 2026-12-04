/**
 * Canvas-drawn replicas of real FlocknGo app screens. Two people appear in the story:
 * Rohan, who organises (sign in, home, create community, schedule activity), and Asha, a member
 * (WhatsApp notification, invitation, activity page, order, Razorpay checkout, payment confirmation,
 * the joined activity). Wording and colours follow the live app (dev.flockngo.com).
 *
 * Every pixel is a pure function of scroll progress, so scrubbing backwards un-types, un-taps and
 * un-scrolls exactly. Layouts are authored in a 360 x 780 "unit" phone and scaled by K.
 * Sample data only: the names, places and amounts are made up for the story.
 */
export const SCREEN_W = 720
export const SCREEN_H = 1560
const K = 2
const UW = 360
const UH = 780

type Ctx = CanvasRenderingContext2D

export interface Assets {
  logo: HTMLImageElement | null
}

// ---------- palette (the app's theme tokens) ----------
const ORANGE = '#FF8000'
const ORANGE_DK = '#C85800' // --color-link
const ACTIVE = '#E67300' // --color-brand-strong
const PEACH = '#FFEBD9'
const BG = '#F7F6FC'
const INK = '#191714'
const MUTED = '#77716A'
const LINE = '#E0D9CE'
const FIELD = '#D9D2C7'
const SUCCESS = '#2F9E1F'
const FONT = '"Inter Variable","Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'

// ---------- sample story data ----------
const COMMUNITY = 'Weekend Trekkers'
/** Asha opens the app a minute after the 9:36 WhatsApp message */
const MEMBER_TIME = '9:37'
const ACTIVITY = 'Sunrise Trek'
const NAME_TYPED = COMMUNITY
const PHONE_TYPED = '9876543210'
const DATE_TYPED = '13-02-2027'
const PRICE = '₹1,200'
const WHEN = 'Sat, 13 Feb 2027, 5:30 AM'
const WHERE = 'Sinhagad base, Pune'
const UPI_ID = 'asha@okbank'

// ---------- tiny helpers ----------
const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const sm = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const typed = (s: string, a: number, b: number, st: number) => s.slice(0, Math.floor(clamp01((st - a) / (b - a)) * s.length + 0.0001))

function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`
}

const rr = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  r = Math.min(r, w / 2, h / 2)
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}
const txt = (c: Ctx, s: string, x: number, y: number, size: number, color = INK, weight = 500, align: CanvasTextAlign = 'left') => {
  c.font = `${weight} ${size}px ${FONT}`
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = 'alphabetic'
  c.fillText(s, x, y)
}
function wrap(c: Ctx, s: string, maxW: number, size: number, weight = 500): string[] {
  c.font = `${weight} ${size}px ${FONT}`
  const out: string[] = []
  s.split('\n').forEach((para) => {
    let line = ''
    para.split(' ').forEach((w) => {
      const t = line ? line + ' ' + w : w
      if (c.measureText(t).width > maxW && line) {
        out.push(line)
        line = w
      } else line = t
    })
    out.push(line)
  })
  return out
}
function para(c: Ctx, s: string, x: number, y: number, maxW: number, size: number, color = MUTED, weight = 500, lh = size * 1.45, align: CanvasTextAlign = 'left'): number {
  const lines = wrap(c, s, maxW, size, weight)
  lines.forEach((l, i) => txt(c, l, x, y + i * lh, size, color, weight, align))
  return y + lines.length * lh
}
const card = (c: Ctx, x: number, y: number, w: number, h: number, r = 18, fill = '#fff', stroke = LINE) => {
  c.save()
  c.shadowColor = 'rgba(25,23,20,0.06)'
  c.shadowBlur = 14
  c.shadowOffsetY = 4
  rr(c, x, y, w, h, r)
  c.fillStyle = fill
  c.fill()
  c.restore()
  rr(c, x, y, w, h, r)
  c.lineWidth = 1
  c.strokeStyle = stroke
  c.stroke()
}

/** A finger tap: a soft dot that lands, then a ring that spreads and fades. t = 0..1 */
function tap(c: Ctx, x: number, y: number, t: number) {
  if (t <= 0 || t >= 1) return
  c.save()
  const land = sm(0, 0.25, t) * (1 - sm(0.55, 0.85, t))
  c.beginPath()
  c.arc(x, y, 15, 0, Math.PI * 2)
  c.fillStyle = `rgba(25,23,20,${0.22 * land})`
  c.fill()
  const ring = sm(0.2, 1, t)
  c.beginPath()
  c.arc(x, y, 14 + ring * 22, 0, Math.PI * 2)
  c.lineWidth = 2.5
  c.strokeStyle = `rgba(25,23,20,${0.28 * (1 - ring)})`
  c.stroke()
  c.restore()
}

/** pill button with a press dip */
function button(c: Ctx, cx: number, cy: number, w: number, h: number, label: string, press: number, opts: { fill?: string; color?: string; r?: number; size?: number } = {}) {
  c.save()
  c.translate(cx, cy)
  const s = 1 - Math.sin(Math.PI * clamp01(press)) * 0.035
  c.scale(s, s)
  rr(c, -w / 2, -h / 2, w, h, opts.r ?? 14)
  c.fillStyle = mix(opts.fill ?? ORANGE, '#D96C00', Math.sin(Math.PI * clamp01(press)) * 0.8)
  c.fill()
  txt(c, label, 0, (opts.size ?? 14.5) * 0.36, opts.size ?? 14.5, opts.color ?? '#fff', 700, 'center')
  c.restore()
}

// ---------- icons (nominal 20-unit box centred on cx,cy) ----------
type IconKind = 'home' | 'people' | 'calendar' | 'bell' | 'person' | 'bars' | 'download' | 'plus' | 'minus' | 'chevR' | 'chevL' | 'chevD' | 'check' | 'pin' | 'link' | 'ext' | 'lock' | 'megaphone' | 'card' | 'bank'
function icon(c: Ctx, kind: IconKind, cx: number, cy: number, size: number, color: string, lw = 1.7) {
  const s = size / 20
  c.save()
  c.translate(cx, cy)
  c.scale(s, s)
  c.strokeStyle = color
  c.fillStyle = color
  c.lineWidth = lw / s
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.beginPath()
  switch (kind) {
    case 'home':
      c.moveTo(-9, 1); c.lineTo(0, -8); c.lineTo(9, 1)
      c.moveTo(-6.5, -1); c.lineTo(-6.5, 8.5); c.lineTo(6.5, 8.5); c.lineTo(6.5, -1)
      c.moveTo(-2.5, 8.5); c.lineTo(-2.5, 3); c.lineTo(2.5, 3); c.lineTo(2.5, 8.5)
      break
    case 'people':
      c.arc(-3, -3.5, 3.6, 0, Math.PI * 2)
      c.moveTo(-9.5, 8); c.arc(-3, 9, 6.5, Math.PI * 1.1, Math.PI * 1.9)
      c.moveTo(4.5, -6.5); c.arc(6, -4.5, 3, Math.PI * 1.2, Math.PI * 2.6)
      c.moveTo(9, 3); c.arc(7, 8, 4.5, Math.PI * 1.4, Math.PI * 1.9)
      break
    case 'calendar':
      c.moveTo(-6, -8); c.lineTo(-6, -5); c.moveTo(6, -8); c.lineTo(6, -5)
      c.moveTo(-9, -1.5); c.lineTo(9, -1.5)
      break
    case 'bell':
      c.arc(0, -2, 6.5, Math.PI, 0)
      c.lineTo(6.5, 3); c.lineTo(8.5, 6); c.lineTo(-8.5, 6); c.lineTo(-6.5, 3); c.closePath()
      c.moveTo(-2.4, 9); c.arc(0, 9, 2.4, Math.PI, 0, true)
      break
    case 'person':
      c.arc(0, -4, 4.6, 0, Math.PI * 2)
      c.moveTo(-8.5, 9.5); c.arc(0, 11, 9, Math.PI * 1.15, Math.PI * 1.85)
      break
    case 'bars':
      c.moveTo(-5, 7); c.lineTo(-5, -1); c.moveTo(0, 7); c.lineTo(0, -7); c.moveTo(5, 7); c.lineTo(5, 2)
      break
    case 'download':
      c.moveTo(0, -8); c.lineTo(0, 3); c.moveTo(-4.5, -1.5); c.lineTo(0, 3); c.lineTo(4.5, -1.5)
      c.moveTo(-7.5, 7.5); c.lineTo(7.5, 7.5)
      break
    case 'plus':
      c.moveTo(-6.5, 0); c.lineTo(6.5, 0); c.moveTo(0, -6.5); c.lineTo(0, 6.5)
      break
    case 'minus':
      c.moveTo(-6.5, 0); c.lineTo(6.5, 0)
      break
    case 'chevR': c.moveTo(-3, -6); c.lineTo(3.5, 0); c.lineTo(-3, 6); break
    case 'chevL': c.moveTo(3, -6); c.lineTo(-3.5, 0); c.lineTo(3, 6); break
    case 'chevD': c.moveTo(-5, -2.5); c.lineTo(0, 2.5); c.lineTo(5, -2.5); break
    case 'check': c.moveTo(-6, 0.5); c.lineTo(-1.8, 5); c.lineTo(6.5, -4.5); break
    case 'pin':
      c.arc(0, -2.5, 5.2, Math.PI * 0.85, Math.PI * 0.15)
      c.lineTo(0, 9); c.closePath()
      break
    case 'link':
      c.moveTo(-2, 2); c.lineTo(2, -2)
      c.moveTo(-1, -4.5); c.lineTo(2.5, -8); c.arc(5, -5.5, 3.5, Math.PI * 1.25, Math.PI * 0.25)
      c.moveTo(1, 4.5); c.lineTo(-2.5, 8); c.arc(-5, 5.5, 3.5, Math.PI * 0.25, Math.PI * 1.25)
      break
    case 'ext':
      c.moveTo(-3, -7); c.lineTo(-7, -7); c.lineTo(-7, 7); c.lineTo(7, 7); c.lineTo(7, 3)
      c.moveTo(-1, 1); c.lineTo(7, -7); c.moveTo(1, -7); c.lineTo(7, -7); c.lineTo(7, -1)
      break
    case 'lock':
      c.moveTo(-4.5, -1); c.lineTo(-4.5, -5); c.arc(0, -5, 4.5, Math.PI, 0); c.lineTo(4.5, -1)
      break
    case 'megaphone':
      c.moveTo(-8, -3); c.lineTo(-3, -3); c.lineTo(6, -8); c.lineTo(6, 6); c.lineTo(-3, 1); c.lineTo(-8, 1); c.closePath()
      c.moveTo(-5, 1); c.lineTo(-3.5, 7)
      break
    case 'card':
      c.moveTo(-9, -2.5); c.lineTo(9, -2.5); c.moveTo(-5, 3.5); c.lineTo(-1, 3.5)
      break
    case 'bank':
      c.moveTo(-9, -3); c.lineTo(0, -8.5); c.lineTo(9, -3); c.closePath()
      c.moveTo(-6, -1); c.lineTo(-6, 5); c.moveTo(-2, -1); c.lineTo(-2, 5); c.moveTo(2, -1); c.lineTo(2, 5); c.moveTo(6, -1); c.lineTo(6, 5)
      c.moveTo(-9, 7.5); c.lineTo(9, 7.5)
      break
  }
  c.stroke()
  if (kind === 'calendar') {
    rr(c, -9, -7, 18, 16, 3.5)
    c.stroke()
  }
  if (kind === 'lock') {
    rr(c, -7, -1, 14, 10, 2.5)
    c.fill()
  }
  if (kind === 'card') {
    rr(c, -9, -7, 18, 14, 2.5)
    c.stroke()
  }
  c.restore()
}

// ---------- shared chrome ----------
function statusBar(c: Ctx, dark = false, time = '9:41') {
  const col = dark ? '#fff' : '#111'
  txt(c, time, 34, 31, 15, col, 700)
  for (let i = 0; i < 4; i++) {
    rr(c, 252 + i * 5, 29 - (i * 2.6 + 3), 3, i * 2.6 + 3, 1)
    c.fillStyle = col
    c.fill()
  }
  c.strokeStyle = col
  c.lineWidth = 1.6
  c.lineCap = 'round'
  for (let r = 1; r <= 3; r++) {
    c.beginPath()
    c.arc(284, 30, r * 3.4, Math.PI * 1.25, Math.PI * 1.75)
    c.stroke()
  }
  rr(c, 302, 20, 24, 12, 3.5)
  c.strokeStyle = col
  c.globalAlpha = 0.5
  c.lineWidth = 1.2
  c.stroke()
  c.globalAlpha = 1
  rr(c, 304, 22, 17, 8, 2)
  c.fillStyle = col
  c.fill()
}

/**
 * The site's logo file is the light-on-dark variant. The real app (light UI) shows the dark variant,
 * so recolour the grey/white strokes to ink once and keep the orange "n".
 */
const darkCache = new WeakMap<HTMLImageElement, HTMLCanvasElement>()
function darkLogo(img: HTMLImageElement): HTMLCanvasElement {
  let cv = darkCache.get(img)
  if (!cv) {
    const w = 640
    const h = Math.round((w * img.naturalHeight) / img.naturalWidth)
    cv = document.createElement('canvas')
    cv.width = w
    cv.height = h
    const x = cv.getContext('2d')!
    x.drawImage(img, 0, 0, w, h)
    try {
      const d = x.getImageData(0, 0, w, h)
      const px = d.data
      for (let i = 0; i < px.length; i += 4) {
        const r = px[i], g = px[i + 1], b = px[i + 2]
        if (Math.abs(r - g) < 26 && Math.abs(g - b) < 26 && r > 80) {
          px[i] = 25
          px[i + 1] = 23
          px[i + 2] = 20
        }
      }
      x.putImageData(d, 0, 0)
    } catch {
      /* tainted canvas: keep the original colours */
    }
    darkCache.set(img, cv)
  }
  return cv
}

function logoAt(c: Ctx, a: Assets, x: number, y: number, h: number) {
  const L = a.logo
  if (L && L.naturalWidth) {
    const w = (L.naturalWidth / L.naturalHeight) * h
    c.drawImage(darkLogo(L), x, y, w, h)
    return w
  }
  txt(c, 'FlocknGo', x, y + h * 0.8, h * 0.8, INK, 800)
  return 80
}

function appHeader(c: Ctx, a: Assets, opts: { create?: boolean; time?: string } = {}) {
  c.fillStyle = 'rgba(247,246,252,0.98)'
  c.fillRect(0, 0, UW, 100)
  statusBar(c, false, opts.time)
  logoAt(c, a, 16, 52, 30)
  if (opts.create !== false) {
    rr(c, 208, 56, 92, 36, 18)
    c.fillStyle = ORANGE
    c.fill()
    icon(c, 'plus', 226, 74, 14, '#fff', 2)
    txt(c, 'Create', 238, 79, 14, '#fff', 700)
  }
  c.beginPath()
  c.arc(326, 74, 18, 0, Math.PI * 2)
  c.fillStyle = ORANGE
  c.fill()
  icon(c, 'download', 326, 74, 15, '#fff', 1.8)
}

type Tab = 'Home' | 'Communities' | 'Activities' | 'Notifications' | 'Profile'
function bottomNav(c: Ctx, active: Tab, badge = '99+') {
  c.fillStyle = '#fff'
  c.fillRect(0, 710, UW, UH - 710)
  c.fillStyle = LINE
  c.fillRect(0, 710, UW, 1)
  const tabs: Array<[Tab, IconKind]> = [['Home', 'home'], ['Communities', 'people'], ['Activities', 'calendar'], ['Notifications', 'bell'], ['Profile', 'person']]
  tabs.forEach(([name, ic], i) => {
    const cx = 36 + i * 72
    const col = name === active ? ACTIVE : '#55515E'
    icon(c, ic, cx, 733, 20, col, 1.7)
    txt(c, name, cx, 757, 10.5, col, name === active ? 700 : 500, 'center')
  })
  if (badge) {
    c.beginPath()
    c.arc(262, 722, 9, 0, Math.PI * 2)
    c.fillStyle = ORANGE
    c.fill()
    txt(c, badge, 262, 725, 8, '#fff', 800, 'center')
  }
  rr(c, 125, 770, 110, 4, 2)
  c.fillStyle = '#111'
  c.fill()
}

function toggle(c: Ctx, x: number, y: number, on: number) {
  rr(c, x, y, 46, 26, 13)
  c.fillStyle = mix('#DAD3C8', ORANGE, on)
  c.fill()
  c.beginPath()
  c.arc(x + 13 + 20 * on, y + 13, 10, 0, Math.PI * 2)
  c.fillStyle = '#fff'
  c.shadowColor = 'rgba(0,0,0,0.2)'
  c.shadowBlur = 3
  c.fill()
  c.shadowBlur = 0
}

function field(c: Ctx, x: number, y: number, w: number, h: number, label: string, value: string, placeholder: string, focus = 0, opts: { calendar?: boolean; select?: boolean } = {}) {
  rr(c, x, y, w, h, 13)
  c.fillStyle = '#fff'
  c.fill()
  c.lineWidth = focus > 0.5 ? 1.8 : 1
  c.strokeStyle = focus > 0.5 ? ORANGE : FIELD
  c.stroke()
  txt(c, label, x + 14, y + 17, 10.5, MUTED, 500)
  if (value) {
    txt(c, value, x + 14, y + h - 13, 14, INK, 500)
    if (focus > 0.5) {
      c.font = `500 14px ${FONT}`
      const tw = c.measureText(value).width
      c.fillStyle = ORANGE
      c.fillRect(x + 15 + tw, y + h - 27, 1.5, 17)
    }
  } else {
    txt(c, placeholder, x + 14, y + h - 13, 14, '#8D8998', 500)
  }
  if (opts.calendar) icon(c, 'calendar', x + w - 20, y + h - 21, 13, INK, 1.4)
  if (opts.select) icon(c, 'chevD', x + w - 20, y + h - 21, 11, INK, 1.8)
}

function dashedBox(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  rr(c, x, y, w, h, r)
  c.fillStyle = PEACH
  c.fill()
  c.setLineDash([6, 5])
  c.lineWidth = 1.6
  c.strokeStyle = ORANGE
  c.stroke()
  c.setLineDash([])
}

/** a ridge-line illustration (vector, not a photo) used for cover images */
function cover(c: Ctx, x: number, y: number, w: number, h: number, r = 14) {
  c.save()
  rr(c, x, y, w, h, r)
  c.clip()
  const g = c.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, '#F6A25A')
  g.addColorStop(0.55, '#FBD7B0')
  g.addColorStop(1, '#FDEBD8')
  c.fillStyle = g
  c.fillRect(x, y, w, h)
  c.beginPath()
  c.arc(x + w * 0.74, y + h * 0.3, h * 0.12, 0, Math.PI * 2)
  c.fillStyle = 'rgba(255,248,235,0.9)'
  c.fill()
  const ridge = (col: string, pts: number[][]) => {
    c.beginPath()
    c.moveTo(x, y + h)
    pts.forEach(([px, py]) => c.lineTo(x + px * w, y + py * h))
    c.lineTo(x + w, y + h)
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
  ridge('#7F9A66', [[0, 0.62], [0.2, 0.42], [0.36, 0.6], [0.55, 0.34], [0.78, 0.6], [1, 0.46]])
  ridge('#46633F', [[0, 0.8], [0.25, 0.6], [0.48, 0.78], [0.7, 0.58], [1, 0.8]])
  ridge('#2F4A2E', [[0, 0.95], [0.3, 0.82], [0.6, 0.94], [0.85, 0.84], [1, 0.92]])
  c.restore()
}

/** page viewport: clip to the scrollable area and translate by scroll */
function viewport(c: Ctx, top: number, bottom: number, scroll: number, draw: () => number): number {
  c.save()
  c.beginPath()
  c.rect(0, top, UW, bottom - top)
  c.clip()
  c.translate(0, -scroll)
  const end = draw()
  c.restore()
  return end
}

/** piecewise scroll curve: [[st, fraction], ...] */
function curve(st: number, pts: number[][]) {
  for (let i = 0; i < pts.length - 1; i++) {
    if (st <= pts[i + 1][0]) return lerp(pts[i][1], pts[i + 1][1], sm(pts[i][0], pts[i + 1][0], st))
  }
  return pts[pts.length - 1][1]
}

function backLink(c: Ctx, label: string, y: number) {
  icon(c, 'chevL', 26, y + 14, 12, MUTED, 1.8)
  txt(c, label, 38, y + 19, 13, MUTED, 700)
}

/** icon + text row used on activity pages */
function infoRow(c: Ctx, ic: IconKind, label: string, value: string, x: number, y: number) {
  c.beginPath()
  c.arc(x + 16, y + 16, 16, 0, Math.PI * 2)
  c.fillStyle = PEACH
  c.fill()
  icon(c, ic, x + 16, y + 16, 15, ORANGE_DK, 1.5)
  txt(c, label, x + 42, y + 11, 10.5, MUTED, 500)
  txt(c, value, x + 42, y + 28, 13.5, INK, 600)
}

function statusPill(c: Ctx, label: string, x: number, y: number, color: string, bg: string) {
  c.font = `600 11.5px ${FONT}`
  const w = c.measureText(label).width + 22
  rr(c, x, y, w, 24, 12)
  c.fillStyle = bg
  c.fill()
  c.lineWidth = 1
  c.strokeStyle = color
  c.globalAlpha = 0.35
  c.stroke()
  c.globalAlpha = 1
  txt(c, label, x + 11, y + 16, 11.5, color, 600)
  return w
}

const measured: Record<string, number> = {}

// =====================================================================================
// ORGANISER SCREENS
// =====================================================================================
function standby(c: Ctx) {
  c.fillStyle = '#0c0b0a'
  c.fillRect(0, 0, UW, UH)
}

function loginScreen(c: Ctx, a: Assets, st: number) {
  c.fillStyle = BG
  c.fillRect(0, 0, UW, UH)
  statusBar(c)
  logoAt(c, a, 22, 54, 34)
  txt(c, 'Experience together', 22, 124, 25, INK, 800)
  c.font = `800 25px ${FONT}`
  txt(c, '.', 22 + c.measureText('Experience together').width, 124, 25, ORANGE, 800)
  card(c, 20, 148, 320, 372, 26)
  txt(c, 'Get started', 40, 196, 27, INK, 800)
  para(c, 'Enter your phone number to sign in or create an account.', 40, 222, 280, 13, MUTED, 500, 19)
  rr(c, 40, 270, 84, 50, 14)
  c.fillStyle = '#fff'
  c.fill()
  c.lineWidth = 1
  c.strokeStyle = FIELD
  c.stroke()
  txt(c, 'IN', 54, 300, 10.5, MUTED, 600)
  txt(c, '+91', 70, 301, 14.5, INK, 600)
  icon(c, 'chevD', 110, 296, 9, INK, 1.6)
  const num = typed(PHONE_TYPED, 0.12, 0.7, st)
  const f = num.length > 0 && st < 0.8 ? 1 : 0
  rr(c, 124, 270, 176, 50, 14)
  c.fillStyle = '#fff'
  c.fill()
  c.lineWidth = f ? 1.8 : 1
  c.strokeStyle = f ? ORANGE : FIELD
  c.stroke()
  if (num) txt(c, num, 140, 301, 15, INK, 500)
  else txt(c, 'Phone number', 140, 301, 15, '#8D8998', 500)
  const ready = num.length === PHONE_TYPED.length
  const press = sm(0.8, 0.92, st)
  button(c, 180, 353, 280, 48, 'Send OTP', press, ready ? {} : { fill: '#F3E7DC', color: '#83776A' })
  tap(c, 196, 353, clamp01((st - 0.8) / 0.16))
  c.fillStyle = LINE
  c.fillRect(40, 400, 112, 1)
  c.fillRect(208, 400, 112, 1)
  txt(c, 'or', 180, 404, 12, MUTED, 500, 'center')
  rr(c, 40, 424, 280, 46, 14)
  c.fillStyle = '#fff'
  c.fill()
  c.lineWidth = 1
  c.strokeStyle = FIELD
  c.stroke()
  txt(c, 'G', 108, 453, 17, '#4285F4', 800, 'center')
  txt(c, 'Continue with Google', 190, 452, 14, INK, 600, 'center')
  para(c, 'By continuing, you agree to FlocknGo’s', 40, 488, 290, 11, MUTED, 500, 16)
  txt(c, 'Terms & conditions.', 40, 510, 11, ORANGE_DK, 700)
  txt(c, 'A little less organising. A lot more together.', 180, 738, 11, MUTED, 500, 'center')
}

function homeScreen(c: Ctx, a: Assets, st: number) {
  c.fillStyle = BG
  c.fillRect(0, 0, UW, UH)
  const maxScroll = Math.max(0, (measured.home || 760) - 612 + 10)
  const scroll = maxScroll * curve(st, [[0, 0], [0.3, 0], [0.6, 1], [1, 1]]) * 0.55
  const pressT = sm(0.72, 0.9, st)
  measured.home = viewport(c, 100, 712, scroll, () => {
    let y = 112
    txt(c, 'Home', 18, y + 44, 36, INK, 800)
    y = para(c, 'What needs you, what you run, and what is on now.', 18, y + 74, 300, 13.5, MUTED, 500, 20)
    txt(c, 'Start something', 18, y + 40, 21, INK, 800)
    y += 58
    const items: Array<[IconKind, string, string]> = [
      ['people', 'Create a community', 'A group of people who do things together'],
      ['calendar', 'Create an activity', 'Plan something for one of your communities'],
      ['bars', 'Create a poll', 'Ask one or more of your communities a question'],
    ]
    items.forEach(([ic, t, d], i) => {
      const hot = i === 0 ? pressT : 0
      card(c, 18, y, 324, 78, 16, mix('#FFFFFF', '#FFF4EA', hot), hot > 0.01 ? mix(LINE, ORANGE, hot) : LINE)
      c.beginPath()
      c.arc(46, y + 39, 18, 0, Math.PI * 2)
      c.fillStyle = PEACH
      c.fill()
      icon(c, ic, 46, y + 39, 17, ORANGE_DK, 1.6)
      txt(c, t, 78, y + 31, 14.5, INK, 700)
      para(c, d, 78, y + 50, 240, 12, MUTED, 500, 16)
      if (i === 0) tap(c, 200, y + 39, clamp01((st - 0.72) / 0.2))
      y += 90
    })
    y += 26
    txt(c, 'Needs your', 18, y + 6, 21, INK, 800)
    txt(c, 'attention', 18, y + 32, 21, INK, 800)
    txt(c, 'All', 342, y + 8, 12.5, ORANGE_DK, 700, 'right')
    txt(c, 'notifications', 342, y + 25, 12.5, ORANGE_DK, 700, 'right')
    y += 52
    card(c, 18, y, 324, 74, 16)
    txt(c, `A new poll on ${COMMUNITY}`, 34, y + 30, 13.5, INK, 700)
    txt(c, 'Where should we go next month?', 34, y + 50, 12, MUTED, 500)
    return y + 74 + 20
  })
  appHeader(c, a)
  bottomNav(c, 'Home')
}

function createScreen(c: Ctx, a: Assets, st: number) {
  c.fillStyle = BG
  c.fillRect(0, 0, UW, UH)
  const maxScroll = Math.max(0, (measured.create || 1230) - 636)
  const scroll = maxScroll * curve(st, [[0, 0], [0.2, 0], [0.34, 0.2], [0.47, 0.32], [0.6, 0.62], [0.8, 0.86], [0.9, 1], [1, 1]])
  const name = typed(NAME_TYPED, 0.07, 0.2, st)
  const loc = typed('Pune', 0.36, 0.44, st)
  const coverOn = sm(0.03, 0.06, st)
  const interests = sm(0.58, 0.62, st)
  const pub = sm(0.7, 0.75, st)
  const pay = sm(0.86, 0.9, st)
  measured.create = viewport(c, 100, 636, scroll, () => {
    let y = 112
    backLink(c, 'All communities', y)
    txt(c, 'Create community', 18, y + 72, 30, INK, 800)
    y = para(c, 'Add the details below to set up your community. You can add members right after.', 18, y + 100, 320, 13.5, MUTED, 500, 20)
    const c1 = y + 12
    card(c, 14, c1, 332, 446, 22)
    txt(c, 'Basic details', 34, c1 + 40, 20, INK, 800)
    if (coverOn > 0.5) cover(c, 34, c1 + 58, 292, 98)
    else {
      dashedBox(c, 34, c1 + 58, 292, 98, 14)
      icon(c, 'plus', 180, c1 + 88, 18, ORANGE_DK, 1.8)
      txt(c, 'Add a cover picture', 180, c1 + 120, 13, ORANGE_DK, 700, 'center')
      txt(c, 'A wide photo works best', 180, c1 + 138, 12, MUTED, 500, 'center')
    }
    field(c, 34, c1 + 176, 292, 50, 'Community name', name, '', name.length > 0 && name.length < NAME_TYPED.length ? 1 : 0)
    rr(c, 34, c1 + 238, 292, 94, 13)
    c.fillStyle = '#fff'
    c.fill()
    c.lineWidth = 1
    c.strokeStyle = FIELD
    c.stroke()
    txt(c, 'Community description (optional)', 48, c1 + 255, 10.5, MUTED, 500)
    txt(c, 'What is this community about?', 48, c1 + 278, 14, '#8D8998', 500)
    txt(c, '0/20000', 326, c1 + 350, 11, MUTED, 500, 'right')
    field(c, 34, c1 + 364, 292, 50, 'Location', loc, 'City or area', loc.length > 0 && loc.length < 4 ? 1 : 0)
    txt(c, 'Use my current location', 34, c1 + 436, 13, ORANGE_DK, 700)
    const c2 = c1 + 446 + 16
    card(c, 14, c2, 332, 338, 22)
    txt(c, 'Other details', 34, c2 + 40, 20, INK, 800)
    rr(c, 34, c2 + 58, 292, 56, 14)
    c.lineWidth = 1
    c.strokeStyle = interests > 0.5 ? ORANGE : FIELD
    c.stroke()
    txt(c, 'Add interests', 50, c2 + 82, 14, INK, 700)
    txt(c, interests > 0.5 ? 'Hiking, Trekking, Camping' : 'Pick at least 3', 50, c2 + 101, 12.5, MUTED, 500)
    icon(c, 'chevR', 308, c2 + 86, 13, INK, 1.7)
    txt(c, 'Public community', 34, c2 + 146, 14, INK, 700)
    para(c, 'Anyone can find this community and ask to join; an admin approves or declines. Turn it off to keep the community private.', 34, c2 + 166, 240, 12, MUTED, 500, 16.5)
    toggle(c, 282, c2 + 160, pub)
    txt(c, 'Social links', 34, c2 + 262, 14, INK, 700)
    field(c, 34, c2 + 274, 232, 50, 'Add a link', '', 'Paste a link to a social page')
    rr(c, 276, c2 + 274, 50, 50, 13)
    c.fillStyle = '#fff'
    c.fill()
    c.strokeStyle = FIELD
    c.stroke()
    icon(c, 'plus', 301, c2 + 299, 15, INK, 1.7)
    const c3 = c2 + 338 + 16
    card(c, 14, c3, 332, 150, 22)
    txt(c, 'Payment gateway', 34, c3 + 40, 20, INK, 800)
    txt(c, 'Collect online payments with', 34, c3 + 68, 14, INK, 700)
    txt(c, 'Razorpay', 34, c3 + 86, 14, INK, 700)
    toggle(c, 282, c3 + 64, pay)
    para(c, 'Needed to take paid entries for activities. You can also set it up later from Edit community.', 34, c3 + 108, 280, 12, MUTED, 500, 16.5)
    return c3 + 150 + 20
  })
  c.fillStyle = 'rgba(255,255,255,0.97)'
  c.fillRect(0, 636, UW, 74)
  c.fillStyle = LINE
  c.fillRect(0, 636, UW, 1)
  const need: string[] = []
  if (name.length < NAME_TYPED.length) need.push('community name')
  if (loc.length < 4) need.push('location')
  if (interests < 0.5) need.push('3 more interests')
  const bar = need.length ? `Still needed: ${need.join(', ')}.` : 'Everything is set. You can add members right after.'
  const lines = wrap(c, bar, 320, 12, 500)
  lines.slice(0, 2).forEach((l, i) => txt(c, l, 18, 653 + i * 15, 12, MUTED, 500))
  button(c, 180, 688, 324, 34, 'Create community', sm(0.93, 0.99, st), { r: 12, size: 14 })
  tap(c, 200, 688, clamp01((st - 0.92) / 0.08))
  appHeader(c, a)
  bottomNav(c, 'Communities')
}

function scheduleScreen(c: Ctx, a: Assets, st: number) {
  c.fillStyle = BG
  c.fillRect(0, 0, UW, UH)
  const maxScroll = Math.max(0, (measured.schedule || 780) - 612)
  const scroll = maxScroll * curve(st, [[0, 0], [0.6, 0], [0.85, 1], [1, 1]])
  const name = typed(ACTIVITY, 0.06, 0.2, st)
  const date = typed(DATE_TYPED, 0.24, 0.4, st)
  const repeat = sm(0.44, 0.5, st)
  const remind = sm(0.54, 0.6, st)
  const pic = sm(0.64, 0.68, st)
  const press = sm(0.88, 0.98, st)
  measured.schedule = viewport(c, 100, 712, scroll, () => {
    let y = 112
    backLink(c, COMMUNITY, y)
    txt(c, 'Schedule Activity', 18, y + 72, 30, INK, 800)
    const c1 = y + 94
    card(c, 14, c1, 332, 392, 22)
    txt(c, 'What are you planning?', 32, c1 + 38, 19, INK, 800)
    para(c, 'Members see it in the community’s calendar and can answer Yes or Maybe.', 32, c1 + 60, 296, 12.5, MUTED, 500, 17.5)
    field(c, 32, c1 + 100, 296, 50, 'Name*', name, '', name.length > 0 && name.length < ACTIVITY.length ? 1 : 0)
    field(c, 32, c1 + 160, 296, 50, 'Starts on*', date || 'dd-mm-yyyy', '', date.length > 0 && date.length < DATE_TYPED.length ? 1 : 0, { calendar: true })
    field(c, 32, c1 + 220, 296, 50, 'Ends on (if later)', 'dd-mm-yyyy', '', 0, { calendar: true })
    field(c, 32, c1 + 280, 296, 50, 'Repeats', repeat > 0.5 ? 'Every week' : 'Does not repeat', '', 0, { select: true })
    txt(c, 'Remind members', 32, c1 + 358, 14, INK, 700)
    txt(c, 'Send everyone a reminder before it starts.', 32, c1 + 376, 12, MUTED, 500)
    toggle(c, 282, c1 + 345, remind)
    txt(c, 'Picture', 32, c1 + 424, 14, INK, 700)
    if (pic > 0.5) cover(c, 32, c1 + 436, 136, 42)
    else {
      dashedBox(c, 32, c1 + 436, 136, 42, 21)
      icon(c, 'plus', 56, c1 + 457, 13, ORANGE_DK, 1.8)
      txt(c, 'Add a picture', 104, c1 + 462, 12.5, ORANGE_DK, 700, 'center')
    }
    const by = c1 + 512
    rr(c, 14, by, 92, 46, 14)
    c.fillStyle = '#fff'
    c.fill()
    c.strokeStyle = FIELD
    c.lineWidth = 1
    c.stroke()
    txt(c, 'Cancel', 60, by + 28, 12.5, INK, 700, 'center')
    rr(c, 116, by, 112, 46, 14)
    c.fillStyle = '#fff'
    c.fill()
    c.stroke()
    txt(c, 'Schedule', 172, by + 21, 12.5, INK, 700, 'center')
    txt(c, 'Activity', 172, by + 36, 12.5, INK, 700, 'center')
    button(c, 292, by + 23, 108, 46, 'Activate', press, { size: 13.5 })
    tap(c, 292, by + 23, clamp01((st - 0.88) / 0.12))
    return by + 46 + 20
  })
  appHeader(c, a)
  bottomNav(c, 'Communities')
}

// =====================================================================================
// MEMBER SCREENS (Asha's phone)
// =====================================================================================
const INVITE_TEXT = `Hello Asha,\nActivity “${ACTIVITY}” has been created for your flock ${COMMUNITY} by Rohan.\nYou may open the FlocknGo app to view the details and status.`

function waIcon(c: Ctx, x: number, y: number, s: number) {
  rr(c, x, y, s, s, s * 0.24)
  c.fillStyle = '#25D366'
  c.fill()
  // speech bubble with handset
  c.beginPath()
  c.arc(x + s / 2, y + s / 2, s * 0.3, 0, Math.PI * 2)
  c.lineWidth = s * 0.07
  c.strokeStyle = '#fff'
  c.stroke()
  c.beginPath()
  c.moveTo(x + s * 0.27, y + s * 0.76)
  c.lineTo(x + s * 0.31, y + s * 0.64)
  c.lineTo(x + s * 0.39, y + s * 0.72)
  c.closePath()
  c.fillStyle = '#fff'
  c.fill()
  for (let i = -1; i <= 1; i++) {
    c.beginPath()
    c.arc(x + s / 2 + i * s * 0.12, y + s / 2, s * 0.045, 0, Math.PI * 2)
    c.fill()
  }
}

/** Asha's lock screen: the FlocknGo message lands as a WhatsApp notification, and she taps it */
function lockScreen(c: Ctx, st: number) {
  const g = c.createLinearGradient(0, 0, 0, UH)
  g.addColorStop(0, '#3A2A1F')
  g.addColorStop(0.55, '#1C1612')
  g.addColorStop(1, '#0E0C0B')
  c.fillStyle = g
  c.fillRect(0, 0, UW, UH)
  statusBar(c, true, '')
  icon(c, 'lock', 180, 72, 14, '#fff', 1.8)
  txt(c, 'Saturday 6 February', 180, 118, 17, 'rgba(255,255,255,0.85)', 500, 'center')
  txt(c, '9:36', 180, 200, 82, '#fff', 600, 'center')

  const n = sm(0.06, 0.2, st)
  if (n > 0) {
    const press = Math.sin(Math.PI * sm(0.55, 0.75, st))
    const y = 268 + (1 - n) * 36
    c.save()
    c.globalAlpha = n
    c.translate(180, y + 56)
    c.scale(1 - press * 0.03, 1 - press * 0.03)
    c.translate(-180, -(y + 56))
    rr(c, 12, y, 336, 112, 22)
    c.fillStyle = mix('#ECE8E4', '#D8D3CE', press)
    c.fill()
    waIcon(c, 26, y + 16, 32)
    txt(c, 'FlocknGo', 70, y + 30, 14.5, INK, 700)
    txt(c, 'now', 334, y + 30, 12, '#6B655E', 500, 'right')
    const body = `Activity “${ACTIVITY}” has been created for your flock ${COMMUNITY} by Rohan.`
    wrap(c, body, 262, 13.5, 500).slice(0, 3).forEach((l, i) => txt(c, l, 70, y + 52 + i * 18.5, 13.5, '#2B2722', 500))
    c.restore()
    tap(c, 190, y + 64, clamp01((st - 0.52) / 0.26))
  }
  // lock-screen shortcuts
  ;[56, 304].forEach((cx) => {
    c.beginPath()
    c.arc(cx, 700, 22, 0, Math.PI * 2)
    c.fillStyle = 'rgba(255,255,255,0.14)'
    c.fill()
  })
  rr(c, 125, 770, 110, 4, 2)
  c.fillStyle = '#fff'
  c.fill()
}

interface WaMsg {
  lines: string
  time: string
  cta?: string
}
const WA_MSGS: WaMsg[] = [
  { lines: `Hi Asha, this is to confirm that you’ve been added to ${COMMUNITY} by Rohan.\nYou can view the details in your FlocknGo account.`, time: '9:30' },
  { lines: INVITE_TEXT, time: '9:36', cta: 'Join/View activity' },
]

/** WhatsApp chat with FlocknGo: the invitation, then a tap on "Join/View activity" */
function whatsappScreen(c: Ctx, st: number) {
  c.fillStyle = '#0B141A'
  c.fillRect(0, 0, UW, UH)
  const W = 270
  const heights = WA_MSGS.map((m) => wrap(c, m.lines, W - 22, 13).length * 17.5 + 34 + (m.cta ? 42 : 0))
  let y = 116
  rr(c, 156, y, 48, 22, 8)
  c.fillStyle = '#182229'
  c.fill()
  txt(c, 'Today', 180, y + 15, 11, '#8696A0', 500, 'center')
  y += 38
  const press = Math.sin(Math.PI * sm(0.5, 0.72, st))
  WA_MSGS.forEach((m, i) => {
    if (i === 1) {
      // unread divider, as WhatsApp shows when you open a chat from a notification
      rr(c, 0, y, UW, 24, 0)
      c.fillStyle = 'rgba(32,44,51,0.75)'
      c.fill()
      txt(c, '1 unread message', 180, y + 16, 11.5, '#8696A0', 600, 'center')
      y += 34
    }
    const h = heights[i]
    const fresh = i === 1 ? sm(0, 0.12, st) : 1
    c.save()
    c.globalAlpha = fresh
    rr(c, 12, y, W, h, 10)
    c.fillStyle = '#202C33'
    c.fill()
    const ls = wrap(c, m.lines, W - 22, 13)
    ls.forEach((l, k) => txt(c, l, 23, y + 21 + k * 17.5, 13, '#E9EDEF', 400))
    txt(c, m.time, 12 + W - 10, y + 21 + ls.length * 17.5 + 2, 10, '#8696A0', 400, 'right')
    if (m.cta) {
      const ry = y + h - 42
      if (press > 0) {
        c.save()
        rr(c, 12, ry, W, 42, 10)
        c.clip()
        c.fillStyle = `rgba(0,168,132,${0.18 * press})`
        c.fillRect(12, ry, W, 42)
        c.restore()
      }
      c.fillStyle = '#2A3942'
      c.fillRect(22, ry, W - 20, 1)
      icon(c, 'ext', 12 + W / 2 - 62, ry + 21, 13, '#00A884', 1.5)
      txt(c, m.cta, 12 + W / 2 - 46, ry + 26, 13.5, '#00A884', 600)
      tap(c, 12 + W / 2 + 10, ry + 21, clamp01((st - 0.46) / 0.3))
    }
    c.restore()
    y += h + 10
  })
  // input bar
  rr(c, 10, 712, 290, 44, 22)
  c.fillStyle = '#1F2C34'
  c.fill()
  txt(c, 'Message', 44, 739, 14, '#8696A0', 400)
  c.beginPath()
  c.arc(326, 734, 22, 0, Math.PI * 2)
  c.fillStyle = '#00A884'
  c.fill()
  // header
  c.fillStyle = '#1F2C34'
  c.fillRect(0, 0, UW, 100)
  statusBar(c, true, '9:36')
  icon(c, 'chevL', 22, 74, 14, '#E9EDEF', 2)
  c.beginPath()
  c.arc(58, 74, 18, 0, Math.PI * 2)
  c.fillStyle = ORANGE
  c.fill()
  txt(c, 'F', 58, 81, 19, '#fff', 800, 'center')
  txt(c, 'FlocknGo', 86, 72, 16.5, '#E9EDEF', 600)
  txt(c, 'Business account', 86, 89, 11.5, '#8696A0', 400)
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.arc(336, 66 + i * 8, 1.7, 0, Math.PI * 2)
    c.fillStyle = '#E9EDEF'
    c.fill()
  }
  rr(c, 125, 770, 110, 4, 2)
  c.fillStyle = '#E9EDEF'
  c.fill()
}

/** The activity page the WhatsApp link opens: details and "Join activity" */
function activityPage(c: Ctx, a: Assets, st: number) {
  c.fillStyle = BG
  c.fillRect(0, 0, UW, UH)
  viewport(c, 100, 636, 0, () => {
    let y = 112
    backLink(c, COMMUNITY, y)
    cover(c, 14, y + 34, 332, 140, 18)
    y += 206
    txt(c, ACTIVITY, 18, y + 8, 28, INK, 800)
    txt(c, COMMUNITY, 18, y + 30, 13, ORANGE_DK, 700)
    const cy = y + 48
    card(c, 14, cy, 332, 186, 20)
    infoRow(c, 'calendar', 'Starts', WHEN, 30, cy + 16)
    infoRow(c, 'pin', 'Meeting point', WHERE, 30, cy + 58)
    infoRow(c, 'people', '6 going', 'Max participants 20', 30, cy + 100)
    infoRow(c, 'person', 'Organiser', 'Rohan Mehta', 30, cy + 142)
    para(c, 'We walk up in the dark and reach the top for sunrise. Carry water, a torch and a warm layer.', 18, cy + 214, 320, 13, MUTED, 500, 19)
    return cy + 260
  })
  // sticky join bar
  c.fillStyle = 'rgba(255,255,255,0.97)'
  c.fillRect(0, 636, UW, 74)
  c.fillStyle = LINE
  c.fillRect(0, 636, UW, 1)
  txt(c, 'Entry', 20, 664, 11.5, MUTED, 500)
  txt(c, PRICE, 20, 688, 19, INK, 800)
  button(c, 262, 673, 172, 44, 'Join activity', sm(0.55, 0.75, st), { r: 13 })
  tap(c, 270, 673, clamp01((st - 0.52) / 0.28))
  appHeader(c, a, { time: MEMBER_TIME })
  bottomNav(c, 'Activities', '')
}

/** Order page: confirm the order, then the "Pay online" step */
function orderScreen(c: Ctx, a: Assets, st: number, opts: { noTaps?: boolean } = {}) {
  c.fillStyle = BG
  c.fillRect(0, 0, UW, UH)
  const placed = sm(0.46, 0.54, st)
  // ---- step 1: confirm your order ----
  if (placed < 1) {
    c.save()
    c.globalAlpha = 1 - placed
    viewport(c, 100, 636, 0, () => {
      let y = 112
      backLink(c, `Back to ${ACTIVITY}`, y)
      txt(c, 'Confirm your order', 18, y + 70, 28, INK, 800)
      y += 92
      card(c, 14, y, 332, 196, 22)
      txt(c, 'Your order', 32, y + 38, 19, INK, 800)
      txt(c, 'Entry', 32, y + 76, 14.5, INK, 700)
      txt(c, `${PRICE} each`, 32, y + 95, 12.5, MUTED, 500)
      // stepper
      rr(c, 222, y + 66, 106, 36, 18)
      c.lineWidth = 1
      c.strokeStyle = FIELD
      c.stroke()
      icon(c, 'minus', 244, y + 84, 12, '#B5ADA2', 1.8)
      txt(c, '1', 275, y + 89, 15, INK, 700, 'center')
      icon(c, 'plus', 306, y + 84, 12, INK, 1.8)
      txt(c, 'Anything the organiser should know? (optional)', 32, y + 132, 11.5, MUTED, 500)
      rr(c, 32, y + 142, 296, 40, 12)
      c.strokeStyle = FIELD
      c.stroke()
      y += 212
      card(c, 14, y, 332, 132, 22)
      txt(c, 'Order summary', 32, y + 36, 17, INK, 800)
      txt(c, 'Entry × 1', 32, y + 68, 13.5, INK, 500)
      txt(c, PRICE, 328, y + 68, 13.5, INK, 500, 'right')
      c.fillStyle = LINE
      c.fillRect(32, y + 84, 296, 1)
      txt(c, 'Total', 32, y + 112, 15, INK, 800)
      txt(c, PRICE, 328, y + 112, 15, INK, 800, 'right')
      return y + 150
    })
    c.fillStyle = 'rgba(255,255,255,0.97)'
    c.fillRect(0, 636, UW, 74)
    c.fillStyle = LINE
    c.fillRect(0, 636, UW, 1)
    button(c, 180, 673, 324, 46, 'Confirm order', opts.noTaps ? 0 : sm(0.26, 0.42, st), { r: 13 })
    if (!opts.noTaps) tap(c, 196, 673, clamp01((st - 0.24) / 0.22))
    c.restore()
  }
  // ---- step 2: pay online ----
  if (placed > 0) {
    c.save()
    c.globalAlpha = placed
    c.translate(0, (1 - placed) * 16)
    let y = 112
    backLink(c, `Back to ${ACTIVITY}`, y)
    y += 64
    rr(c, 154, y, 52, 52, 26)
    c.fillStyle = PEACH
    c.fill()
    icon(c, 'card', 180, y + 26, 22, ORANGE_DK, 1.8)
    txt(c, 'Pay online', 180, y + 92, 26, INK, 800, 'center')
    const after = para(c, `Your payment of ${PRICE} is pending. Complete the payment securely with UPI, card or net banking to confirm your order.`, 180, y + 122, 296, 13.5, MUTED, 500, 20, 'center')
    button(c, 180, after + 34, 296, 48, `Pay ${PRICE}`, opts.noTaps ? 0 : sm(0.8, 0.95, st), { r: 14, size: 15 })
    if (!opts.noTaps) tap(c, 196, after + 34, clamp01((st - 0.78) / 0.2))
    txt(c, 'View order', 180, after + 92, 13, ORANGE_DK, 700, 'center')
    c.restore()
  }
  appHeader(c, a, { time: MEMBER_TIME })
  bottomNav(c, 'Activities', '')
}

/** Razorpay checkout over the order page: UPI, then processing */
function razorpayScreen(c: Ctx, a: Assets, st: number) {
  orderScreen(c, a, 1, { noTaps: true })
  const open = sm(0, 0.12, st)
  c.fillStyle = `rgba(0,0,0,${0.55 * open})`
  c.fillRect(0, 0, UW, UH)
  const top = lerp(UH, 236, open)
  c.save()
  rr(c, 0, top, UW, UH - top + 30, 20)
  c.fillStyle = '#fff'
  c.fill()
  c.clip()
  // header band in the merchant's theme colour (the app opens checkout with #FF8000)
  c.fillStyle = ORANGE
  c.fillRect(0, top, UW, 92)
  rr(c, 18, top + 22, 46, 46, 12)
  c.fillStyle = '#fff'
  c.fill()
  txt(c, 'WT', 41, top + 51, 15, ORANGE_DK, 800, 'center')
  txt(c, COMMUNITY, 76, top + 42, 15, '#fff', 700)
  txt(c, ACTIVITY, 76, top + 61, 12, 'rgba(255,255,255,0.85)', 500)
  txt(c, PRICE, 342, top + 52, 20, '#fff', 800, 'right')

  const processing = sm(0.66, 0.72, st)
  // payment options
  let y = top + 122
  txt(c, 'Pay with', 20, y, 13, MUTED, 600)
  y += 14
  const pick = sm(0.24, 0.3, st)
  const rows: Array<[IconKind, string, string]> = [
    ['download', 'UPI', 'Pay with any UPI app'],
    ['card', 'Card', 'Credit and debit cards'],
    ['bank', 'Netbanking', 'All major banks'],
  ]
  rows.forEach(([ic, t, d], i) => {
    const ry = y + i * 58
    const on = i === 0 ? pick : 0
    rr(c, 14, ry, 332, 50, 12)
    c.fillStyle = mix('#FFFFFF', '#FFF4EA', on)
    c.fill()
    c.lineWidth = on > 0.5 ? 1.6 : 1
    c.strokeStyle = on > 0.5 ? ORANGE : LINE
    c.stroke()
    if (ic === 'download') {
      txt(c, 'UPI', 40, ry + 30, 11, ORANGE_DK, 800, 'center')
    } else icon(c, ic, 40, ry + 25, 17, INK, 1.5)
    txt(c, t, 66, ry + 22, 14, INK, 700)
    txt(c, d, 66, ry + 39, 11.5, MUTED, 500)
    c.beginPath()
    c.arc(322, ry + 25, 8, 0, Math.PI * 2)
    c.lineWidth = 1.5
    c.strokeStyle = on > 0.5 ? ORANGE : FIELD
    c.stroke()
    if (on > 0.5) {
      c.beginPath()
      c.arc(322, ry + 25, 4.5, 0, Math.PI * 2)
      c.fillStyle = ORANGE
      c.fill()
    }
  })
  tap(c, 200, y + 25, clamp01((st - 0.2) / 0.16))
  // UPI ID field
  const fy = y + 182
  const id = typed(UPI_ID, 0.32, 0.46, st)
  field(c, 14, fy, 332, 50, 'UPI ID', id, 'example@bank', id.length > 0 && id.length < UPI_ID.length ? 1 : 0)
  button(c, 180, fy + 88, 332, 48, `Pay ${PRICE}`, sm(0.52, 0.66, st), { r: 12, size: 15 })
  tap(c, 196, fy + 88, clamp01((st - 0.5) / 0.2))
  txt(c, 'Secured by Razorpay', 180, fy + 140, 11, MUTED, 600, 'center')

  // processing state
  if (processing > 0) {
    c.fillStyle = `rgba(255,255,255,${0.94 * processing})`
    c.fillRect(0, top + 92, UW, UH - top)
    c.save()
    c.globalAlpha = processing
    const cy = top + 250
    c.beginPath()
    c.arc(180, cy, 24, 0, Math.PI * 2)
    c.lineWidth = 4
    c.strokeStyle = PEACH
    c.stroke()
    const spin = st * 26
    c.beginPath()
    c.arc(180, cy, 24, spin, spin + Math.PI * 0.6)
    c.strokeStyle = ORANGE
    c.lineCap = 'round'
    c.stroke()
    txt(c, 'Processing payment', 180, cy + 60, 16, INK, 700, 'center')
    txt(c, 'Approve the request in your UPI app.', 180, cy + 82, 12.5, MUTED, 500, 'center')
    c.restore()
  }
  c.restore()
}

/** The app confirms the payment, then redirects to the order */
function successScreen(c: Ctx, a: Assets, st: number) {
  c.fillStyle = BG
  c.fillRect(0, 0, UW, UH)
  const cy = 300
  const ring = sm(0.02, 0.24, st)
  const tick = sm(0.18, 0.36, st)
  c.beginPath()
  c.arc(180, cy, 44 * (0.85 + 0.15 * ring), 0, Math.PI * 2)
  c.fillStyle = `rgba(47,158,31,${0.12 * ring})`
  c.fill()
  c.beginPath()
  c.arc(180, cy, 36, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring)
  c.lineWidth = 4
  c.lineCap = 'round'
  c.strokeStyle = SUCCESS
  c.stroke()
  if (tick > 0) {
    const pts = [[-14, 1], [-4, 11], [16, -10]]
    c.beginPath()
    c.moveTo(180 + pts[0][0], cy + pts[0][1])
    const l1 = Math.hypot(10, 10), l2 = Math.hypot(20, 21), tot = l1 + l2
    const d = tick * tot
    if (d <= l1) c.lineTo(180 + lerp(pts[0][0], pts[1][0], d / l1), cy + lerp(pts[0][1], pts[1][1], d / l1))
    else {
      c.lineTo(180 + pts[1][0], cy + pts[1][1])
      const k = (d - l1) / l2
      c.lineTo(180 + lerp(pts[1][0], pts[2][0], k), cy + lerp(pts[1][1], pts[2][1], k))
    }
    c.lineWidth = 4.5
    c.lineJoin = 'round'
    c.stroke()
  }
  const t = sm(0.2, 0.34, st)
  c.save()
  c.globalAlpha = t
  c.translate(0, (1 - t) * 10)
  txt(c, 'Payment successful', 180, cy + 86, 24, INK, 800, 'center')
  txt(c, `Thanks! We received your payment of ${PRICE}.`, 180, cy + 114, 13.5, MUTED, 500, 'center')
  c.restore()
  const r = sm(0.42, 0.5, st)
  if (r > 0) {
    c.save()
    c.globalAlpha = r
    txt(c, 'Redirecting to your order...', 180, cy + 166, 12.5, MUTED, 500, 'center')
    rr(c, 110, cy + 180, 140, 3, 1.5)
    c.fillStyle = LINE
    c.fill()
    rr(c, 110, cy + 180, 140 * sm(0.48, 0.96, st), 3, 1.5)
    c.fillStyle = ORANGE
    c.fill()
    c.restore()
  }
  appHeader(c, a, { time: MEMBER_TIME })
  bottomNav(c, 'Activities', '')
}

/** After paying: the order is Paid and the activity's details are all in one place */
function joinedScreen(c: Ctx, a: Assets, st: number) {
  c.fillStyle = BG
  c.fillRect(0, 0, UW, UH)
  const maxScroll = Math.max(0, (measured.joined || 1000) - 612)
  const scroll = maxScroll * curve(st, [[0, 0], [0.25, 0], [0.8, 1], [1, 1]])
  measured.joined = viewport(c, 100, 712, scroll, () => {
    let y = 112
    backLink(c, 'My orders', y)
    txt(c, ACTIVITY, 18, y + 70, 28, INK, 800)
    const pw = statusPill(c, 'Paid', 18, y + 84, SUCCESS, '#EAF6E7')
    statusPill(c, 'Joined', 18 + pw + 8, y + 84, ORANGE_DK, '#FFF1E3')
    y += 124
    // order card
    card(c, 14, y, 332, 196, 22)
    txt(c, 'Your order', 32, y + 36, 17, INK, 800)
    const rows: Array<[string, string]> = [['Ordered by', 'Asha Patil'], ['Entry × 1', PRICE], ['Paid', PRICE], ['Paid with', 'UPI']]
    rows.forEach(([k, v], i) => {
      const ry = y + 68 + i * 30
      txt(c, k, 32, ry, 13, MUTED, 500)
      txt(c, v, 328, ry, 13, INK, 600, 'right')
    })
    c.fillStyle = LINE
    c.fillRect(32, y + 164, 296, 1)
    txt(c, 'Status', 32, y + 186, 13, MUTED, 500)
    txt(c, 'Paid', 328, y + 186, 13, SUCCESS, 700, 'right')
    y += 212
    // activity card
    card(c, 14, y, 332, 186, 22)
    infoRow(c, 'calendar', 'Starts', WHEN, 30, y + 16)
    infoRow(c, 'pin', 'Meeting point', WHERE, 30, y + 58)
    infoRow(c, 'people', '7 going', 'Max participants 20', 30, y + 100)
    infoRow(c, 'person', 'Organiser', 'Rohan Mehta', 30, y + 142)
    y += 208
    txt(c, 'Inside this activity', 18, y + 10, 19, INK, 800)
    y += 26
    const inside: Array<[IconKind, string, string]> = [
      ['megaphone', 'Updates', 'Reporting time: meet at the base at 5:30 AM.'],
      ['bars', 'Polls', 'Breakfast after? Answer by Friday.'],
      ['people', 'Member dashboard', 'Who is going and who has paid'],
    ]
    inside.forEach(([ic, t, d], i) => {
      const ry = y + i * 70
      card(c, 14, ry, 332, 60, 16)
      c.beginPath()
      c.arc(42, ry + 30, 16, 0, Math.PI * 2)
      c.fillStyle = PEACH
      c.fill()
      icon(c, ic, 42, ry + 30, 15, ORANGE_DK, 1.5)
      txt(c, t, 68, ry + 26, 14, INK, 700)
      txt(c, d, 68, ry + 44, 11.5, MUTED, 500)
      icon(c, 'chevR', 326, ry + 30, 11, MUTED, 1.6)
    })
    return y + 3 * 70 + 16
  })
  appHeader(c, a, { time: MEMBER_TIME })
  bottomNav(c, 'Activities', '')
}

// =====================================================================================
// COMMUNITY + END
// =====================================================================================
function communityScreen(c: Ctx, a: Assets, st: number) {
  c.fillStyle = BG
  c.fillRect(0, 0, UW, UH)
  const maxScroll = Math.max(0, (measured.community || 1500) - 612)
  const scroll = maxScroll * curve(st, [[0, 0], [0.15, 0], [0.55, 0.62], [0.9, 1], [1, 1]])
  measured.community = viewport(c, 100, 712, scroll, () => {
    let y = 112
    backLink(c, 'All communities', y)
    y += 42
    const top = y
    card(c, 14, top, 332, 536, 22)
    c.save()
    rr(c, 14, top, 332, 170, 22)
    c.clip()
    cover(c, 14, top, 332, 170, 0)
    c.restore()
    let ty = top + 170 + 24
    let tx = 30
    ;['Adventure', 'Hiking', 'Outdoors', 'Plans'].forEach((t) => {
      c.font = `500 11.5px ${FONT}`
      const w = c.measureText(t).width + 22
      rr(c, tx, ty - 14, w, 24, 12)
      c.lineWidth = 1
      c.strokeStyle = FIELD
      c.stroke()
      txt(c, t, tx + 11, ty + 2, 11.5, INK, 500)
      tx += w + 7
    })
    ty += 26
    const tl = wrap(c, `${COMMUNITY}: Trails, Peaks and Sunrises`, 300, 27, 800)
    tl.forEach((l, i) => txt(c, l, 30, ty + 26 + i * 33, 27, INK, 800))
    ty += tl.length * 33 + 18
    ty = para(c, 'Weekend treks around Pune for people who love early starts, good company and a view at the top.', 30, ty + 4, 300, 13, MUTED, 500, 19)
    txt(c, 'Read more', 30, ty + 8, 12, ORANGE_DK, 700)
    ty += 30
    icon(c, 'people', 38, ty + 4, 13, MUTED, 1.4)
    txt(c, '9 members', 52, ty + 8, 12, MUTED, 600)
    icon(c, 'pin', 140, ty + 4, 13, MUTED, 1.4)
    txt(c, 'Pune', 154, ty + 8, 12, MUTED, 600)
    txt(c, 'Created by Rohan Mehta', 30, ty + 30, 12, MUTED, 500)
    txt(c, 'Discoverable community', 30, ty + 48, 12, MUTED, 500)
    let sx = 30
    ;['facebook.com', 'instagram.com', 'youtube.com'].forEach((t) => {
      c.font = `500 11.5px ${FONT}`
      const w = c.measureText(t).width + 34
      if (sx + w > 330) return
      rr(c, sx, ty + 62, w, 26, 13)
      c.strokeStyle = FIELD
      c.stroke()
      icon(c, 'link', sx + 14, ty + 75, 11, MUTED, 1.3)
      txt(c, t, sx + 24, ty + 79, 11.5, INK, 500)
      sx += w + 6
    })
    y = top + 536 + 16
    card(c, 14, y, 332, 396, 22)
    txt(c, 'Members', 32, y + 40, 20, INK, 800)
    c.font = `800 20px ${FONT}`
    txt(c, '9', 32 + c.measureText('Members').width + 8, y + 40, 16, MUTED, 600)
    rr(c, 254, y + 18, 74, 32, 16)
    c.strokeStyle = FIELD
    c.stroke()
    txt(c, 'Show all 9', 291, y + 38, 12, INK, 600, 'center')
    const people: Array<[string, string, string]> = [
      ['RM', 'Rohan Mehta', 'Creator'],
      ['NK', 'Neha Kulkarni', 'Admin'],
      ['AS', 'Aarav Shah', 'Admin'],
      ['AP', 'Asha Patil', ''],
      ['KR', 'Kabir Rao', ''],
      ['IN', 'Isha Nair', ''],
    ]
    const cols = ['#F9C9A0', '#C9DFD0', '#C7D2F4', '#F4C7DA', '#CDE7F0', '#FDE0B5']
    people.forEach(([ini, nm, role], i) => {
      const ry = y + 78 + i * 52
      c.beginPath()
      c.arc(52, ry + 14, 19, 0, Math.PI * 2)
      c.fillStyle = cols[i]
      c.fill()
      txt(c, ini, 52, ry + 19, 13, INK, 700, 'center')
      txt(c, nm, 80, ry + (role ? 11 : 18), 14, INK, 600)
      if (role) txt(c, role, 80, ry + 28, 11.5, ORANGE_DK, 700)
    })
    y += 396 + 16
    card(c, 14, y, 332, 68, 18)
    txt(c, 'Gallery', 32, y + 30, 16, INK, 800)
    txt(c, 'Photos and videos', 32, y + 50, 12, MUTED, 500)
    icon(c, 'chevR', 324, y + 34, 13, MUTED, 1.7)
    y += 68 + 16
    card(c, 14, y, 332, 170, 22)
    txt(c, 'Calendar and activities', 32, y + 38, 17, INK, 800)
    rr(c, 32, y + 56, 296, 92, 16)
    c.fillStyle = '#FFF8F1'
    c.fill()
    c.strokeStyle = '#F3DCC6'
    c.stroke()
    rr(c, 44, y + 68, 46, 50, 12)
    c.fillStyle = PEACH
    c.fill()
    txt(c, 'Feb', 67, y + 85, 10.5, ORANGE_DK, 800, 'center')
    txt(c, '13', 67, y + 109, 20, INK, 800, 'center')
    txt(c, ACTIVITY, 102, y + 84, 14.5, INK, 700)
    txt(c, '7 going', 102, y + 101, 11.5, MUTED, 500)
    statusPill(c, 'Joined', 102, y + 112, ORANGE_DK, '#FFF1E3')
    return y + 170 + 24
  })
  appHeader(c, a)
  bottomNav(c, 'Communities')
}

function brandScreen(c: Ctx, a: Assets) {
  c.fillStyle = BG
  c.fillRect(0, 0, UW, UH)
  const w = 250
  const L = a.logo
  if (L && L.naturalWidth) {
    const h = (L.naturalHeight / L.naturalWidth) * w
    c.drawImage(darkLogo(L), (UW - w) / 2, 300 - h / 2, w, h)
  } else txt(c, 'FlocknGo', UW / 2, 300, 40, INK, 800, 'center')
  const lines = ['A little less organising.', 'A lot more together.']
  lines.forEach((l, i) => txt(c, l, UW / 2, 392 + i * 26, 19, '#3B3732', 700, 'center'))
}

// ---------- screen state machine: scroll progress -> screen + local progress ----------
/** Where each screen starts in the film's scroll progress (FilmSection's chapters line up with these) */
export const STAGES: Array<{ id: string; from: number }> = [
  { id: 'standby', from: 0 },
  { id: 'login', from: 0.05 },
  { id: 'home', from: 0.12 },
  { id: 'create', from: 0.17 },
  { id: 'schedule', from: 0.29 },
  { id: 'lock', from: 0.4 },
  { id: 'whatsapp', from: 0.465 },
  { id: 'activityPage', from: 0.52 },
  { id: 'order', from: 0.575 },
  { id: 'razorpay', from: 0.655 },
  { id: 'success', from: 0.725 },
  { id: 'joined', from: 0.775 },
  { id: 'community', from: 0.855 },
  { id: 'brand', from: 0.935 },
]

export function paintScreen(ctx: Ctx, p: number, assets: Assets, _time: number) {
  void _time
  const draw = (i: number) => {
    const s = STAGES[i]
    const end = STAGES[i + 1]?.from ?? 1.2
    const st = clamp01((p - s.from) / (end - s.from))
    ctx.save()
    ctx.scale(K, K)
    ctx.beginPath()
    ctx.rect(0, 0, UW, UH)
    ctx.clip()
    const twice = (fn: () => void, key: string) => {
      if (!measured[key]) fn() // first call only measures page height
      fn()
    }
    switch (s.id) {
      case 'standby': standby(ctx); break
      case 'login': loginScreen(ctx, assets, st); break
      case 'home': twice(() => homeScreen(ctx, assets, st), 'home'); break
      case 'create': twice(() => createScreen(ctx, assets, st), 'create'); break
      case 'schedule': twice(() => scheduleScreen(ctx, assets, st), 'schedule'); break
      case 'lock': lockScreen(ctx, st); break
      case 'whatsapp': whatsappScreen(ctx, st); break
      case 'activityPage': activityPage(ctx, assets, st); break
      case 'order': orderScreen(ctx, assets, st); break
      case 'razorpay': razorpayScreen(ctx, assets, st); break
      case 'success': successScreen(ctx, assets, st); break
      case 'joined': twice(() => joinedScreen(ctx, assets, st), 'joined'); break
      case 'community': twice(() => communityScreen(ctx, assets, st), 'community'); break
      default: brandScreen(ctx, assets)
    }
    ctx.restore()
  }
  let i = 0
  while (i < STAGES.length - 1 && p >= STAGES[i + 1].from) i++
  draw(i)
  if (i < STAGES.length - 1) {
    const t = sm(STAGES[i + 1].from - 0.012, STAGES[i + 1].from, p)
    if (t > 0) {
      ctx.save()
      ctx.globalAlpha = t
      draw(i + 1)
      ctx.restore()
    }
  }
}

// ---------- floating 3D cards (static textures) ----------
export const CARD_W = 640
export const CARD_H = 260

function cardShell(c: Ctx, dark: boolean) {
  c.clearRect(0, 0, CARD_W, CARD_H)
  rr(c, 8, 8, CARD_W - 16, CARD_H - 16, 40)
  c.fillStyle = dark ? 'rgba(28,26,23,0.94)' : 'rgba(255,255,255,0.97)'
  c.fill()
  c.lineWidth = 2
  c.strokeStyle = dark ? 'rgba(255,255,255,0.16)' : LINE
  c.stroke()
}

export function paintCreatedCard(c: Ctx) {
  cardShell(c, true)
  c.beginPath(); c.arc(86, 100, 38, 0, Math.PI * 2); c.fillStyle = SUCCESS; c.fill()
  icon(c, 'check', 86, 100, 40, '#fff', 4)
  txt(c, 'Community created', 146, 88, 36, '#fff', 800)
  txt(c, COMMUNITY, 146, 130, 28, '#EDEAE4', 600)
  txt(c, 'Public community in Pune', 40, 190, 24, '#A39C92', 600)
  txt(c, 'Next: add members.', 40, 224, 22, '#A39C92', 500)
}

export function paintRsvpCard(c: Ctx) {
  cardShell(c, false)
  txt(c, 'In the community calendar', 44, 64, 22, ORANGE_DK, 700)
  txt(c, ACTIVITY, 44, 118, 46, INK, 800)
  txt(c, 'Saturday 13 February', 44, 160, 24, MUTED, 600)
  rr(c, 44, 186, 120, 48, 24); c.fillStyle = SUCCESS; c.fill()
  txt(c, 'Yes', 104, 219, 24, '#fff', 800, 'center')
  rr(c, 180, 186, 150, 48, 24); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = FIELD; c.stroke()
  txt(c, 'Maybe', 255, 219, 24, INK, 800, 'center')
}

export function paintGlowTexture(c: Ctx, size: number) {
  const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.45)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  c.fillStyle = g
  c.fillRect(0, 0, size, size)
}
