import React, { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../config/gsap'
import { RevealWords } from '../components/RevealWords'
import { BRAND_CONFIG } from '../config/brand'
import { BackdropPhoto } from '../components/BackdropPhoto'

export const HeroSection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null)
  const glowRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const section = ref.current
    if (!section) return
    const mm = gsap.matchMedia(section)

    mm.add('(prefers-reduced-motion: no-preference)', (context) => {
      const first = section.querySelector('.hero-a')!
      const second = section.querySelector('.hero-b')!
      const hint = section.querySelector('.hero-hint')!

      // On load: the headline rises word by word, then the copy and buttons follow
      const intro = gsap
        .timeline({ delay: 0.15 })
        .from(first.querySelectorAll('.rw'), { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.06 })
        .from(first.querySelectorAll('.hero-in'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12 }, 0.45)
        .fromTo(hint, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 1.3)

      // Scrolling: the hero holds still while the first message gives way to the second. Built the first time the
      // visitor scrolls, after the opening has finished, so the two never animate the same text at once.
      let swap: gsap.core.Timeline | null = null
      const build = () => {
        intro.progress(1)
        const tl = gsap.timeline({ paused: true })
        tl.to(hint, { autoAlpha: 0, duration: 0.1 }, 0)
        tl.to(first, { y: -40, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 0)
        tl.fromTo(second, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.3)
        tl.fromTo(second.querySelectorAll('.rw'), { yPercent: 110 }, { yPercent: 0, duration: 0.35, ease: 'power3.out', stagger: 0.03 }, 0.3)
        tl.fromTo(
          second.querySelectorAll('.hero-in'),
          { y: 24, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out', stagger: 0.06 },
          0.42,
        )
        tl.to({}, { duration: 0.2 }) // hold the second message before the page moves on
        return tl
      }
      const drive = (raw: number) => {
        // ScrollTrigger reports a hair above 0 at the very top once pins are measured; that is not a scroll
        const progress = raw < 0.002 ? 0 : raw
        if (!swap) {
          if (progress === 0) return
          // inside the matchMedia context, so it is cleaned up with everything else
          context.add(() => {
            swap = build()
          })
          if (!swap) return
        }
        gsap.to(swap, { progress, duration: 0.5, ease: 'power3.out', overwrite: true })
      }

      ScrollTrigger.create({
        trigger: section,
        // Pin while it fits the screen; on a short landscape phone, start once its bottom is in view instead
        start: () => (section.offsetHeight > window.innerHeight + 1 ? 'bottom bottom' : 'top top'),
        end: '+=80%',
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => drive(self.progress),
        onRefresh: (self) => drive(self.progress),
      })
    })

    return () => mm.revert()
  }, [])

  // Computers: a warm light follows the mouse over the photo
  useEffect(() => {
    const section = ref.current
    const glow = glowRef.current
    if (!section || !glow || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let raf = 0
    let x = 0
    let y = 0
    const paint = () => {
      raf = 0
      glow.style.setProperty('--gx', `${x}px`)
      glow.style.setProperty('--gy', `${y}px`)
    }
    const move = (e: PointerEvent) => {
      const r = section.getBoundingClientRect()
      x = e.clientX - r.left
      y = e.clientY - r.top
      glow.dataset.on = 'true'
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const leave = () => {
      glow.dataset.on = 'false'
    }
    section.addEventListener('pointermove', move, { passive: true })
    section.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      section.removeEventListener('pointermove', move)
      section.removeEventListener('pointerleave', leave)
    }
  }, [])

  const scrollToFilm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    document.getElementById('film')?.scrollIntoView({ behavior: 'smooth' })
    window.history.pushState(null, '', '#film')
  }

  const actions = (
    <div className="hero-in mt-9 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-7">
      <a href={BRAND_CONFIG.primaryCtaUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
        Start your community
      </a>
      <a href="#film" onClick={scrollToFilm} className="link-under text-white/90 hover:text-white self-start sm:self-auto">
        See how it works
      </a>
    </div>
  )

  return (
    <section id="story" ref={ref} className="relative min-h-[100svh] flex flex-col bg-night text-white overflow-hidden">
      {/*
        The photo fills the section on every screen; phones and tablets get a crop centred on the group.
        It drifts a little against the mouse or the tilt of the phone, drawn slightly larger so no edge shows.
      */}
      <div className="absolute inset-0 depth [--depth:-18px] scale-[1.05]">
        <BackdropPhoto
          src={BRAND_CONFIG.assets.heroTrek}
          photo={BRAND_CONFIG.assets.heroTrekPhoto}
          priority
          className="object-[50%_100%] lg:object-[60%_40%]"
        />
      </div>
      {/*
        Legibility shade. Phones and tablets: the text sits in the sky at the top, so the shade is darkest there and
        the group below stays clear. Wide screens: the text sits at the bottom left, over a shade rising from below.
      */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(18,17,15,0.88)_0%,rgba(18,17,15,0.62)_42%,rgba(18,17,15,0.05)_68%,rgba(18,17,15,0.55)_100%)] lg:bg-[linear-gradient(to_top,#12110F_0%,rgba(18,17,15,0.82)_30%,rgba(18,17,15,0.15)_65%,rgba(18,17,15,0.45)_100%)]"
        aria-hidden="true"
      />
      <div ref={glowRef} className="hero-glow absolute inset-0 pointer-events-none" aria-hidden="true" />

      <div className="container-site relative z-10 pt-24 pb-14 sm:pt-28 sm:pb-20 lg:mt-auto lg:pt-32">
        {/* The two messages share one spot; the second takes over as the visitor scrolls */}
        <div className="grid max-w-3xl depth [--depth:6px] [&>*]:[grid-area:1/1]">
          <div className="hero-a">
            <h1 className="t-display text-balance">
              <RevealWords text="Every community has a story." />
            </h1>
            <p className="hero-in t-lead text-night-text/90 mt-6 max-w-xl">
              FlocknGo is the app organisers use to run one: plan activities, message every member on WhatsApp, take
              sign-ups and collect payments, all from the same place.
            </p>
            {actions}
          </div>

          <div className="hero-b invisible">
            <p className="hero-in text-sm font-semibold tracking-[0.14em] uppercase text-brand">Let’s build your community</p>
            <h2 className="t-display text-balance mt-4">
              <RevealWords text="Bring your people together." />
            </h2>
            <p className="hero-in t-lead text-night-text/90 mt-6 max-w-xl">
              Plan the next outing, invite everyone in one go, and see who’s coming and who has paid without chasing
              anyone. You lead the way; FlocknGo keeps the group together.
            </p>
            {actions}
          </div>
        </div>
      </div>

      <div className="hero-hint invisible absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-2 pointer-events-none text-sm text-white/75" aria-hidden="true">
        <span>Scroll</span>
        <span className="fx-hint-line block w-px h-10 bg-white/60" />
      </div>
    </section>
  )
}
