/**
 * Central brand configuration for the FlocknGo story site.
 * The site's colours live in styles/globals.css (@theme) and mirror the FlocknGo app's own theme.
 */

export interface NavLink {
  id: string
  label: string
  href: string
}

export const BRAND_CONFIG = {
  /** The app's own sign-off line, shown on its sign-in screen */
  signOff: 'A little less organising. A lot more together.',
  primaryCtaUrl: 'https://web.flockngo.com/',

  // Each link checked to resolve. Store links are the ones flockngo.com itself uses.
  links: {
    officialSite: 'https://flockngo.com/',
    eventsHub: 'https://events.flockngo.com/',
    whatsappSupport: 'https://wa.me/919607476642?text=Hi%20FlocknGo%20Support%2C%20I%20want%20to%20learn%20more.',
    whatsappNumber: '+91 96074 76642',
    linkedIn: 'https://www.linkedin.com/company/flockngo',
    googlePlay: 'https://play.google.com/store/apps/details?id=com.flockngo.app',
    appStore: 'https://apps.apple.com/in/app/flockngo/id1614769432',
  },

  assets: {
    logo: '/images/flockngo-logo.png',
    // Photography of the kind of outings communities run
    heroTrek: '/images/story/activity-participation.webp',
    memories: '/images/story/community-memories.webp',
    campfire: '/images/story/closing-brand.webp',
    // Same photos at two widths (both 1376 x 768 originals, 16:9); the browser picks by screen width
    heroTrekSet: '/images/story/activity-participation-768.webp 768w, /images/story/activity-participation.webp 1376w',
    campfireSet: '/images/story/closing-brand-768.webp 768w, /images/story/closing-brand.webp 1376w',
  },

  navigation: [
    { id: 'film', label: 'How it works', href: '#film' },
    { id: 'community', label: 'Communities', href: '#community' },
    { id: 'activities', label: 'Activities', href: '#activities' },
    { id: 'whatsapp', label: 'WhatsApp', href: '#whatsapp' },
    { id: 'payments', label: 'Payments', href: '#payments' },
    { id: 'engagement', label: 'After the day', href: '#engagement' },
  ] as NavLink[],
} as const
