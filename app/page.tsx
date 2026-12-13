import Link from 'next/link'

import Logo from '@/components/Logo'
import PartyBackdrop from '@/components/PartyBackdrop'

const steps = [
  { emoji: '✍🏾', title: 'Make a poll', text: 'A question and up to 6 options. Jollof, songs, aso-ebi colours…' },
  { emoji: '📺', title: 'Show the QR code', text: 'Put it on the big screen. Guests scan and tap. No sign-up.' },
  { emoji: '💃🏾', title: 'Watch the votes roll in', text: 'Bars move live, emoji fly, and the winner gets crowned.' },
]

export default function Home() {
  return (
    <main className="ankara-page flex flex-1 flex-col">
      <PartyBackdrop />
      <div className="ankara-strip" />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-8">
        <header className="flex items-center justify-between gap-4">
          <Logo />
          <Link href="/login" className="btn btn-plum btn-sm border-gold-400/70">
            Host login
          </Link>
        </header>

        <section className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1.3fr_1fr] lg:py-16">
          <div>
            <p className="badge bob border-gold-400 bg-plum-950 text-gold-300">✦ Live polls for the party</p>
            <h1 className="font-display mt-6 text-[clamp(3.5rem,11vw,8.5rem)] font-black leading-[0.88]">
              Owambe
              <br />
              <span className="gold-shimmer">Polls</span>
            </h1>
            <p className="mt-8 max-w-xl text-2xl font-semibold leading-snug text-cream-100 sm:text-3xl">
              Make a poll. Show the QR code. Watch the votes roll in.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href="/dashboard" className="btn btn-gold btn-lg">
                Start a poll <span aria-hidden="true">→</span>
              </Link>
              <p className="text-cream-100/80">Free for hosts · guests never sign up</p>
            </div>
          </div>

          {/* A sample of the big screen, so visitors see what they're getting */}
          <div aria-hidden="true" className="ankara-bold float-tilt relative rotate-2 rounded-[2rem] border-[3px] border-plum-950 p-4 shadow-[12px_12px_0_var(--color-coral-500)]">
            <div className="rounded-[1.4rem] bg-plum-950/90 p-6">
              <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-coral-400">Live now</p>
              <p className="font-display mt-2 text-2xl font-black text-cream-50">Whose jollof wins?</p>
              {[
                ['Nigerian', 64, 'bg-gold-400'],
                ['Ghanaian', 28, 'bg-coral-500'],
                ['Mama Put', 8, 'bg-teal-400'],
              ].map(([label, pct, colour]) => (
                <div key={label as string} className="mt-4">
                  <div className="mb-1 flex justify-between font-bold text-cream-50">
                    <span>{pct === 64 ? '👑 ' : ''}{label}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-5 overflow-hidden rounded-full border-2 border-plum-950 bg-plum-800">
                    <div className={`bar-live h-full rounded-full ${colour}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
              <p className="mt-5 flex gap-3 text-3xl">
                {['🔥', '💃🏾', '😂', '👏🏾'].map((e, i) => (
                  <span key={e} className="bounce-tilt" style={{ animationDelay: `${i * 0.2}s` }}>{e}</span>
                ))}
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-5 pb-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <div key={step.title} className="card p-6">
              <p className="text-4xl" aria-hidden="true">
                <span className="bounce-tilt" style={{ animationDelay: `${i * 0.3}s` }}>{step.emoji}</span>
              </p>
              <p className="font-display mt-4 text-lg font-black">
                <span className="text-coral-500">{i + 1}.</span> {step.title}
              </p>
              <p className="mt-2 text-plum-800">{step.text}</p>
            </div>
          ))}
        </section>
      </div>
      <div className="ankara-strip rotate-180" />
    </main>
  )
}
