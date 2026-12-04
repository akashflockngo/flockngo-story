import React, { useEffect, useRef } from 'react'
import { gsap } from '../config/gsap'

// Real organiser pain from FlocknGo's positioning: lists that recirculate, endless debates, payment screenshots flooding chats
const BUBBLES = [
  { t: "Who's in??", l: 6, tp: 14, r: -8 },
  { t: 'Updated list v7', l: 62, tp: 10, r: 6 },
  { t: 'Sent the payment screenshot', l: 14, tp: 38, r: 5 },
  { t: 'Pickup point?', l: 70, tp: 34, r: -6 },
  { t: 'Is it still on?', l: 38, tp: 8, r: 3 },
  { t: 'Add me pls', l: 4, tp: 64, r: -4 },
  { t: 'Final FINAL list', l: 56, tp: 62, r: 8 },
  { t: 'Can I bring a friend?', l: 30, tp: 76, r: -7 },
  { t: 'Paid (see above)', l: 74, tp: 72, r: 4 },
  { t: 'What time again?', l: 44, tp: 48, r: -3 },
]

const CAPTIONS = [
  { h: 'Every group wants to get together.', p: 'Then the lists start going round.' },
  { h: 'Who’s in, who paid, what time?', p: 'Somewhere between message 40 and message 400, the plan gets lost.' },
  { h: 'One message with everything in it.', p: 'FlocknGo sends each member the plan and a link to join it.' },
]

export const ChaosToClarity: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const section = ref.current
    if (!section) return
    const q = (s: string) => gsap.utils.toArray<HTMLElement>(s, section)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      const bubbles = q('.cc-bubble')
      const cards = q('.cc-card')
      const caps = q('.cc-cap')

      gsap.set(cards, { xPercent: -50, yPercent: -50, transformPerspective: 1000 })

      if (reduce) {
        gsap.set(bubbles, { opacity: 0 })
        gsap.set(cards, { opacity: 1, y: 0 })
        gsap.set(caps, { opacity: (i) => (i === 2 ? 1 : 0) })
        return
      }

      gsap.set(bubbles, { z: (i) => (i % 3) * 120 - 80, rotationZ: (i) => BUBBLES[i].r, transformPerspective: 900 })
      gsap.set(cards, { opacity: 0, z: -300, rotationX: 30, y: 80, scale: 0.85 })
      gsap.set(caps, { opacity: (i) => (i === 0 ? 1 : 0), y: 0 })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => (window.innerWidth < 768 ? '+=2800' : '+=3600'),
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      // Act 1: chaos intensifies in 3D (0 → 0.34)
      tl.to(bubbles, {
        z: (i) => 140 + (i % 4) * 90,
        rotationY: (i) => (i % 2 ? 28 : -28),
        rotationZ: (i) => BUBBLES[i].r * 3,
        y: (i) => (i % 2 ? -50 : 50),
        duration: 0.34,
      }, 0)
      // Caption 1 → 2
      tl.to(caps[0], { opacity: 0, y: -24, duration: 0.06 }, 0.28)
      tl.fromTo(caps[1], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.06 }, 0.32)

      // Act 2: bubbles are pulled into the centre and dissolve (0.38 → 0.68)
      tl.to(bubbles, {
        x: (_i, el: HTMLElement) => (el.offsetParent as HTMLElement).clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2),
        y: (_i, el: HTMLElement) => (el.offsetParent as HTMLElement).clientHeight * 0.56 - (el.offsetTop + el.offsetHeight / 2),
        z: -200,
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        scale: 0.25,
        opacity: 0,
        ease: 'power2.in',
        stagger: { each: 0.012, from: 'random' },
        duration: 0.26,
      }, 0.38)
      tl.to(caps[1], { opacity: 0, y: -24, duration: 0.06 }, 0.62)

      // Act 3: one clear message takes their place (0.56 → 0.92)
      tl.to(cards, { opacity: 1, z: 0, rotationX: 0, scale: 1, y: 0, ease: 'power3.out', duration: 0.2 }, 0.58)
      tl.fromTo(caps[2], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.06 }, 0.66)
      tl.to({}, { duration: 0.08 }, 0.92) // hold the final composition
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section id="chaos" ref={ref} aria-label="Why group chats fail at planning" className="relative z-10 bg-night text-white overflow-hidden">
      <div className="relative h-[100svh] w-full overflow-hidden" style={{ perspective: '1200px' }}>

        <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }} aria-hidden="true">
          {BUBBLES.map((b) => (
            <div
              key={b.t}
              className="cc-bubble chat-bubble absolute px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-medium text-night-text whitespace-nowrap rounded-2xl rounded-bl-md"
              style={{ left: `${b.l}%`, top: `${b.tp}%` }}
            >
              {b.t}
            </div>
          ))}
          {/* The FlocknGo invitation, as it arrives in WhatsApp */}
          <div className="cc-card absolute left-1/2 top-[60%] w-[min(88vw,380px)] rounded-xl bg-wa-bubble text-wa-text shadow-[0_24px_50px_-20px_rgba(0,0,0,0.8)] opacity-0">
            <div className="px-4 pt-3.5 pb-2 text-[0.9rem] leading-relaxed">
              <p className="text-xs font-semibold text-wa-link mb-1">FlocknGo</p>
              <p>Hello Asha,</p>
              <p>Activity “Sunrise Trek” has been created for your flock Weekend Trekkers by Rohan.</p>
              <p className="text-right text-[0.7rem] text-wa-meta mt-1">9:36</p>
            </div>
            <div className="border-t border-white/10 py-2.5 text-center text-sm font-semibold text-wa-link">Join/View activity</div>
          </div>
        </div>

        <div className="absolute top-20 sm:top-28 inset-x-0 z-30 px-5 pointer-events-none">
          <div className="relative max-w-3xl mx-auto text-center h-44 sm:h-52">
            {CAPTIONS.map((c) => (
              <div key={c.h} className="cc-cap absolute inset-0 space-y-2 sm:space-y-3">
                <h2 className="t-h2">{c.h}</h2>
                <p className="t-lead text-night-text/80">{c.p}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ChaosToClarity
