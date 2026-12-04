import React from 'react'

/** Media query that switches from the narrow crop to the wide frame; matches Tailwind's `lg` breakpoint. */
export const WIDE_MEDIA = '(min-width: 1024px)'
/**
 * The narrow crop is about square and covers a tall section, so it is drawn about as wide as the screen is tall.
 * The wide frame is drawn across the full width.
 */
export const NARROW_SIZES = 'max(100vw, 100vh)'
export const WIDE_SIZES = '100vw'

interface BackdropPhotoProps {
  src: string
  photo: { wide: string; narrow: string }
  /** Tailwind classes for the <img>: sizing, object-position. */
  className?: string
  priority?: boolean
}

/** A decorative photo that fills its positioned parent, with a separate crop for phones and tablets. */
export const BackdropPhoto: React.FC<BackdropPhotoProps> = ({ src, photo, className = '', priority = false }) => (
  <picture>
    <source media={WIDE_MEDIA} srcSet={photo.wide} sizes={WIDE_SIZES} type="image/webp" />
    <source srcSet={photo.narrow} sizes={NARROW_SIZES} type="image/webp" />
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={1376}
      height={768}
      decoding="async"
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      className={`absolute inset-0 w-full h-full object-cover ${className}`}
    />
  </picture>
)
