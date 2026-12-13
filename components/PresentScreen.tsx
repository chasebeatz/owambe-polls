import { QRCodeSVG } from 'qrcode.react'

import { isOpenNow, loadResults, type PollState } from '@/lib/polls'
import { createClient } from '@/lib/supabase/server'

import LiveResults from './LiveResults'
import Logo from './Logo'
import { ReactionStream } from './Reactions'
import PartyBackdrop from './PartyBackdrop'

type PresentPoll = PollState & { id: number; question: string }

/** The big-screen view for a projector: question, QR code, live bars, reactions. */
export default async function PresentScreen({
  poll,
  shareUrl,
  eyebrow,
}: {
  poll: PresentPoll | null
  /** The link the QR code opens (a poll or an event). */
  shareUrl: string
  eyebrow?: string
}) {
  const supabase = await createClient()
  const data = poll ? await loadResults(supabase, poll.id) : null

  return (
    <main className="ankara-page flex min-h-screen flex-1 flex-col overflow-hidden">
      <PartyBackdrop />
      <div className="ankara-strip" />
      {poll ? <ReactionStream pollId={poll.id} /> : null}

      <div className="flex flex-1 flex-col px-8 py-7 lg:px-14 lg:py-9">
        <div className="flex items-center justify-between gap-6">
          <Logo size="lg" />
          {eyebrow ? (
            <p className="font-display rounded-full border-2 border-gold-400/60 px-5 py-2 text-lg font-bold uppercase tracking-[0.2em] text-gold-300">
              {eyebrow}
            </p>
          ) : null}
        </div>

        <div className="mt-8 grid flex-1 items-start gap-10 lg:grid-cols-[1fr_auto] lg:gap-14">
          <div className="min-w-0">
            {poll && data ? (
              <>
                <h1 className="font-display break-words text-[clamp(2.5rem,5vw,5.25rem)] font-black leading-[1.02] text-cream-50">
                  {poll.question}
                </h1>
                <div className="mt-10">
                  <LiveResults
                    pollId={poll.id}
                    initialResults={data.results}
                    initialTotal={data.total}
                    initialState={{ is_open: poll.is_open, closes_at: poll.closes_at, results_hidden: poll.results_hidden }}
                    initialOpen={isOpenNow(poll)}
                    big
                  />
                </div>
              </>
            ) : (
              <div className="pt-10">
                <p className="bounce-tilt text-8xl" aria-hidden="true">
                  🎶
                </p>
                <h1 className="font-display mt-6 text-[clamp(2.5rem,5vw,5rem)] font-black leading-tight text-gold-400">
                  First poll coming up…
                </h1>
                <p className="mt-4 text-3xl font-semibold text-cream-100">Scan the code now so you&apos;re ready to vote.</p>
              </div>
            )}
          </div>

          <aside className="card qr-glow flex flex-col items-center gap-4 p-6 text-center lg:sticky lg:top-10">
            <p className="font-display text-3xl font-black">Scan to vote 📱</p>
            <div className="rounded-2xl border-[3px] border-plum-950 bg-white p-3">
              <QRCodeSVG value={shareUrl} size={320} marginSize={1} level="M" fgColor="#16041f" className="h-auto w-64 lg:w-80" />
            </div>
            <p className="max-w-80 break-all font-mono text-lg font-bold text-plum-700">{shareUrl}</p>
          </aside>
        </div>
      </div>
      <div className="ankara-strip rotate-180" />
    </main>
  )
}
