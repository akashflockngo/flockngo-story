import { useEffect } from 'react'

/**
 * Feeds the page's depth effects. Sets two CSS custom properties on <html>, each from -1 to 1 and eased:
 *   --mx  left (-1) to right (1)
 *   --my  top (-1) to bottom (1)
 * from the mouse on computers, and from how the phone is tilted on phones and tablets.
 * CSS reads them (see .depth and .depth-tilt in globals.css), so no component re-renders.
 * Nothing runs with reduced motion.
 */

const TILT_RANGE = 18 // degrees of tilt from the resting angle that move the page the whole way
const EASE = 6 // higher follows faster; per second
const clamp = (v: number) => Math.max(-1, Math.min(1, v))

/** iOS asks before a page may read the motion sensors, and only from a tap */
type OrientationWithPermission = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> }

export function useMotionInput() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let raf = 0
    let last = 0

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const k = 1 - Math.exp(-EASE * dt)
      current.x += (target.x - current.x) * k
      current.y += (target.y - current.y) * k
      root.style.setProperty('--mx', current.x.toFixed(4))
      root.style.setProperty('--my', current.y.toFixed(4))
      const settled = Math.abs(target.x - current.x) < 0.0005 && Math.abs(target.y - current.y) < 0.0005
      raf = settled ? 0 : requestAnimationFrame(frame)
    }
    const aim = (x: number, y: number) => {
      target.x = clamp(x)
      target.y = clamp(y)
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    // Computers: where the mouse is on the screen
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      aim((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) aim(0, 0)
    }

    // Phones: how far the phone is tilted from the angle it is held at. The resting angle follows slowly,
    // so the effect keeps working when the visitor sits back or lies down.
    let rest: { x: number; y: number } | null = null
    let sensing = false
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return
      sensing = true
      const angle = screen.orientation?.angle ?? 0
      let x = e.gamma
      let y = e.beta
      if (angle === 90) [x, y] = [e.beta, -e.gamma]
      else if (angle === 270 || angle === -90) [x, y] = [-e.beta, e.gamma]
      else if (angle === 180) [x, y] = [-e.gamma, -e.beta]
      if (!rest) rest = { x, y }
      rest.x += (x - rest.x) * 0.01
      rest.y += (y - rest.y) * 0.01
      aim((x - rest.x) / TILT_RANGE, (y - rest.y) / TILT_RANGE)
    }

    // Listen straight away: Android sends the readings without asking. iOS sends nothing until the page asks,
    // which it may only do from a tap, so ask on the first tap if no reading has arrived by then.
    const Orientation = window.DeviceOrientationEvent as OrientationWithPermission | undefined
    const askOnTap = () => {
      if (sensing) return
      Orientation?.requestPermission?.().catch(() => undefined)
    }
    if (Orientation) {
      window.addEventListener('deviceorientation', onTilt)
      if (typeof Orientation.requestPermission === 'function') window.addEventListener('touchend', askOnTap, { once: true })
    }

    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('mouseout', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('mouseout', onLeave)
      window.removeEventListener('deviceorientation', onTilt)
      window.removeEventListener('touchend', askOnTap)
      root.style.removeProperty('--mx')
      root.style.removeProperty('--my')
    }
  }, [])
}
