import React, { useRef } from 'react'
import { BRAND_CONFIG } from '../config/brand'
import { BackdropPhoto } from '../components/BackdropPhoto'
import { useReveal } from '../hooks/useReveal'
import { RevealWords } from '../components/RevealWords'

export const FinalBrandSection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null)
  useReveal(ref)

  return (
    <section
      id="get-started"
      ref={ref}
      className="relative flex flex-col min-h-[100svh] lg:min-h-[80svh] lg:justify-center bg-night text-white overflow-hidden"
    >
      {/* The photo fills the section on every screen; phones and tablets get a crop centred on the fire */}
      {/* Drifts a little against the mouse or the tilt of the phone, drawn slightly larger so no edge shows */}
      <div className="absolute inset-0 depth [--depth:-14px] scale-[1.05]">
        <BackdropPhoto
          src={BRAND_CONFIG.assets.campfire}
          photo={BRAND_CONFIG.assets.campfirePhoto}
          className="object-[50%_100%] lg:object-[50%_70%]"
        />
      </div>
      {/*
        Legibility shade. Phones and tablets: the text sits in the night sky at the top, the group stays clear below.
        Wide screens: the text sits over the left side.
      */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(18,17,15,0.85)_0%,rgba(18,17,15,0.55)_40%,rgba(18,17,15,0)_62%,rgba(18,17,15,0.35)_100%)] lg:bg-[linear-gradient(to_right,rgba(18,17,15,0.92)_0%,rgba(18,17,15,0.7)_45%,rgba(18,17,15,0.2)_100%)]"
        aria-hidden="true"
      />

      <div className="container-site relative z-10 pt-20 pb-16 sm:pt-24 lg:py-24">
        <div className="max-w-xl">
          <h2 className="t-h2" data-reveal="words">
            <RevealWords text="Plan the next one on FlocknGo." />
          </h2>
          <p className="t-lead text-night-text/85 mt-6" data-reveal>
            Open FlocknGo in your browser, or get the app for Android and iPhone. Have a question first? Message the team on
            WhatsApp.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-7" data-reveal data-reveal-delay="0.15">
            <a href={BRAND_CONFIG.primaryCtaUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Start your community
            </a>
            <a
              href={BRAND_CONFIG.links.whatsappSupport}
              target="_blank"
              rel="noopener noreferrer"
              className="link-under text-white/90 hover:text-white self-start sm:self-auto"
            >
              Message us on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
