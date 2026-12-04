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
      <img
        src={BRAND_CONFIG.assets.heroTrek}
        alt=""
        width={1376}
        height={768}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-[60%_40%]"
      />
      {/* Legibility shade: darkens only where the text sits */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_top,#12110F_0%,rgba(18,17,15,0.82)_30%,rgba(18,17,15,0.15)_65%,rgba(18,17,15,0.45)_100%)]"
        aria-hidden="true"
      />

      <div className="container-site relative z-10 mt-auto pb-14 sm:pb-20 pt-32">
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
    </section>
  )
}
