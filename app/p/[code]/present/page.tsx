import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { QRCodeSVG } from 'qrcode.react'

import { createClient } from '@/lib/supabase/server'

import LiveResults, { type Result } from '@/components/LiveResults'

const CODE = /^[a-z0-9]{6}$/

// The big-screen view: question, QR code of the share link, and bars that move on their own.
export default async function PresentPage(props: PageProps<'/p/[code]/present'>) {
  await connection()

  const { code } = await props.params
  if (!CODE.test(code)) notFound()

  const supabase = await createClient()
  const { data: poll } = await supabase
    .from('polls')
    .select('id, question, is_open')
    .eq('code', code)
    .maybeSingle()
  if (!poll) notFound()

  const { data: results } = await supabase
    .from('poll_results')
    .select('option_id, label, votes')
    .eq('poll_id', poll.id)
    .order('position', { ascending: true })

  // Full share link for the QR code, e.g. https://owambe-polls.vercel.app/p/abc123
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000'
  const protocol = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  const shareUrl = `${protocol}://${host}/p/${code}`

  return (
    <main className="flex flex-1 flex-col bg-gradient-to-br from-fuchsia-600 via-orange-500 to-yellow-400 px-6 py-8 font-sans text-white lg:px-12 lg:py-10">
      <p className="text-2xl font-black tracking-tight">🎉 Owambe Polls</p>

      <div className="mt-6 grid flex-1 items-start gap-10 lg:grid-cols-[1fr_auto] lg:gap-16">
        <div>
          <h1 className="text-[clamp(2.5rem,5.5vw,5.5rem)] font-black leading-[1.05] tracking-tight drop-shadow-[0_5px_0_rgba(0,0,0,0.2)]">
            {poll.question}
          </h1>
          <div className="mt-10">
            <LiveResults
              pollId={poll.id}
              initialResults={(results ?? []) as Result[]}
              initialOpen={poll.is_open}
              big
            />
          </div>
        </div>

        <aside className="flex flex-col items-center gap-4 rounded-[2rem] bg-white p-6 text-center text-black shadow-[0_12px_0_rgba(0,0,0,0.25)] lg:sticky lg:top-10">
          <p className="text-3xl font-black">Scan to vote 📱</p>
          <QRCodeSVG value={shareUrl} size={320} marginSize={1} level="M" className="h-auto w-64 lg:w-80" />
          <p className="max-w-80 break-all font-mono text-lg font-bold text-fuchsia-700">{shareUrl}</p>
        </aside>
      </div>
    </main>
  )
}
