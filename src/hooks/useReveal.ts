import { useEffect, useRef, type RefObject } from 'react'
import { gsap } from '../config/gsap'

/** Where a reveal starts: the element's top has come 15% of the way up the screen. */
export const REVEAL_START = 'top 85%'

/**
 * Scroll-in reveals for one section, driven by data attributes on its elements:
 *
 * - `data-reveal="words"`   each `.rw` word inside slides up out of a mask (see RevealWords)
 * - `data-reveal="stagger"` the element's children fade up one after another
 * - `data-reveal` (any other value, or empty) the element fades up; `data-reveal-delay` adds a delay in seconds
 *
 * `extra` adds section-specific animation in the same context, so it is cleaned up with the rest.
 *
 * Every reveal plays once and then stays put: scrolling back up never hides content again. With reduced motion
 * nothing is animated or hidden. Runs in useEffect, after the pinned sections above have created their triggers,
 * so ScrollTrigger measures these with the pin spacing already in place.
 */
export function useReveal(ref: RefObject<HTMLElement | null>, extra?: (section: HTMLElement) => void) {
  // Sections pass `extra` inline; keep the first one so the reveals are built once per mount
  const extraRef = useRef(extra)

  useEffect(() => {
    const build = extraRef.current
    const section = ref.current
    if (!section) return
    const mm = gsap.matchMedia(section)

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      section.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        const scrollTrigger = { trigger: el, start: REVEAL_START, once: true }
        const kind = el.dataset.reveal

        if (kind === 'words') {
          gsap.from(el.querySelectorAll('.rw'), {
            yPercent: 110,
            duration: 1,
            ease: 'power4.out',
            stagger: 0.045,
            scrollTrigger,
          })
        } else if (kind === 'stagger') {
          gsap.from(el.children, {
            y: 26,
            autoAlpha: 0,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger,
          })
        } else {
          gsap.from(el, {
            y: 32,
            autoAlpha: 0,
            duration: 0.9,
            ease: 'power3.out',
            delay: Number(el.dataset.revealDelay ?? 0),
            scrollTrigger,
          })
        }
      })
      build?.(section)
    })

    return () => mm.revert()
  }, [ref])
}
