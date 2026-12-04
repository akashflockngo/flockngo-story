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
