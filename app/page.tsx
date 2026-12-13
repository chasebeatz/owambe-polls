import Link from 'next/link'

// Decorative confetti dots: [left %, top %, size px, colour]
const confetti: [number, number, number, string][] = [
  [6, 12, 22, 'bg-yellow-300'],
  [18, 78, 14, 'bg-cyan-300'],
  [30, 8, 12, 'bg-lime-300'],
  [44, 88, 20, 'bg-yellow-300'],
  [62, 6, 16, 'bg-cyan-300'],
  [76, 82, 12, 'bg-lime-300'],
  [88, 18, 24, 'bg-yellow-300'],
  [94, 60, 14, 'bg-white'],
  [3, 52, 16, 'bg-white'],
  [52, 22, 10, 'bg-white'],
]

export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-fuchsia-600 via-orange-500 to-yellow-400 px-6 py-16 font-sans text-white">
      {confetti.map(([left, top, size, colour], i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`absolute rounded-full opacity-80 ${colour}`}
          style={{ left: `${left}%`, top: `${top}%`, width: size, height: size }}
        />
      ))}

      <div className="relative flex max-w-5xl flex-col items-center text-center">
        <p className="mb-6 rounded-full bg-black/20 px-5 py-2 text-sm font-bold uppercase tracking-[0.3em] sm:text-base">
          🎉 It&apos;s a party
        </p>

        <h1 className="text-[clamp(3.5rem,14vw,10rem)] font-black leading-[0.9] tracking-tight drop-shadow-[0_6px_0_rgba(0,0,0,0.25)]">
          Owambe
          <br />
          <span className="text-yellow-200">Polls</span>
        </h1>

        <p className="mt-8 max-w-2xl text-xl font-semibold sm:text-3xl">
          Make a poll. Show the QR code. Watch the votes roll in.
        </p>

        <Link
          href="/dashboard"
          className="mt-12 inline-flex items-center gap-3 rounded-full bg-black px-10 py-5 text-2xl font-black text-yellow-300 shadow-[0_8px_0_rgba(0,0,0,0.3)] transition hover:-translate-y-1 hover:bg-zinc-900 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white active:translate-y-1 sm:px-14 sm:py-6 sm:text-4xl"
        >
          Start a poll <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  )
}
