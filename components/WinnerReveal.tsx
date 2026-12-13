'use client'

import { useEffect, useState } from 'react'

import type { Result } from '@/lib/polls'

const CONFETTI = ['🎉', '✨', '🎊', '👑', '💃', '🕺', '🎶', '✨', '🎉', '🎊', '🥳', '✨', '🎉', '🎊']
const DRUMROLL_MS = 2600
const SHOW_MS = 12000

/** Full-screen "and the winner is…" moment for the Present screen. */
export default function WinnerReveal({
  winners,
  total,
  onDone,
}: {
  winners: Result[]
  total: number
  onDone: () => void
}) {
  const [stage, setStage] = useState<'drumroll' | 'winner'>('drumroll')

  useEffect(() => {
    const reveal = setTimeout(() => setStage('winner'), DRUMROLL_MS)
    const done = setTimeout(onDone, DRUMROLL_MS + SHOW_MS)
    return () => {
      clearTimeout(reveal)
      clearTimeout(done)
    }
  }, [onDone])

  const tie = winners.length > 1
  const percent = (votes: number | null) => (total === 0 ? 0 : Math.round(((votes ?? 0) / total) * 100))

  return (
    <div
      role="dialog"
      aria-label="Winner"
      onClick={onDone}
      className="ankara-page fixed inset-0 z-40 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-plum-950/95 px-8 text-center"
    >
      {stage === 'drumroll' ? (
        <>
          <p className="drumroll text-[9rem] leading-none" aria-hidden="true">
            🥁
          </p>
          <p className="font-display mt-8 text-[clamp(2.5rem,6vw,5.5rem)] font-black text-gold-400">
            And the winner is…
          </p>
        </>
      ) : winners.length === 0 ? (
        <p className="pop-in font-display text-[clamp(2.5rem,6vw,5.5rem)] font-black text-cream-50">
          No votes this time 🤷🏾
        </p>
      ) : (
        <>
          {CONFETTI.map((piece, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="confetti-piece absolute -top-16 text-6xl"
              style={{ left: `${(i * 71) % 100}%`, animationDelay: `${(i % 7) * 0.18}s`, animationDuration: '3.4s' }}
            >
              {piece}
            </span>
          ))}
          <p className="pop-in text-[8rem] leading-none" aria-hidden="true">
            👑
          </p>
          <p className="font-display mt-4 text-2xl font-bold uppercase tracking-[0.3em] text-coral-400">
            {tie ? "It's a tie!" : 'Winner'}
          </p>
          <h2 className="pop-in gold-shimmer font-display mt-4 max-w-6xl text-[clamp(3rem,9vw,9rem)] font-black leading-[0.95]">
            {winners.map((w) => w.label).join(' & ')}
          </h2>
          <p className="font-display mt-8 text-3xl font-bold text-cream-50">
            {winners[0].votes} {winners[0].votes === 1 ? 'vote' : 'votes'} · {percent(winners[0].votes)}%
          </p>
        </>
      )}
      <div className="ankara-strip absolute inset-x-0 bottom-0" />
      <div className="ankara-strip absolute inset-x-0 top-0 rotate-180" />
    </div>
  )
}
