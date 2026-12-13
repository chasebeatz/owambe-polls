// One Ankara colour per option, used for the vote buttons and the result bars.
const palette = [
  { button: 'bg-gold-400 text-plum-950', bar: 'bg-gold-400', dot: 'bg-gold-400' },
  { button: 'bg-coral-500 text-cream-50', bar: 'bg-coral-500', dot: 'bg-coral-500' },
  { button: 'bg-teal-400 text-plum-950', bar: 'bg-teal-400', dot: 'bg-teal-400' },
  { button: 'bg-hibiscus-400 text-plum-950', bar: 'bg-hibiscus-400', dot: 'bg-hibiscus-400' },
  { button: 'bg-leaf-400 text-plum-950', bar: 'bg-leaf-400', dot: 'bg-leaf-400' },
  { button: 'bg-cream-100 text-plum-900', bar: 'bg-cream-100', dot: 'bg-cream-100' },
]

export function colourFor(index: number) {
  return palette[index % palette.length]
}
