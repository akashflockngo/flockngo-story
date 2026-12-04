/**
 * Canvas-drawn replicas of real FlocknGo app screens. Two people appear in the story:
 * Rohan, who organises (sign in, home, create community, schedule activity), and Asha, a member
 * (WhatsApp notification, invitation, activity page, order, Razorpay checkout, payment confirmation,
 * the joined activity). Wording and colours follow the live app (dev.flockngo.com).
 *
 * Every pixel is a pure function of scroll progress, so scrubbing backwards un-types, un-taps and
 * un-scrolls exactly. Layouts are authored in a 360 x 780 "unit" phone and scaled by K.
 * Sample data only: the names, places and amounts are made up for the story.
 */
export const SCREEN_W = 720
export const SCREEN_H = 1560
const K = 2
const UW = 360
const UH = 780

type Ctx = CanvasRenderingContext2D

export interface Assets {
  logo: HTMLImageElement | null
}

// ---------- palette (the app's theme tokens) ----------
const ORANGE = '#FF8000'
const ORANGE_DK = '#C85800' // --color-link
const ACTIVE = '#E67300' // --color-brand-strong
const PEACH = '#FFEBD9'
const BG = '#F7F6FC'
const INK = '#191714'
const MUTED = '#77716A'
const LINE = '#E0D9CE'
const FIELD = '#D9D2C7'
const SUCCESS = '#2F9E1F'
const FONT = '"Inter Variable","Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'

// ---------- sample story data ----------
const COMMUNITY = 'Weekend Trekkers'
/** Asha opens the app a minute after the 9:36 WhatsApp message */
const MEMBER_TIME = '9:37'
const ACTIVITY = 'Sunrise Trek'
const NAME_TYPED = COMMUNITY
const PHONE_TYPED = '9876543210'
const DATE_TYPED = '13-02-2027'
const PRICE = '₹1,200'
const WHEN = 'Sat, 13 Feb 2027, 5:30 AM'
const WHERE = 'Sinhagad base, Pune'
const UPI_ID = 'asha@okbank'
