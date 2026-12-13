'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { isOpenNow, type PollState, type Result, winners as findWinners } from '@/lib/polls'
import { createClient } from '@/lib/supabase/client'

import { colourFor } from './colours'
import Countdown from './Countdown'
import WinnerReveal from './WinnerReveal'

type Props = {
  pollId: number
  initialResults: Result[]
  initialTotal: number
  initialState: PollState
  /** Whether the poll was open when the server rendered the page. */
  initialOpen: boolean
  /** Bigger type and the winner moment, for the Present screen. */
  big?: boolean
}

const BACKUP_REFRESH_MS = 5000

export default function LiveResults({ pollId, initialResults, initialTotal, initialState, initialOpen, big = false }: Props) {
  const [results, setResults] = useState(initialResults)
  const [total, setTotal] = useState(initialTotal)
  const [poll, setPoll] = useState(initialState)
  const [now, setNow] = useState<number | null>(null)
  const [showReveal, setShowReveal] = useState(false)

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const [{ data: rows }, { count }, { data: state }] = await Promise.all([
      supabase
        .from('poll_results')
        .select('option_id, label, votes')
        .eq('poll_id', pollId)
        .order('position', { ascending: true }),
      supabase.from('votes').select('id', { count: 'exact', head: true }).eq('poll_id', pollId),
      supabase.from('polls').select('is_open, closes_at, results_hidden').eq('id', pollId).maybeSingle(),
    ])
    if (rows) setResults(rows as Result[])
    if (typeof count === 'number') setTotal(count)
    if (state) setPoll(state as PollState)
  }, [pollId])

  // Live: new votes, and the host closing / reopening / revealing / setting a timer.
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(`poll-${pollId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'votes', filter: `poll_id=eq.${pollId}` },
        () => void refresh()
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'polls', filter: `id=eq.${pollId}` },
        () => void refresh()
      )
      .subscribe()

    // Backup: re-read every few seconds in case a Realtime message is missed.
    const backup = setInterval(() => void refresh(), BACKUP_REFRESH_MS)

    return () => {
      clearInterval(backup)
      void supabase.removeChannel(channel)
    }
  }, [pollId, refresh])

  // A clock, so the timer closing the poll is noticed on the second.
  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(clock)
  }, [])

  const open = now === null ? initialOpen : isOpenNow(poll, now)
  const hidden = poll.results_hidden
  const revealable = !open && !hidden

  // The winner moment: when results become final while the big screen is watching.
  const wasRevealable = useRef(!initialOpen && !initialState.results_hidden)
  useEffect(() => {
    if (big && revealable && !wasRevealable.current) {
      void refresh().then(() => setShowReveal(true))
    }
    wasRevealable.current = revealable
  }, [big, revealable, refresh])

  const closeReveal = useCallback(() => setShowReveal(false), [])
  const winners = revealable ? findWinners(results) : []
  const winnerIds = new Set(winners.map((w) => w.option_id))

  return (
    <section aria-label="Results" className={big ? 'space-y-6' : 'space-y-5'}>
      {showReveal ? <WinnerReveal winners={winners} total={total} onDone={closeReveal} /> : null}

      <StatusLine open={open} closesAt={poll.closes_at} big={big} />

      {hidden ? (
        <div className={`card-dark text-center ${big ? 'px-8 py-14' : 'px-6 py-10'}`}>
          <p className={`wobble ${big ? 'text-8xl' : 'text-6xl'}`} aria-hidden="true">
            🤫
          </p>
          <p className={`font-display mt-4 font-black text-gold-400 ${big ? 'text-5xl' : 'text-2xl'}`}>
            Results are under wraps
          </p>
          <p className={`mt-3 font-semibold text-cream-100 ${big ? 'text-2xl' : 'text-lg'}`}>
            The host will reveal them soon. Stay tuned!
          </p>
        </div>
      ) : (
        <ul className={big ? 'space-y-6' : 'space-y-4'}>
          {results.map((r, i) => {
            const votes = r.votes ?? 0
            const percent = total === 0 ? 0 : Math.round((votes / total) * 100)
            const isWinner = winnerIds.has(r.option_id)
            return (
              <li key={r.option_id}>
                <div className="mb-2 flex items-baseline justify-between gap-4">
                  <span className={`font-display font-bold ${big ? 'text-4xl' : 'text-xl'} ${isWinner ? 'text-gold-400' : ''}`}>
                    {isWinner ? <span className="bounce-tilt mr-2">👑</span> : null}
                    {r.label}
                  </span>
                  <span className={`shrink-0 font-semibold text-cream-100 ${big ? 'text-2xl' : 'text-base'}`}>
                    {votes} {votes === 1 ? 'vote' : 'votes'} ·{' '}
                    <span className={`font-display font-black text-cream-50 ${big ? 'text-4xl' : 'text-xl'}`}>{percent}%</span>
                  </span>
                </div>
                <div
                  className={`overflow-hidden rounded-full border-2 border-plum-950 bg-plum-950/60 ${big ? 'h-14' : 'h-8'} ${
                    isWinner ? 'ring-4 ring-gold-400' : ''
                  }`}
                >
                  <div
                    className={`bar-live h-full rounded-full transition-[width] duration-700 ease-out ${colourFor(i).bar}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <p className={`font-display font-black ${big ? 'text-5xl' : 'text-center text-xl'}`}>
        <span className="text-gold-400">{total}</span> {total === 1 ? 'vote' : 'votes'} {big ? 'in' : 'so far'}
      </p>
    </section>
  )
}

function StatusLine({ open, closesAt, big }: { open: boolean; closesAt: string | null; big: boolean }) {
  if (!open) {
    return big ? (
      <p className="pop-in font-display rounded-3xl border-4 border-plum-950 bg-gold-400 px-8 py-5 text-center text-[clamp(2.25rem,4.5vw,4rem)] font-black uppercase text-plum-950 shadow-[8px_8px_0_var(--color-coral-500)]">
        🔒 Voting closed
      </p>
    ) : (
      <p className="badge border-gold-400 bg-plum-950 text-base text-gold-400">🔒 Voting is closed</p>
    )
  }
  if (closesAt) {
    return (
      <p
        className={`glow-pulse font-display inline-flex items-center gap-3 rounded-full border-2 border-plum-950 bg-coral-500 font-black text-cream-50 ${
          big ? 'px-7 py-3 text-4xl' : 'px-4 py-1.5 text-lg'
        }`}
      >
        <span>Closes in</span>
        <Countdown closesAt={closesAt} doneText="now!" />
      </p>
    )
  }
  return null
}
