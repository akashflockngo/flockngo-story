import React, { useRef } from 'react'
import { gsap } from '../config/gsap'
import { useReveal } from '../hooks/useReveal'
import { RevealWords } from '../components/RevealWords'

/** FlocknGo's WhatsApp messages, in the format the app sends them (names are an example) */
const MESSAGES = [
  {
    time: '9:30',
    body: ['Hi Asha, this is to confirm that you’ve been added to Weekend Trekkers by Rohan.', 'You can view the details in your FlocknGo account.'],
  },
  {
    time: '9:36',
    body: [
      'Hello Asha,',
      'Activity “Sunrise Trek” has been created for your flock Weekend Trekkers by Rohan.',
      'You may open the FlocknGo app to view the details and status.',
    ],
    cta: 'Join/View activity',
  },
  {
    time: '18:05',
    body: [
      'Hi Asha,',
      'An announcement has been published for Sunrise Trek by Weekend Trekkers.',
      'Subject: Reporting time',
      'Message: Meet at the base at 5:30 AM.',
    ],
    cta: 'View Activity',
  },
]

const WHEN = [
  ['Someone is added to a community', 'They get a note saying who added them and where to find it.'],
  ['An activity is created', 'Everyone in the community gets the invitation with a link to join or view it.'],
  ['An organiser posts an announcement', 'It reaches each member directly, with a link back to the activity.'],
]

export const WhatsAppSection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null)
  useReveal(ref, (section) => {
    // The messages arrive one at a time, the way they land in a real chat
    const list = section.querySelector('.wa-list')
    gsap.from(section.querySelectorAll('.wa-msg'), {
      y: 18,
      scale: 0.88,
      autoAlpha: 0,
      transformOrigin: '0% 100%',
      duration: 0.6,
      ease: 'back.out(1.7)',
      stagger: 0.45,
      delay: 0.3,
      scrollTrigger: { trigger: list, start: 'top 80%', once: true },
    })
  })

  return (
    <section id="whatsapp" ref={ref} className="relative bg-paper text-ink py-20 sm:py-28 lg:py-36">
      <div className="container-site grid lg:grid-cols-12 gap-14 lg:gap-12 items-center">
        {/* The chat, as a member sees it */}
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="depth-tilt [--tilt:5deg]">
            <div data-reveal className="mx-auto max-w-[26rem] rounded-[1.75rem] overflow-hidden bg-wa-bg text-wa-text shadow-[0_30px_60px_-30px_rgba(25,23,20,0.6)]">
              <div className="flex items-center gap-3 px-5 py-4 bg-wa-head">
                <img src="/favicon.png" alt="" className="w-9 h-9 rounded-full bg-white p-1 object-contain" width={36} height={36} />
                <div className="leading-tight">
                  <p className="font-semibold">FlocknGo</p>
                  <p className="text-xs text-wa-meta">Business account</p>
                </div>
              </div>
              <ol className="wa-list px-4 py-5 space-y-3" aria-label="Example messages from FlocknGo">
                {MESSAGES.map((m) => (
                  <li key={m.time} className="wa-msg max-w-[88%] rounded-lg rounded-tl-sm bg-wa-bubble">
                    <div className="px-3.5 pt-2.5 pb-1.5 text-[0.9rem] leading-relaxed">
                      {m.body.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                      <p className="text-right text-[0.7rem] text-wa-meta mt-0.5">{m.time}</p>
                    </div>
                    {m.cta && (
                      <p className="border-t border-white/10 py-2 text-center text-sm font-semibold text-wa-link">{m.cta}</p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 order-1 lg:order-2">
          <h2 className="t-h2" data-reveal="words">
            <RevealWords text="Updates go where members already read." />
          </h2>
          <p className="t-lead text-ink-soft mt-6 max-w-xl" data-reveal>
            Group chats move fast and the important message scrolls away. FlocknGo sends each member a direct WhatsApp
            message instead, and every message links to the right page in the app.
          </p>

          <h3 className="mt-12 font-semibold" data-reveal>When FlocknGo sends a message</h3>
          <dl className="mt-3 border-t border-line" data-reveal="stagger">
            {WHEN.map(([k, v]) => (
              <div key={k} className="py-4 border-b border-line">
                <dt className="font-medium">{k}</dt>
                <dd className="text-muted mt-1 leading-relaxed">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-8 text-xs text-muted max-w-md leading-relaxed" data-reveal>
            WhatsApp is a trademark of WhatsApp LLC. FlocknGo is an independent product and is not made or endorsed by
            WhatsApp.
          </p>
        </div>
      </div>
    </section>
  )
}
