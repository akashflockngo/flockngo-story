import React from 'react'
import { BRAND_CONFIG } from '../config/brand'

const CURRENT_YEAR = new Date().getFullYear()

const linkCls = 'hover:text-white transition-colors rounded-sm'

export const Footer: React.FC = () => {
  const { links } = BRAND_CONFIG
  return (
    <footer className="bg-night text-night-muted border-t border-night-line">
      <div className="container-site py-14 sm:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <a href="#story" className="inline-block rounded-sm" aria-label="FlocknGo, back to top">
              <img src={BRAND_CONFIG.assets.logo} alt="FlocknGo" width={720} height={352} loading="lazy" decoding="async" className="h-10 w-auto" />
            </a>
            <p className="mt-5 max-w-sm leading-relaxed">
              FlocknGo helps organisers run communities and their activities, from the first invitation to the photos
              afterwards.
            </p>
          </div>

          <nav aria-label="Product" className="md:col-span-3">
            <h2 className="text-sm font-semibold text-white">Product</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li><a className={linkCls} href={BRAND_CONFIG.primaryCtaUrl} target="_blank" rel="noopener noreferrer">FlocknGo web app</a></li>
              <li><a className={linkCls} href={links.eventsHub} target="_blank" rel="noopener noreferrer">Events</a></li>
              <li><a className={linkCls} href={links.officialSite} target="_blank" rel="noopener noreferrer">flockngo.com</a></li>
              <li><a className={linkCls} href={links.googlePlay} target="_blank" rel="noopener noreferrer">Get it on Google Play</a></li>
              <li><a className={linkCls} href={links.appStore} target="_blank" rel="noopener noreferrer">Download on the App Store</a></li>
            </ul>
          </nav>

          <nav aria-label="Contact" className="md:col-span-4">
            <h2 className="text-sm font-semibold text-white">Talk to us</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li><a className={linkCls} href={links.whatsappSupport} target="_blank" rel="noopener noreferrer">WhatsApp {links.whatsappNumber}</a></li>
              <li><a className={linkCls} href={links.linkedIn} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            </ul>
          </nav>
        </div>

        <div className="mt-14 pt-8 border-t border-night-line flex flex-col sm:flex-row gap-3 justify-between text-xs">
          <p>© {CURRENT_YEAR} FlocknGo. All rights reserved.</p>
          <p>{BRAND_CONFIG.signOff}</p>
        </div>
      </div>
    </footer>
  )
}
