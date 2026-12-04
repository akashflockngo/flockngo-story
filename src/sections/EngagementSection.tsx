import React from 'react'
import { BRAND_CONFIG } from '../config/brand'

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
    <h3 className="text-sm font-semibold text-link">{title}</h3>
    <dl className="mt-3 border-t border-line">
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
  return (
    <section id="engagement" className="relative bg-paper text-ink">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-[22rem] sm:min-h-[28rem] lg:min-h-full">
          <img
            src={BRAND_CONFIG.assets.memories}
            alt="A group of friends raising cups on a mountain top at sunset"
            width={1200}
            height={896}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        <div className="px-5 sm:px-8 lg:px-16 xl:px-20 py-20 sm:py-24 lg:py-32">
          <div className="max-w-xl">
            <h2 className="t-h2">The activity doesn’t end at sign-up.</h2>
            <p className="t-lead text-ink-soft mt-6">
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
