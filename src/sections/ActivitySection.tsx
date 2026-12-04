import React, { useRef } from 'react'
import { useReveal } from '../hooks/useReveal'
import { RevealWords } from '../components/RevealWords'

/** The activity form, grouped the way the app groups it */
const GROUPS = [
  {
    title: 'About the activity',
    rows: [
      ['Name, description and cover', 'What members see first, on the activity page and in the WhatsApp invitation.'],
      ['Public activity', 'Anyone with the link can see it, not just community members.'],
      ['Relevant links', 'Maps, booking pages or anything else people should open.'],
    ],
  },
  {
    title: 'When and who',
    rows: [
      ['Starts on, ends on, time', 'It goes straight into the community calendar.'],
      ['Most people who can join', 'Leave it empty for no limit. Once it’s full, new people join a waitlist.'],
      ['Mandatory for members', 'For things the whole community is expected to attend.'],
    ],
  },
  {
    title: 'Cost',
    rows: [
      ['Entry fee', 'Leave it empty for a free activity. Prices can be in rupees or dollars.'],
      ['Add-ons and discounts', 'Extras people can pick when they order, and discounts they can claim.'],
      ['Early-bird price', 'An amount off each entry for people who join before a date you choose.'],
      ['How you get paid', 'Online with Razorpay, or directly to you by UPI, bank transfer, QR code or cash.'],
    ],
  },
] as const

export const ActivitySection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null)
  useReveal(ref)

  return (
    <section id="activities" ref={ref} className="relative bg-night text-white py-20 sm:py-28 lg:py-36">
      <div className="container-site grid lg:grid-cols-12 gap-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 className="t-h2" data-reveal="words">
              <RevealWords text="Plan it once, properly." />
            </h2>
            <p className="t-lead text-night-text/85 mt-6" data-reveal>
              An activity on FlocknGo carries everything people need to decide and to turn up: when, where, how many,
              and what it costs.
            </p>
            <p className="mt-6 text-night-muted leading-relaxed" data-reveal data-reveal-delay="0.1">
              Save it as a draft until it’s ready; a draft is only visible to you. Once it’s live, members are told
              whenever you change it.
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 lg:col-start-5 space-y-14">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <h3 className="text-sm font-semibold text-brand" data-reveal>
                {g.title}
              </h3>
              <dl className="mt-3 border-t border-night-line" data-reveal="stagger">
                {g.rows.map(([k, v]) => (
                  <div key={k} className="grid md:grid-cols-[15rem_1fr] gap-x-8 gap-y-1 py-5 border-b border-night-line">
                    <dt className="text-lg font-semibold tracking-[-0.01em]">{k}</dt>
                    <dd className="text-night-text/80 leading-relaxed">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
