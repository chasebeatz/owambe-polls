'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'

export type VoteState = { message: string }

const CODE = /^[a-z0-9]{6}$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ONE_YEAR = 60 * 60 * 24 * 365

export async function vote(prevState: VoteState, formData: FormData): Promise<VoteState> {
  // Never trust input: check the code and option id before using them.
  const code = String(formData.get('code') ?? '')
  const optionId = Number(formData.get('option_id'))
  if (!CODE.test(code)) return { message: 'This poll link is not valid.' }
  if (!Number.isSafeInteger(optionId) || optionId <= 0) return { message: 'Please tap one of the options.' }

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

  if (error?.code === '23505') redirect(`/p/${code}?error=voted`) // unique (poll_id, voter_id)
  if (error?.code === '42501') redirect(`/p/${code}?error=closed`) // RLS: poll is not open
  if (error?.code === '23503') return { message: "That option isn't part of this poll." }
  if (error) return { message: 'Could not save your vote. Please try again.' }

  redirect(`/p/${code}?voted=1`)
}
