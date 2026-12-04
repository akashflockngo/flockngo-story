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
