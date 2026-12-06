import React, { useEffect, useRef } from 'react'
import { BRAND_CONFIG } from '../config/brand'
import { paintScreen, STAGES, SCREEN_W, SCREEN_H, type Assets } from '../three/screens'
import { gsap } from '../config/gsap'
import { useReveal, REVEAL_START } from '../hooks/useReveal'
import { RevealWords } from '../components/RevealWords'

/** What a community page holds, in the app's own words */
const PARTS = [
  { name: 'Updates', text: 'Announcements from the organisers, in one feed instead of scattered through a chat.' },
  { name: 'Polls', text: 'Ask the community a question and see every answer in one place.' },
  { name: 'Gallery', text: 'Photos and videos from past activities, shared by the people who were there.' },
  { name: 'Files', text: 'Route maps, forms and anything else members need to keep.' },
  { name: 'Activities and calendar', text: 'Everything planned, with each member’s Yes or Maybe.' },
]

// The community page is the film's "community" screen; `scroll` picks how far down the page we look
const COMMUNITY = STAGES.findIndex((s) => s.id === 'community')
const pageAt = (scroll: number) => {
  const from = STAGES[COMMUNITY].from
  const to = STAGES[COMMUNITY + 1].from
  // stay just short of the next stage so the brand screen never blends in
  return from + (to - from - 0.013) * scroll
}

/** One still of the community page, drawn by the same code as the film so the two always match */
const CommunityScreen: React.FC<{ scroll: number; label: string }> = ({ scroll, label }) => {
  const ref = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const assets: Assets = { logo: null }
    const draw = () => {
      ctx.clearRect(0, 0, SCREEN_W, SCREEN_H)
      paintScreen(ctx, pageAt(scroll), assets, 0)
    }
    let cancelled = false
    const img = new Image()
    img.onload = () => {
      if (cancelled) return
      assets.logo = img
      draw()
    }
    img.src = BRAND_CONFIG.assets.logo
    // Fonts change text widths: draw again once they have loaded
    document.fonts?.ready.then(() => !cancelled && draw())
    draw()
    return () => {
      cancelled = true
    }
  }, [scroll])

  return (
    // Leans toward the mouse, or with the tilt of the phone
    <div className="device depth-tilt [--tilt:8deg]">
      <canvas ref={ref} width={SCREEN_W} height={SCREEN_H} role="img" aria-label={label} className="block w-full h-auto rounded-[1.8rem]" />
    </div>
  )
}

export const CommunitySection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null)
  useReveal(ref, (section) => {
    // The two phones rise in, tilted slightly, the second just after the first
    const phones = section.querySelectorAll('.cm-phone')
    gsap.from(phones, {
      y: 90,
      rotation: (i) => (i ? 5 : -5),
      autoAlpha: 0,
      duration: 1.2,
      ease: 'power3.out',
      stagger: 0.18,
      scrollTrigger: { trigger: phones[0], start: REVEAL_START, once: true },
    })
    // Then, while the section scrolls by, the lower phone drifts against the upper one
    gsap.fromTo(
      section.querySelector('.cm-drift'),
      { y: 40 },
      { y: -40, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } },
    )
  })

  return (
    <section id="community" ref={ref} className="relative bg-paper text-ink py-20 sm:py-28 lg:py-36 overflow-hidden">
      <div className="container-site">
        <div className="grid lg:grid-cols-12 gap-14 lg:gap-10 items-center">
          <div className="lg:col-span-6 xl:col-span-5">
            <h2 className="t-h2" data-reveal="words">
              <RevealWords text="A home page for your community." />
            </h2>
            <p className="t-lead text-ink-soft mt-6 max-w-lg" data-reveal>
              Every community on FlocknGo has its own page. Members open it to see what’s coming up, read the latest
              update and find the photos from the last outing.
            </p>

            <dl className="mt-10 border-t border-line" data-reveal="stagger">
              {PARTS.map((p) => (
                <div key={p.name} className="grid sm:grid-cols-[11rem_1fr] gap-x-6 gap-y-1 py-4 border-b border-line">
                  <dt className="font-semibold">{p.name}</dt>
                  <dd className="text-muted leading-relaxed">{p.text}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-8 text-muted leading-relaxed max-w-lg" data-reveal>
              Setting one up takes a cover photo, a name, a location and a few interests. Make it public and anyone can
              find it and ask to join; an admin approves or declines. Keep it private and only the people you add get in.
            </p>
          </div>

          <figure className="lg:col-span-6 xl:col-span-6 xl:col-start-7">
            <div className="grid grid-cols-2 items-start gap-4 sm:gap-6 max-w-[32rem] mx-auto">
              <div className="cm-phone">
              <CommunityScreen
                scroll={0}
                label="The Weekend Trekkers community page: cover, interests, name, description, member count, location and links."
              />
              </div>
              <div className="mt-12 sm:mt-20 cm-drift">
                <div className="cm-phone">
                <CommunityScreen
                  scroll={0.62}
                  label="Further down the same page: the members with their roles, the gallery, and the calendar with the Sunrise Trek."
                />
                </div>
              </div>
            </div>
            <figcaption className="mt-6 text-sm text-muted text-center max-w-[32rem] mx-auto" data-reveal>
              The top of a community page, and further down: members, gallery and calendar. Sample community.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
