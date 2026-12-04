import React, { useEffect, useRef } from 'react'
import { gsap } from '../config/gsap'
import { RevealWords } from '../components/RevealWords'
import { BRAND_CONFIG } from '../config/brand'
import { BackdropPhoto } from '../components/BackdropPhoto'

export const HeroSection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null)

  // On load: the headline rises word by word, then the copy and buttons follow. Nothing moves with reduced motion.
  useEffect(() => {
    const section = ref.current
    if (!section) return
    const mm = gsap.matchMedia(section)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap
        .timeline({ delay: 0.15 })
        .from(section.querySelectorAll('.rw'), { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.06 })
        .from(section.querySelectorAll('.hero-in'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12 }, 0.45)
    })
    return () => mm.revert()
  }, [])

  const scrollToFilm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    document.getElementById('film')?.scrollIntoView({ behavior: 'smooth' })
    window.history.pushState(null, '', '#film')
  }

  return (
    <section id="story" ref={ref} className="relative min-h-[100svh] flex flex-col bg-night text-white overflow-hidden">
      {/* The photo fills the section on every screen; phones and tablets get a crop centred on the group */}
      <BackdropPhoto
        src={BRAND_CONFIG.assets.heroTrek}
        photo={BRAND_CONFIG.assets.heroTrekPhoto}
        priority
        className="object-[50%_100%] lg:object-[60%_40%]"
      />
      {/*
        Legibility shade. Phones and tablets: the text sits in the sky at the top, so the shade is darkest there and
        the group below stays clear. Wide screens: the text sits at the bottom left, over a shade rising from below.
      */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(18,17,15,0.88)_0%,rgba(18,17,15,0.62)_42%,rgba(18,17,15,0.05)_68%,rgba(18,17,15,0.55)_100%)] lg:bg-[linear-gradient(to_top,#12110F_0%,rgba(18,17,15,0.82)_30%,rgba(18,17,15,0.15)_65%,rgba(18,17,15,0.45)_100%)]"
        aria-hidden="true"
      />

      <div className="container-site relative z-10 pt-24 pb-14 sm:pt-28 sm:pb-20 lg:mt-auto lg:pt-32">
        <div className="max-w-3xl">
          <h1 className="t-display text-balance">
            <RevealWords text="Every community has a story." />
          </h1>
          <p className="hero-in t-lead text-night-text/90 mt-6 max-w-xl">
            FlocknGo is the app organisers use to run one: plan activities, message every member on WhatsApp, take
            sign-ups and collect payments, all from the same place.
          </p>
          <div className="hero-in mt-9 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-7">
            <a href={BRAND_CONFIG.primaryCtaUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Start your community
            </a>
            <a href="#film" onClick={scrollToFilm} className="link-under text-white/90 hover:text-white self-start sm:self-auto">
              See how it works
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
