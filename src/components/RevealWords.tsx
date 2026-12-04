import React from 'react'

/**
 * Text split into words, each in its own mask, for `data-reveal="words"` (see useReveal).
 * The words stay real text separated by spaces, so wrapping, selection and screen readers behave as usual.
 * The mask has a little room below the baseline so descenders (g, y, p) are not clipped.
 */
export const RevealWords: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(' ').map((word, i) => (
      <React.Fragment key={i}>
        {i > 0 && ' '}
        <span className="inline-block overflow-hidden align-top pb-[0.14em] -mb-[0.14em]">
          <span className="rw inline-block">{word}</span>
        </span>
      </React.Fragment>
    ))}
  </>
)
