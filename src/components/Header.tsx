import React, { useState, useEffect, useRef } from 'react'
import { Menu, X } from 'lucide-react'
import { BRAND_CONFIG } from '../config/brand'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'

const SECTION_IDS = BRAND_CONFIG.navigation.map((n) => n.id)

export const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('')
  const lastScrollYRef = useRef(0)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useBodyScrollLock(mobileMenuOpen)

  // Mobile menu is a modal dialog: move focus into it, keep Tab inside it, and give focus back on close
  useEffect(() => {
    if (!mobileMenuOpen) return
    const menu = menuRef.current
    const button = menuButtonRef.current
    const focusables = () => Array.from(menu?.querySelectorAll<HTMLElement>('a[href], button') ?? [])
    focusables()[0]?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const items = focusables()
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      // The menu's links are gone once it closes, so focus would drop to <body>: return it to the toggle
      const active = document.activeElement
      if (!active || active === document.body || menu?.contains(active)) button?.focus({ preventScroll: true })
    }
  }, [mobileMenuOpen])

  useEffect(() => {
    let ticking = false
    lastScrollYRef.current = window.scrollY

    const checkActiveSection = () => {
      const vh = window.innerHeight
      let found = ''
      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_IDS[i])
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= vh * 0.45 && rect.bottom >= vh * 0.15) {
          found = SECTION_IDS[i]
          break
        }
      }
      setActiveSection(found)
    }

    const handleScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const y = window.scrollY
        const diff = y - lastScrollYRef.current
        setIsScrolled(y > 30)

        // Always visible over the hero; past it, hide while reading down and return on scroll up
        const hero = document.getElementById('story')
        const heroBottom = hero ? hero.offsetTop + hero.offsetHeight - 80 : 400
        if (mobileMenuOpen || y <= heroBottom) setIsVisible(true)
        else if (diff > 8) setIsVisible(false)
        else if (diff < -8) setIsVisible(true)

        lastScrollYRef.current = y
        checkActiveSection()
        ticking = false
      })
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', checkActiveSection, { passive: true })
    window.addEventListener('keydown', handleKeyDown)
    checkActiveSection()
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', checkActiveSection)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileMenuOpen])

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return
    const target = document.getElementById(href.slice(1))
    if (!target) return
    e.preventDefault()
    setMobileMenuOpen(false)
    setIsVisible(true)
    target.scrollIntoView({ behavior: 'smooth' })
    window.history.pushState(null, '', href)
  }

  const solid = isScrolled || mobileMenuOpen

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[transform,background-color] duration-300 ${
        isVisible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
      } ${solid ? 'bg-night/95 border-b border-night-line backdrop-blur' : 'bg-gradient-to-b from-black/55 to-transparent'}`}
    >
      <div className="container-site">
        <div className="flex h-16 sm:h-[4.5rem] items-center justify-between gap-6">
          <a
            href="#story"
            onClick={(e) => handleNavClick(e, '#story')}
            className="flex items-center shrink-0 rounded-md"
            aria-label="FlocknGo, back to top"
          >
            <img
              src={BRAND_CONFIG.assets.logo}
              alt="FlocknGo"
              width={720}
              height={352}
              fetchPriority="high"
              decoding="async"
              className="h-9 sm:h-11 w-auto"
            />
          </a>

          <nav aria-label="Main" className={`hidden lg:flex items-center gap-7 text-sm ${solid ? 'text-night-muted' : 'text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.45)]'}`}>
            {BRAND_CONFIG.navigation.map((item) => {
              const isActive = activeSection === item.id
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`py-1 transition-colors rounded-sm ${
                    isActive ? 'text-white underline decoration-brand decoration-2 underline-offset-[10px]' : 'hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>

          <div className="hidden lg:block">
            <a href={BRAND_CONFIG.primaryCtaUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              Open FlocknGo
            </a>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden -mr-2 p-2 rounded-lg text-white hover:bg-white/10 touch-manipulation"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <>
          <div className="lg:hidden fixed inset-0 top-16 z-40 bg-black/50" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />
          <div
            id="mobile-navigation"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="lg:hidden fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-night border-b border-night-line"
          >
            <nav aria-label="Main" className="container-site py-4">
              <ul className="divide-y divide-night-line">
                {BRAND_CONFIG.navigation.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href)}
                      aria-current={activeSection === item.id ? 'true' : undefined}
                      className={`block py-3.5 text-lg ${activeSection === item.id ? 'text-brand' : 'text-night-text'}`}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={BRAND_CONFIG.primaryCtaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary w-full mt-5 mb-2"
              >
                Open FlocknGo
              </a>
            </nav>
          </div>
        </>
      )}
    </header>
  )
}
