import { useEffect } from 'react'

/**
 * Site-wide reading progress bar. Deliberately the only always-on effect:
 * motion on this site lives in the film chapter, where it explains the product.
 */
export function useCinematicFX() {
  useEffect(() => {
    const bar = document.getElementById('fx-progress')
    if (!bar) return
    let ticking = false
    const update = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      bar.style.transform = `scaleX(${h > 0 ? window.scrollY / h : 0})`
      ticking = false
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
}
