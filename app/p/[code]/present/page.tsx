import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import PresentScreen from '@/components/PresentScreen'
import { siteOrigin } from '@/lib/origin'
import { CODE } from '@/lib/polls'
import { createClient } from '@/lib/supabase/server'

// The big-screen view for one poll.
export default async function PresentPage(props: PageProps<'/p/[code]/present'>) {
  await connection()

  const { code } = await props.params
  if (!CODE.test(code)) notFound()

  const supabase = await createClient()
  const { data: poll } = await supabase
    .from('polls')
    .select('id, question, is_open, closes_at, results_hidden')
    .eq('code', code)
    .maybeSingle()
  if (!poll) notFound()

  return <PresentScreen poll={poll} shareUrl={`${await siteOrigin()}/p/${code}`} />
}
