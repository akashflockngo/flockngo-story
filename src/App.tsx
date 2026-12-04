import React, { useEffect } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { HeroSection } from './sections/HeroSection'
import { FilmSection } from './sections/FilmSection'
import { ChaosToClarity } from './sections/ChaosToClarity'
import { useCinematicFX } from './hooks/useCinematicFX'
import { CommunitySection } from './sections/CommunitySection'
import { ActivitySection } from './sections/ActivitySection'
import { WhatsAppSection } from './sections/WhatsAppSection'
import { PaymentsSection } from './sections/PaymentsSection'
import { EngagementSection } from './sections/EngagementSection'
import { FinalBrandSection } from './sections/FinalBrandSection'
import { ScrollTrigger } from './config/gsap'

export const App: React.FC = () => {
  useCinematicFX()

  useEffect(() => {
    // Pinned chapters measure the page once everything has mounted. ScrollTrigger handles
    // resizes itself, so there is no resize listener here.
    const timer = setTimeout(() => ScrollTrigger.refresh(), 150)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-night text-ink relative">
      <div id="fx-progress" aria-hidden="true" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:bg-white focus:text-ink focus:px-4 focus:py-2 focus:rounded-lg"
      >
        Skip to content
      </a>
      <Header />

      <main id="main" className="flex-1 relative z-10">
        <HeroSection />
        <FilmSection />
        <ChaosToClarity />
        <CommunitySection />
        <ActivitySection />
        <WhatsAppSection />
        <PaymentsSection />
        <EngagementSection />
        <FinalBrandSection />
      </main>

      <Footer />
    </div>
  )
}

export default App
