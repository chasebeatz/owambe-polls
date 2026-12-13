'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { CODE } from '@/lib/polls'
import { createClient } from '@/lib/supabase/server'

export type VoteState = { message: string }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
// Where to send the guest after voting: the poll page or an event page. Nothing else.
const BACK = /^\/(p|e)\/[a-z0-9]{6}$/
const ONE_YEAR = 60 * 60 * 24 * 365

export async function vote(prevState: VoteState, formData: FormData): Promise<VoteState> {
  // Never trust input: check the code, option id and return page before using them.
  const code = String(formData.get('code') ?? '')
  const optionId = Number(formData.get('option_id'))
  const backInput = String(formData.get('back') ?? '')
  if (!CODE.test(code)) return { message: 'This poll link is not valid.' }
  if (!Number.isSafeInteger(optionId) || optionId <= 0) return { message: 'Please tap one of the options.' }
  const back = BACK.test(backInput) ? backInput : `/p/${code}`

  // One vote per browser: a random voter_id kept in a cookie for a year.
  const cookieStore = await cookies()
  let voterId = cookieStore.get('voter_id')?.value
  if (!voterId || !UUID.test(voterId)) {
    voterId = crypto.randomUUID()
    cookieStore.set('voter_id', voterId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: ONE_YEAR,
      path: '/',
    })
  }

  const supabase = await createClient()

  // Look the poll up by its code on the server, rather than trusting a poll id from the page.
  const { data: poll } = await supabase.from('polls').select('id').eq('code', code).maybeSingle()
  if (!poll) return { message: 'Poll not found.' }

  const { error } = await supabase
    .from('votes')
    .insert({ poll_id: poll.id, option_id: optionId, voter_id: voterId })

  // Messages carry the poll's code, so they don't linger when an event moves to the next poll.
  if (error?.code === '23505') redirect(`${back}?error=voted&poll=${code}`) // unique (poll_id, voter_id)
  if (error?.code === '42501') redirect(`${back}?error=closed&poll=${code}`) // RLS: closed or timer ran out
  if (error?.code === '23503') return { message: "That option isn't part of this poll." }
  if (error) return { message: 'Could not save your vote. Please try again.' }

  redirect(`${back}?voted=${code}`)
}
