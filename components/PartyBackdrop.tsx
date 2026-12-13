/**
 * Party things that keep drifting up behind the page: emoji, gold diamonds
 * and coloured dots. Pure CSS, so it costs nothing on guests' phones.
 * Put it as the first child of an `.ankara-page` element.
 */

type Thing = { item: string; left: number; size: number; duration: number; delay: number; sway: number }

const SHAPES = {
  diamond: 'diamond',
  dot: 'dot',
} as const

// Fixed values (not random) so the server and browser render the same thing.
const THINGS: Thing[] = [
  { item: '🎉', left: 4, size: 2.2, duration: 19, delay: -2, sway: 4 },
  { item: SHAPES.diamond, left: 12, size: 1.4, duration: 23, delay: -14, sway: 5 },
  { item: '💃🏾', left: 21, size: 2.6, duration: 26, delay: -8, sway: 3.6 },
  { item: SHAPES.dot, left: 29, size: 1, duration: 17, delay: -4, sway: 4.4 },
  { item: '✨', left: 37, size: 1.8, duration: 21, delay: -17, sway: 3.2 },
  { item: '🎶', left: 46, size: 2.2, duration: 24, delay: -11, sway: 5.2 },
  { item: SHAPES.diamond, left: 54, size: 1.1, duration: 18, delay: -6, sway: 3.8 },
  { item: '🥳', left: 62, size: 2.4, duration: 27, delay: -20, sway: 4.6 },
  { item: SHAPES.dot, left: 70, size: 1.3, duration: 20, delay: -1, sway: 3.4 },
  { item: '🪘', left: 78, size: 2.2, duration: 25, delay: -13, sway: 4.8 },
  { item: '⭐', left: 86, size: 1.7, duration: 22, delay: -9, sway: 3.9 },
  { item: SHAPES.diamond, left: 93, size: 1.5, duration: 19, delay: -16, sway: 4.2 },
]

const DOT_COLOURS = ['bg-coral-500', 'bg-teal-400', 'bg-hibiscus-400', 'bg-gold-400']

export default function PartyBackdrop() {
  return (
    <div aria-hidden="true" className="party-backdrop">
      {THINGS.map((t, i) => (
        <div key={i} className="party-lane" style={{ animationDuration: `${t.duration}s`, animationDelay: `${t.delay}s` }}>
          <span
            className="party-thing"
            style={{ left: `${t.left}%`, fontSize: `${t.size}rem`, animationDuration: `${t.sway}s` }}
          >
            {t.item === SHAPES.diamond ? (
              <span className="block h-[1em] w-[1em] rotate-45 border-2 border-plum-950 bg-gold-400" />
            ) : t.item === SHAPES.dot ? (
              <span className={`block h-[1em] w-[1em] rounded-full ${DOT_COLOURS[i % DOT_COLOURS.length]}`} />
            ) : (
              t.item
            )}
          </span>
        </div>
      ))}
    </div>
  )
}
