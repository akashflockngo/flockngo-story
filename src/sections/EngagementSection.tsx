import React, { useRef } from 'react'
import { BRAND_CONFIG } from '../config/brand'
import { gsap } from '../config/gsap'
import { useReveal, REVEAL_START } from '../hooks/useReveal'
import { RevealWords } from '../components/RevealWords'

/** Tools inside every activity, described the way the app describes them */
const BEFORE = [
  ['Updates', 'Announcements for everyone going. Each one is also sent to members on WhatsApp.'],
  ['Polls', 'Settle the questions a group chat argues about, from the date to the breakfast stop.'],
  ['Files', 'Route maps, forms and lists stay with the activity.'],
  ['Attendance', 'On the day, tap a member to check them in.'],
] as const

const AFTER = [
  ['Album', 'Photos and videos from the day, in one place for everyone who went.'],
  ['Expenses', 'What came in, what was spent and what is left. Only organisers can see it.'],
  ['Ratings', 'Once it’s complete, members rate the activity and its organisers.'],
  ['Summary', 'Write up how it went, add pictures and share it with the people who took part.'],
] as const

const List: React.FC<{ title: string; items: ReadonlyArray<readonly [string, string]> }> = ({ title, items }) => (
  <div>
    <h3 className="text-sm font-semibold text-link" data-reveal>
      {title}
    </h3>
    <dl className="mt-3 border-t border-line" data-reveal="stagger">
      {items.map(([k, v]) => (
        <div key={k} className="py-4 border-b border-line">
          <dt className="font-semibold">{k}</dt>
          <dd className="text-muted mt-1 leading-relaxed">{v}</dd>
        </div>
      ))}
    </dl>
  </div>
)

export const EngagementSection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null)
  useReveal(ref, (section) => {
    const frame = section.querySelector('.eg-frame')
    const photo = section.querySelector('.eg-photo')
    // The photo opens upward like a curtain, settling from a slight zoom
    gsap
      .timeline({ scrollTrigger: { trigger: frame, start: REVEAL_START, once: true } })
      .fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut' })
      .from(photo, { scale: 1.25, duration: 1.8, ease: 'power3.out' }, 0)
    // then drifts a little as the section scrolls past
    gsap.fromTo(
      photo,
      { yPercent: -4 },
      { yPercent: 4, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } },
    )
  })

  return (
    <section id="engagement" ref={ref} className="relative bg-paper text-ink">
      <div className="grid lg:grid-cols-2">
        <div className="eg-frame relative overflow-hidden min-h-[22rem] sm:min-h-[28rem] lg:min-h-full">
          <div className="absolute inset-0 depth [--depth:-12px] scale-[1.06]">
            <img
              src={BRAND_CONFIG.assets.memories}
              alt="A group of friends raising cups on a mountain top at sunset"
              width={1200}
              height={896}
              loading="lazy"
              decoding="async"
              className="eg-photo absolute inset-x-0 -top-[4%] w-full h-[108%] object-cover"
            />
          </div>
        </div>

        <div className="px-5 sm:px-8 lg:px-16 xl:px-20 py-20 sm:py-24 lg:py-32">
          <div className="max-w-xl">
            <h2 className="t-h2" data-reveal="words">
              <RevealWords text="The activity doesn’t end at sign-up." />
            </h2>
            <p className="t-lead text-ink-soft mt-6" data-reveal>
              Before the day, on the day and after it, everything about an activity stays on its page: for organisers
              and for everyone who joined.
            </p>
            <div className="mt-12 grid sm:grid-cols-2 gap-10 sm:gap-8">
              <List title="Before and on the day" items={BEFORE} />
              <List title="After it’s over" items={AFTER} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
