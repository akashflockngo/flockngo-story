import React from 'react'
import { BRAND_CONFIG } from '../config/brand'

export const FinalBrandSection: React.FC = () => {
  return (
    <section id="get-started" className="relative min-h-[80svh] flex bg-night text-white overflow-hidden">
      <img
        src={BRAND_CONFIG.assets.campfire}
        alt=""
        width={1376}
        height={768}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-[50%_70%]"
      />
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(18,17,15,0.92)_0%,rgba(18,17,15,0.7)_45%,rgba(18,17,15,0.2)_100%)]"
        aria-hidden="true"
      />

      <div className="container-site relative z-10 self-center py-24">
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
