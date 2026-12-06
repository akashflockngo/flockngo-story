import React, { useRef } from 'react'
import { gsap } from '../config/gsap'
import { useReveal, REVEAL_START } from '../hooks/useReveal'
import { RevealWords } from '../components/RevealWords'

const AMOUNT = 1200
const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`

/** Order statuses as the app labels them */
const STATUSES = [
  { label: 'Not paid', tone: 'text-[#83776A] bg-[#F3E7DC]', text: 'The order is in, the money isn’t yet. The member can pay from the order page.' },
  { label: 'Payment being checked', tone: 'text-[#9A5B00] bg-[#FFF1D6]', text: 'They paid you directly and sent the details. An organiser accepts or rejects it.' },
  { label: 'Paid', tone: 'text-success bg-[#EAF6E7]', text: 'Paid online through Razorpay, or accepted by an organiser.' },
  { label: 'Payment rejected', tone: 'text-danger bg-[#FDECEA]', text: 'The payment didn’t check out, and the member is asked to pay again.' },
]

export const PaymentsSection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null)
  useReveal(ref, (section) => {
    const card = section.querySelector('.pay-card')
    const amounts = section.querySelectorAll<HTMLElement>('.pay-amt')
    const counter = { n: 0 }
    // The order card lifts in, its amounts count up to the total, then the Pay button nudges once
    gsap
      .timeline({ scrollTrigger: { trigger: card, start: REVEAL_START, once: true } })
      .from(card, { y: 70, rotation: -2.5, autoAlpha: 0, duration: 1.1, ease: 'power3.out' })
      .to(counter, {
        n: AMOUNT,
        duration: 1.1,
        ease: 'power2.out',
        onUpdate: () => amounts.forEach((el) => (el.textContent = rupees(counter.n))),
        // the final text is exactly what React rendered, so React and the DOM agree again
        onComplete: () => amounts.forEach((el) => (el.textContent = rupees(AMOUNT))),
      }, 0.35)
      .to(section.querySelector('.pay-btn'), { scale: 1.05, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 }, '>-0.1')
  })

  return (
    <section id="payments" ref={ref} className="relative bg-night text-white py-20 sm:py-28 lg:py-36">
      <div className="container-site">
        <div className="grid lg:grid-cols-12 gap-14 lg:gap-12 items-start">
          <div className="lg:col-span-6">
            <h2 className="t-h2" data-reveal="words">
              <RevealWords text="Know who has paid without asking." />
            </h2>
            <p className="t-lead text-night-text/85 mt-6 max-w-xl" data-reveal>
              Members pay when they join. Every order shows its status, so the list of who’s coming and who has paid is
              the same list.
            </p>

            <div className="mt-12 grid sm:grid-cols-2 gap-x-10 gap-y-10" data-reveal="stagger">
              <div>
                <h3 className="t-h3">Online, through Razorpay</h3>
                <p className="mt-2 text-night-text/80 leading-relaxed">
                  Members pay by UPI, card or net banking. The money goes to the bank account you set up, and the order
                  is marked Paid as soon as the payment is confirmed.
                </p>
              </div>
              <div>
                <h3 className="t-h3">Or straight to you</h3>
                <p className="mt-2 text-night-text/80 leading-relaxed">
                  Share a UPI ID, bank details or a QR code, or take cash. Members tell FlocknGo how and when they paid,
                  add a screenshot, and you accept or reject it.
                </p>
              </div>
              <div className="sm:col-span-2">
                <h3 className="t-h3">Paying for friends</h3>
                <p className="mt-2 text-night-text/80 leading-relaxed max-w-xl">
                  One person can pay for others in the same order, from the community or not. Each of them gets their
                  own entry in the activity.
                </p>
              </div>
            </div>
          </div>

          {/* The order summary, as it looks in the app */}
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="depth-tilt [--tilt:5deg]">
              <div
                className="pay-card rounded-3xl bg-paper text-ink p-6 sm:p-8 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]"
                role="img"
                aria-label="Order summary in the FlocknGo app: Sunrise Trek, entry times one, 1,200 rupees, total 1,200 rupees, and a button to pay 1,200 rupees."
              >
                <p className="text-sm text-muted">Weekend Trekkers</p>
                <p className="text-2xl font-bold tracking-[-0.02em] mt-1">Sunrise Trek</p>
                <p className="mt-6 text-lg font-bold">Order summary</p>
                <div className="mt-3 flex justify-between text-[0.95rem]">
                  <span>Entry × 1</span>
                  <span className="pay-amt tabular-nums">{rupees(AMOUNT)}</span>
                </div>
                <div className="mt-2 flex justify-between text-[0.95rem] text-muted">
                  <span>Early bird discount</span>
                  <span>None</span>
                </div>
                <div className="mt-4 pt-4 border-t border-line flex justify-between font-bold">
                  <span>Total</span>
                  <span className="pay-amt tabular-nums">{rupees(AMOUNT)}</span>
                </div>
                <div className="pay-btn mt-7 rounded-xl bg-brand text-white text-center font-semibold py-3.5">
                  Pay <span className="pay-amt tabular-nums">{rupees(AMOUNT)}</span>
                </div>
                <p className="mt-3 text-center text-xs text-muted">UPI, card or net banking, through Razorpay</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-night-muted" data-reveal data-reveal-delay="0.4">Example order. The amounts are made up.</p>
          </div>
        </div>

        <div className="mt-20 lg:mt-28">
          <h3 className="t-h3" data-reveal>
            What each order status means
          </h3>
          <dl className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 border-t border-night-line" data-reveal="stagger">
            {STATUSES.map((s) => (
              <div key={s.label} className="py-6 pr-6 border-b border-night-line lg:border-b-0">
                <dt>
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s.tone}`}>{s.label}</span>
                </dt>
                <dd className="mt-3 text-night-text/80 leading-relaxed">{s.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
