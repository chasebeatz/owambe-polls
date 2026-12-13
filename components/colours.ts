// One bright colour per option, used for both the vote buttons and the result bars.
const palette = [
  { button: 'bg-yellow-300 text-black', bar: 'bg-yellow-300' },
  { button: 'bg-cyan-300 text-black', bar: 'bg-cyan-300' },
  { button: 'bg-lime-300 text-black', bar: 'bg-lime-300' },
  { button: 'bg-white text-fuchsia-700', bar: 'bg-white' },
  { button: 'bg-black text-yellow-300', bar: 'bg-black' },
  { button: 'bg-pink-200 text-black', bar: 'bg-pink-200' },
]

export function colourFor(index: number) {
  return palette[index % palette.length]
}
