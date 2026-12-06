import React, { useRef, useEffect, useSyncExternalStore } from 'react'
import { BRAND_CONFIG } from '../config/brand'
import { gsap, ScrollTrigger } from '../config/gsap'
import type { FilmWorld } from '../three/filmWorld'

const mq = (query: string) => ({
  subscribe: (cb: () => void) => {
    if (typeof window === 'undefined') return () => {}
    const m = window.matchMedia(query)
    m.addEventListener('change', cb)
    return () => m.removeEventListener('change', cb)
  },
  get: () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false),
})
const desktopMq = mq('(min-width: 768px)')
const reducedMq = mq('(prefers-reduced-motion: reduce)')

/** Chapters of the film. `at` is where the rail jumps to; `from` matches the screen timeline in three/screens.ts */
const CHAPTERS = [
  { name: 'Sign in', from: 0, at: 0.09 },
  { name: 'Create a community', from: 0.17, at: 0.23 },
  { name: 'Plan an activity', from: 0.29, at: 0.34 },
  { name: 'Invite on WhatsApp', from: 0.4, at: 0.47 },
  { name: 'Join and pay', from: 0.52, at: 0.63 },
  { name: 'Payment confirmed', from: 0.725, at: 0.75 },
  { name: 'All the details', from: 0.775, at: 0.81 },
  { name: 'The community', from: 0.855, at: 0.89 },
]

/** Where the payment toast shows (while the app confirms the payment and redirects) */
const TOAST_WINDOW = [0.728, 0.765] as const

/** Story text beside the phone. `win` = [fade in, fade out] in scroll progress. */
const BEATS = [
  {
    who: 'Rohan, organiser',
    title: 'Start with a phone number.',
    text: 'Sign in with an OTP or with Google. Home shows what needs you and the communities you run.',
    side: 'left',
    win: [0.055, 0.112],
  },
  {
    who: 'Rohan, organiser',
    title: 'Set up the community.',
    text: 'A cover, a name and a location, a few interests, and whether people can find it and ask to join.',
    side: 'right',
    win: [0.18, 0.27],
  },
  {
    who: 'Rohan, organiser',
    title: 'Schedule the next outing.',
    text: 'It lands in the community calendar, where members answer Yes or Maybe. Repeats and reminders are set once.',
    side: 'left',
    win: [0.296, 0.378],
  },
  {
    who: 'Asha, member',
    title: 'The invitation arrives on WhatsApp.',
    text: 'FlocknGo messages every member directly, so the plan doesn’t get buried in a group chat. Asha opens it and taps Join/View activity.',
    side: 'right',
    win: [0.405, 0.505],
  },
  {
    who: 'Asha, member',
    title: 'Join, confirm and pay in one go.',
    text: 'The link opens the activity. She joins, confirms her order and pays with UPI through Razorpay, without leaving the app.',
    side: 'left',
    win: [0.528, 0.7],
  },
  {
    who: 'Asha, member',
    title: 'Everything about the day, in one place.',
    text: 'Her order shows as Paid. The meeting point, the organiser’s updates, polls and who else is going are all on the activity.',
    side: 'right',
    win: [0.79, 0.845],
  },
  {
    who: 'The community',
    title: 'One page for the whole flock.',
    text: 'Members and their roles, the calendar, the gallery, and every activity the community has run.',
    side: 'left',
    win: [0.865, 0.922],
  },
] as const

/** Where the closing line shows, on the right of the phone on wide screens */
const OUTRO_AT = 0.94

const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * Wide screens: slide the phone away from whichever side the story text is on (-1 left, 1 right).
 * The slide starts a little before the text fades in and ends a little after it fades out.
 */
const phoneShift = (p: number) => {
  let s = 0
  for (const b of BEATS) {
    const w = ease(b.win[0] - 0.03, b.win[0] + 0.005, p) * (1 - ease(b.win[1], b.win[1] + 0.03, p))
    s += (b.side === 'right' ? -1 : 1) * w
  }
  s += -ease(OUTRO_AT - 0.03, OUTRO_AT + 0.005, p)
  return Math.max(-1, Math.min(1, s))
}

/**
 * Scroll-driven 3D film. Everything on screen (phone pose, camera, screen UI, taps, floating cards,
 * flock particles, the payment toast) is a pure function of scroll progress, so scrolling up reverses it exactly.
 */
export const FilmSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stRef = useRef<ScrollTrigger | null>(null)
  const [webglFailed, setWebglFailed] = React.useState(false)

  const isDesktop = useSyncExternalStore(desktopMq.subscribe, desktopMq.get, () => false)
  const prefersReducedMotion = useSyncExternalStore(reducedMq.subscribe, reducedMq.get, () => false)

  const jumpTo = (frac: number) => {
    const st = stRef.current
    if (!st) return
    window.scrollTo({ top: st.start + (st.end - st.start) * frac, behavior: 'smooth' })
  }

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    if (!section || !canvas) return

    // three.js is the largest dependency: load it in its own chunk so the rest of the page is not held up.
    // The scroll timeline below is set up straight away, so the pinned layout never shifts while it loads.
    let world: FilmWorld | null = null
    let disposed = false

    let target = 0
    let current = prefersReducedMotion ? 0.6 : 0
    let raf = 0
    let visible = false
    let last = performance.now()
    const t0 = last

    const resize = () => {
      if (!world) return
      world.setSize(canvas.clientWidth, canvas.clientHeight)
      world.update(current, 0)
      world.render()
    }

    const toast = section.querySelector<HTMLElement>('.pay-toast')
    const setToast = (prog: number) => {
      if (!toast) return
      const show = prog >= TOAST_WINDOW[0] && prog <= TOAST_WINDOW[1]
      if ((toast.dataset.show === 'true') !== show) toast.dataset.show = String(show)
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // Frame-rate independent easing toward the scroll target
      current += (target - current) * (1 - Math.pow(0.001, dt))
      if (world) {
        world.update(current, (now - t0) / 1000)
        world.render()
      }
      setToast(current)
      raf = visible ? requestAnimationFrame(frame) : 0
    }
    const start = () => {
      if (!raf && visible) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // Building the 3D world takes the main thread for a moment, which would stall the hero's opening walk.
    // So it is built once the page has settled (after the opening, when the browser is idle), or straight away
    // if the visitor reaches the film first.
    let requested = false
    let idleId = 0
    const loadWorld = () => {
      if (requested || disposed) return
      requested = true
      stopWaiting()
      import('../three/filmWorld')
        .then(({ createFilmWorld }) => {
          if (disposed) return
          world = createFilmWorld(canvas, { logoSrc: BRAND_CONFIG.assets.logo, lowPower: !isDesktop, shift: phoneShift })
          if (!world) {
            setWebglFailed(true)
            return
          }
          resize()
          start()
        })
        .catch(() => {
          if (!disposed) setWebglFailed(true)
        })
    }
    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && loadWorld(), { rootMargin: '25% 0px' })
    const settle = window.setTimeout(() => {
      if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(() => loadWorld(), { timeout: 1500 })
      else loadWorld()
    }, 2600)
    const stopWaiting = () => {
      near.disconnect()
      window.clearTimeout(settle)
      if (idleId) window.cancelIdleCallback(idleId)
    }
    near.observe(section)

    const disposeWorld = () => {
      disposed = true
      stopWaiting()
      world?.dispose()
      world = null
    }

    if (prefersReducedMotion) {
      gsap.set(['.film-header-overlay', '.film-outro-overlay'], { opacity: 1, visibility: 'visible' })
      return () => {
        ro.disconnect()
        disposeWorld()
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) start()
      },
      { threshold: 0 }
    )
    io.observe(section)

    // ---- chapter rail + chapter name + end-CTA interactivity ----
    const chapterEls = gsap.utils.toArray<HTMLElement>('.film-chapter', section)
    const nameEl = section.querySelector<HTMLElement>('.film-hud-name')
    const actionsEl = section.querySelector<HTMLElement>('.film-outro-actions')
    let lastChapter = -1
    const updateHud = (prog: number) => {
      let ci = 0
      CHAPTERS.forEach((c, i) => {
        if (prog >= c.from) ci = i
      })
      if (ci !== lastChapter) {
        lastChapter = ci
        chapterEls.forEach((el, i) => el.setAttribute('data-active', String(i === ci)))
        if (nameEl) nameEl.textContent = CHAPTERS[ci].name
      }
      if (actionsEl) actionsEl.style.pointerEvents = prog > 0.94 ? 'auto' : 'none'
    }
    updateHud(0)

    const overlays = [...BEATS.map((_, i) => `.film-beat-${i + 1}`), '.film-outro-overlay']
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => (window.innerWidth < 768 ? '+=8400' : '+=11000'),
          pin: true,
          pinSpacing: true,
          scrub: 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => gsap.set(['.film-header-overlay', ...overlays], { visibility: 'visible' }),
          onEnterBack: () => gsap.set(['.film-header-overlay', ...overlays], { visibility: 'visible' }),
          onLeave: () => gsap.set(['.film-header-overlay', ...overlays], { opacity: 0, visibility: 'hidden' }),
          onLeaveBack: () => {
            target = 0
            gsap.set(overlays, { opacity: 0, visibility: 'hidden' })
            gsap.set('.film-header-overlay', { opacity: 1, visibility: 'visible', y: 0 })
          },
          onUpdate: (self) => {
            target = self.progress
            start()
            updateHud(self.progress)
          },
        },
      })

      tl.to('.film-scroll-hint', { opacity: 0, duration: 0.03 }, 0.01)
      tl.to('.film-header-overlay', { opacity: 0, y: -24, duration: 0.04, ease: 'power1.out' }, 0.015)

      BEATS.forEach((b, i) => {
        const sel = `.film-beat-${i + 1}`
        tl.fromTo(sel, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.02, ease: 'power1.out' }, b.win[0])
        tl.to(sel, { opacity: 0, y: -12, duration: 0.02, ease: 'power1.in' }, b.win[1])
      })
      tl.fromTo('.film-outro-overlay', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.03, ease: 'power1.out' }, OUTRO_AT)
      tl.to({}, { duration: 0.03 }, 0.97)
      stRef.current = tl.scrollTrigger ?? null
    }, section)

    // Pointer parallax: the 3D camera drifts gently with the cursor
    const onMove = (e: PointerEvent) => {
      world?.setPointer(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5)
    }
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (fine) section.addEventListener('pointermove', onMove)

    ScrollTrigger.refresh()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      if (fine) section.removeEventListener('pointermove', onMove)
      ctx.revert()
      disposeWorld()
    }
  }, [prefersReducedMotion, isDesktop])

  return (
    <section
      id="film"
      ref={sectionRef}
      aria-label="How FlocknGo works, step by step: an organiser sets up a community and an activity, and a member is invited on WhatsApp, joins, pays and gets the details"
      className="relative z-10 w-full bg-night text-white overflow-hidden"
    >
      <div className="relative w-full h-[100vh] h-[100svh] overflow-hidden select-none">
        {webglFailed ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <img src={BRAND_CONFIG.assets.logo} alt="FlocknGo" className="w-56 sm:w-72 opacity-90" />
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="A phone running FlocknGo. Rohan signs in, creates the Weekend Trekkers community and schedules a Sunrise Trek. Asha gets a WhatsApp message from FlocknGo, taps Join/View activity, joins, confirms her order, pays 1,200 rupees by UPI through Razorpay, sees Payment successful, and then the activity page with her order marked Paid."
            className="absolute inset-0 w-full h-full z-10 pointer-events-none"
          />
        )}

        {/* Readability shade along the edges where the story text sits */}
        <div
          className="absolute inset-0 z-20 pointer-events-none bg-[linear-gradient(to_bottom,rgba(18,17,15,0.7),transparent_22%,transparent_62%,rgba(18,17,15,0.92))] md:bg-[linear-gradient(to_right,rgba(18,17,15,0.85),transparent_34%,transparent_66%,rgba(18,17,15,0.85))]"
          aria-hidden="true"
        />

        {!prefersReducedMotion && (
          <>
            <p className="absolute z-30 left-5 sm:left-8 top-[4.75rem] sm:top-24 hidden md:block text-sm text-night-muted pointer-events-none">
              <span className="film-hud-name text-white font-medium">Sign in</span>
            </p>

            <nav aria-label="Film chapters" className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-3">
              {CHAPTERS.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  aria-label={`Go to: ${c.name}`}
                  title={c.name}
                  data-active={i === 0}
                  onClick={() => jumpTo(c.at)}
                  className="film-chapter group p-2 -m-2 cursor-pointer"
                >
                  <span className="block w-1 h-5 rounded-full bg-white/30 transition-all duration-300 group-hover:bg-white/70 group-data-[active=true]:h-9 group-data-[active=true]:bg-brand" />
                </button>
              ))}
            </nav>

            <div className="film-scroll-hint absolute inset-x-0 bottom-8 z-30 flex flex-col items-center gap-2 pointer-events-none text-sm text-white/75">
              <span>Scroll to play</span>
              <span className="fx-hint-line block w-px h-10 bg-white/60" />
            </div>
          </>
        )}

        {/* Payment confirmed toast: mirrors the app's own confirmation */}
        <div
          className="pay-toast absolute left-1/2 bottom-14 md:bottom-auto md:top-24 z-40 w-[min(22rem,calc(100vw-2.5rem))] rounded-2xl bg-white text-ink shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] overflow-hidden"
          role="status"
          aria-live="polite"
          data-show="false"
        >
          <div className="flex items-start gap-3.5 p-4">
            <svg viewBox="0 0 28 28" className="w-8 h-8 shrink-0 text-success" aria-hidden="true">
              <circle className="tick-ring" cx="14" cy="14" r="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" transform="rotate(-90 14 14)" />
              <path className="tick-mark" d="M8.5 14.5l3.8 3.8 7.4-7.6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="min-w-0">
              <p className="font-semibold leading-snug">Payment successful</p>
              <p className="text-sm text-muted leading-snug mt-0.5">Thanks! We received your payment of ₹1,200.</p>
            </div>
          </div>
          <div className="h-[3px] bg-line">
            <div className="toast-bar h-full bg-brand origin-left scale-x-0" />
          </div>
        </div>

        <div className="film-header-overlay absolute top-24 sm:top-32 inset-x-0 z-30 pointer-events-none px-5">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="t-h2">Watch one activity come together.</h2>
            <p className="t-lead text-night-text/85 mt-4">
              Follow Rohan as he sets up a trek for his community, and Asha as she joins it from a WhatsApp message and pays.
            </p>
          </div>
        </div>

        {BEATS.map((b, i) => (
          <div
            key={b.title}
            className={`film-beat-${i + 1} absolute z-30 pointer-events-none opacity-0 left-5 right-5 bottom-12 sm:bottom-16 md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:max-w-sm lg:max-w-md ${
              b.side === 'left' ? 'md:left-10 lg:left-16 md:right-auto' : 'md:left-auto md:right-16 lg:right-24'
            }`}
          >
            <p className="text-sm text-brand font-medium">{b.who}</p>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.03em] leading-[1.1] mt-2 text-balance">{b.title}</h3>
            <p className="text-[0.95rem] sm:text-base lg:text-lg text-night-text/85 leading-relaxed mt-3">{b.text}</p>
          </div>
        ))}

        <div className="film-outro-overlay absolute inset-x-0 bottom-14 sm:bottom-20 md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:left-auto md:right-16 lg:right-24 md:max-w-sm lg:max-w-md z-30 text-center md:text-left opacity-0 px-5 md:px-0 pointer-events-none">
          <div className="max-w-xl mx-auto md:mx-0">
            <h3 className="t-h2 text-balance">{BRAND_CONFIG.signOff}</h3>
            <div className="film-outro-actions mt-7 flex flex-col sm:flex-row md:flex-col lg:flex-row items-center md:items-start lg:items-center justify-center md:justify-start gap-4 sm:gap-7 md:gap-4 lg:gap-7 pointer-events-none">
              <a href={BRAND_CONFIG.primaryCtaUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto">
                Start your community
              </a>
              <a
                href="#community"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById('community')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="link-under text-white/90 hover:text-white"
              >
                See what a community page holds
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FilmSection
