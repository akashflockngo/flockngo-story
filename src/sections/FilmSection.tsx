import React, { useRef, useEffect, useSyncExternalStore } from 'react'
import { BRAND_CONFIG } from '../config/brand'
import { gsap, ScrollTrigger } from '../config/gsap'
import type { FilmWorld } from '../three/filmWorld'

const mq = (query: string) => ({
  subscribe: (cb: () => void) => {
    if (typeof window === 'undefined') return () => {}
    const m = window.matchMedia(query)
    m.addEventListener('change', cb)
    return () => m.removeEventListener('change', cb)
  },
  get: () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false),
})
const desktopMq = mq('(min-width: 768px)')
const reducedMq = mq('(prefers-reduced-motion: reduce)')

/** Chapters of the film. `at` is where the rail jumps to; `from` matches the screen timeline in three/screens.ts */
const CHAPTERS = [
  { name: 'Sign in', from: 0, at: 0.09 },
  { name: 'Create a community', from: 0.17, at: 0.23 },
  { name: 'Plan an activity', from: 0.29, at: 0.34 },
  { name: 'Invite on WhatsApp', from: 0.4, at: 0.47 },
  { name: 'Join and pay', from: 0.52, at: 0.63 },
  { name: 'Payment confirmed', from: 0.725, at: 0.75 },
  { name: 'All the details', from: 0.775, at: 0.81 },
  { name: 'The community', from: 0.855, at: 0.89 },
]

/** Where the payment toast shows (while the app confirms the payment and redirects) */
const TOAST_WINDOW = [0.728, 0.765] as const

/** Story text beside the phone. `win` = [fade in, fade out] in scroll progress. */
const BEATS = [
  {
    who: 'Rohan, organiser',
    title: 'Start with a phone number.',
    text: 'Sign in with an OTP or with Google. Home shows what needs you and the communities you run.',
    side: 'left',
    win: [0.055, 0.112],
  },
  {
    who: 'Rohan, organiser',
    title: 'Set up the community.',
    text: 'A cover, a name and a location, a few interests, and whether people can find it and ask to join.',
    side: 'right',
    win: [0.18, 0.27],
  },
  {
    who: 'Rohan, organiser',
    title: 'Schedule the next outing.',
    text: 'It lands in the community calendar, where members answer Yes or Maybe. Repeats and reminders are set once.',
    side: 'left',
    win: [0.296, 0.378],
  },
  {
    who: 'Asha, member',
    title: 'The invitation arrives on WhatsApp.',
    text: 'FlocknGo messages every member directly, so the plan doesn’t get buried in a group chat. Asha opens it and taps Join/View activity.',
    side: 'right',
    win: [0.405, 0.505],
  },
  {
    who: 'Asha, member',
    title: 'Join, confirm and pay in one go.',
    text: 'The link opens the activity. She joins, confirms her order and pays with UPI through Razorpay, without leaving the app.',
    side: 'left',
    win: [0.528, 0.7],
  },
  {
    who: 'Asha, member',
    title: 'Everything about the day, in one place.',
    text: 'Her order shows as Paid. The meeting point, the organiser’s updates, polls and who else is going are all on the activity.',
    side: 'right',
    win: [0.79, 0.845],
  },
  {
    who: 'The community',
    title: 'One page for the whole flock.',
    text: 'Members and their roles, the calendar, the gallery, and every activity the community has run.',
    side: 'left',
    win: [0.865, 0.922],
  },
] as const

/** Where the closing line shows, on the right of the phone on wide screens */
const OUTRO_AT = 0.94

const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * Wide screens: slide the phone away from whichever side the story text is on (-1 left, 1 right).
 * The slide starts a little before the text fades in and ends a little after it fades out.
 */
const phoneShift = (p: number) => {
  let s = 0
  for (const b of BEATS) {
    const w = ease(b.win[0] - 0.03, b.win[0] + 0.005, p) * (1 - ease(b.win[1], b.win[1] + 0.03, p))
    s += (b.side === 'right' ? -1 : 1) * w
  }
  s += -ease(OUTRO_AT - 0.03, OUTRO_AT + 0.005, p)
  return Math.max(-1, Math.min(1, s))
}
