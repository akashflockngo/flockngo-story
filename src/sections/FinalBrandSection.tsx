import React from 'react'
import { BRAND_CONFIG } from '../config/brand'

export const FinalBrandSection: React.FC = () => {
  return (
    <section
      id="get-started"
      className="relative flex flex-col lg:flex-row lg:min-h-[80svh] bg-night text-white overflow-hidden"
    >
      {/*
        Phones and tablets: the whole photo at its own shape, with the text underneath, so nobody round the
        fire is cropped out. Wide screens (lg): the photo fills the section and the text sits over its left side.
      */}
      <div className="relative lg:absolute lg:inset-0">
        <img
          src={BRAND_CONFIG.assets.campfire}
          srcSet={BRAND_CONFIG.assets.campfireSet}
          sizes="100vw"
          alt=""
          width={1376}
          height={768}
          loading="lazy"
          decoding="async"
          className="block w-full h-auto lg:h-full lg:object-cover lg:object-[50%_70%]"
        />
        <div className="lg:hidden absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night to-transparent" aria-hidden="true" />
      </div>
      <div
        className="hidden lg:block absolute inset-0 bg-[linear-gradient(to_right,rgba(18,17,15,0.92)_0%,rgba(18,17,15,0.7)_45%,rgba(18,17,15,0.2)_100%)]"
        aria-hidden="true"
      />

      <div className="container-site relative z-10 lg:self-center pt-6 pb-20 lg:py-24">
        <div className="max-w-xl">
          <h2 className="t-h2">Plan the next one on FlocknGo.</h2>
          <p className="t-lead text-night-text/85 mt-6">
            Open FlocknGo in your browser, or get the app for Android and iPhone. Have a question first? Message the team on
            WhatsApp.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-7">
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
