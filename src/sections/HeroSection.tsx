import React from 'react'
import { BRAND_CONFIG } from '../config/brand'

export const HeroSection: React.FC = () => {
  const scrollToFilm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    document.getElementById('film')?.scrollIntoView({ behavior: 'smooth' })
    window.history.pushState(null, '', '#film')
  }

  return (
    <section id="story" className="relative min-h-[100svh] flex flex-col bg-night text-white overflow-hidden">
      {/*
        Phones and tablets: the photo is landscape and the screen is portrait, so covering the screen would crop
        most of the group. Show the whole photo instead, over a blurred, darkened copy of it that fills the screen.
        Wide screens (lg): the photo fills the section and the text sits over it.
      */}
      <img
        src={BRAND_CONFIG.assets.heroTrek}
        srcSet={BRAND_CONFIG.assets.heroTrekSet}
        sizes="100vw"
        alt=""
        aria-hidden="true"
        width={1376}
        height={768}
        decoding="async"
        className="lg:hidden absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-45"
      />
      <div className="lg:hidden absolute inset-0 bg-night/55" aria-hidden="true" />

      {/* Phones: photo and text stay together, centred on the screen. Wide screens: text sits at the bottom */}
      <div className="relative z-[1] my-auto pt-16 lg:static lg:z-auto lg:mt-auto lg:mb-0 lg:pt-0">
        <div className="lg:absolute lg:inset-0">
          <img
            src={BRAND_CONFIG.assets.heroTrek}
            srcSet={BRAND_CONFIG.assets.heroTrekSet}
            sizes="100vw"
            alt=""
            width={1376}
            height={768}
            fetchPriority="high"
            decoding="async"
            className="block w-full h-auto [mask-image:linear-gradient(to_bottom,black_86%,transparent)] lg:[mask-image:none] lg:h-full lg:object-cover lg:object-[60%_40%]"
          />
        </div>
        {/* Wide screens: legibility shade where the text sits over the photo */}
        <div
          className="hidden lg:block absolute inset-0 bg-[linear-gradient(to_top,#12110F_0%,rgba(18,17,15,0.82)_30%,rgba(18,17,15,0.15)_65%,rgba(18,17,15,0.45)_100%)]"
          aria-hidden="true"
        />

        <div className="container-site relative z-10 pt-8 pb-14 sm:pb-20 lg:pt-32">
          <div className="max-w-3xl">
            <h1 className="t-display text-balance">Every community has a story.</h1>
            <p className="t-lead text-night-text/90 mt-6 max-w-xl">
              FlocknGo is the app organisers use to run one: plan activities, message every member on WhatsApp, take
              sign-ups and collect payments, all from the same place.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-7">
              <a href={BRAND_CONFIG.primaryCtaUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Start your community
              </a>
              <a href="#film" onClick={scrollToFilm} className="link-under text-white/90 hover:text-white self-start sm:self-auto">
                See how it works
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
