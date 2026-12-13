'use client'

import { useCallback, useEffect, useState } from 'react'

import { createClient } from '@/lib/supabase/client'

import { colourFor } from './colours'

export type Result = { option_id: number; label: string; votes: number }

type Props = {
  pollId: number
  initialResults: Result[]
  /** Whether the poll is open right now; kept up to date on each re-read. */
  initialOpen?: boolean
  /** Bigger type for the Present screen on a projector. */
  big?: boolean
}

const BACKUP_REFRESH_MS = 5000

export default function LiveResults({ pollId, initialResults, initialOpen = true, big = false }: Props) {
  const [results, setResults] = useState(initialResults)
  const [isOpen, setIsOpen] = useState(initialOpen)

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const [{ data: rows }, { data: poll }] = await Promise.all([
      supabase
        .from('poll_results')
        .select('option_id, label, votes')
        .eq('poll_id', pollId)
        .order('position', { ascending: true }),
      supabase.from('polls').select('is_open').eq('id', pollId).maybeSingle(),
    ])
    if (rows) setResults(rows as Result[])
    if (poll) setIsOpen(poll.is_open)
  }, [pollId])

  useEffect(() => {
    const supabase = createClient()

    // Realtime: Supabase tells us about each new vote on this poll.
    const channel = supabase
      .channel(`poll-${pollId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'votes', filter: `poll_id=eq.${pollId}` },
        () => void refresh()
      )
      .subscribe()

    // Backup: re-read every few seconds in case a Realtime message is missed.
    const timer = setInterval(() => void refresh(), BACKUP_REFRESH_MS)

    return () => {
      clearInterval(timer)
      void supabase.removeChannel(channel)
    }
  }, [pollId, refresh])

  const total = results.reduce((sum, r) => sum + r.votes, 0)

  return (
    <section aria-label="Results" aria-live="polite" className={big ? 'space-y-7' : 'space-y-5'}>
      {!isOpen ? (
        big ? (
          <p className="rounded-3xl bg-black px-8 py-6 text-center text-[clamp(2.5rem,5vw,4.5rem)] font-black uppercase tracking-wide text-yellow-300 shadow-[0_10px_0_rgba(0,0,0,0.25)]">
            🔒 Voting closed
          </p>
        ) : (
          <p className="inline-block rounded-full bg-black/30 px-5 py-2 text-lg font-black uppercase tracking-wider">
            🔒 Voting is closed
          </p>
        )
      ) : null}

      {results.map((r, i) => {
        const percent = total === 0 ? 0 : Math.round((r.votes / total) * 100)
        return (
          <div key={r.option_id}>
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <span className={`font-black ${big ? 'text-4xl' : 'text-2xl'}`}>{r.label}</span>
              <span className={`shrink-0 font-bold ${big ? 'text-2xl' : 'text-lg'}`}>
                {r.votes} {r.votes === 1 ? 'vote' : 'votes'} ·{' '}
                <span className={`font-black ${big ? 'text-4xl' : 'text-2xl'}`}>{percent}%</span>
              </span>
            </div>
            <div className={`overflow-hidden rounded-full bg-black/20 ${big ? 'h-12' : 'h-8'}`}>
              <div
                className={`h-full rounded-full transition-[width] duration-700 ease-out ${colourFor(i).bar}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        )
      })}

      <p className={`pt-2 font-black ${big ? 'text-left text-5xl' : 'text-center text-xl'}`}>
        {total} {total === 1 ? 'vote' : 'votes'} {big ? 'in total' : 'so far'}
      </p>
    </section>
  )
}
