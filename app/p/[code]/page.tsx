import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import GuestFrame from '@/components/GuestFrame'
import PollScreen, { type GuestPoll } from '@/components/PollScreen'
import { CODE } from '@/lib/polls'
import { createClient } from '@/lib/supabase/server'

export default async function PollPage(props: PageProps<'/p/[code]'>) {
  await connection()

  const { code } = await props.params
  const searchParams = await props.searchParams
  if (!CODE.test(code)) notFound()

  const supabase = await createClient()
  const { data: poll } = await supabase
    .from('polls')
    .select('id, code, question, is_open, closes_at, results_hidden, options(id, label, position)')
    .eq('code', code)
    .order('position', { referencedTable: 'options', ascending: true })
    .maybeSingle()

  if (!poll) notFound()

  return (
    <GuestFrame>
      <PollScreen poll={poll as GuestPoll} back={`/p/${code}`} searchParams={searchParams} />
    </GuestFrame>
  )
}
