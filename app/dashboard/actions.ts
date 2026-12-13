'use server'

import { revalidatePath } from 'next/cache'

import { createClient } from '@/lib/supabase/server'

const MAX_OPTIONS = 6

export type CreatePollState = {
  ok: boolean
  message: string
  // What the host typed, so the form keeps it when there's an error.
  question: string
  options: string[]
}

const empty = (): Pick<CreatePollState, 'question' | 'options'> => ({
  question: '',
  options: Array(MAX_OPTIONS).fill(''),
})

export async function createPoll(
  prevState: CreatePollState,
  formData: FormData
): Promise<CreatePollState> {
  // Never trust input: read, trim and check everything first.
  const question = String(formData.get('question') ?? '').trim()
  const typed = formData
    .getAll('option')
    .slice(0, MAX_OPTIONS)
    .map((value) => String(value ?? '').trim())
  while (typed.length < MAX_OPTIONS) typed.push('')

  const fail = (message: string): CreatePollState => ({ ok: false, message, question, options: typed })

  // Empty option boxes are ignored.
  const labels = typed.filter((label) => label.length > 0)

  if (question.length < 1) return fail('Please type a question.')
  if (question.length > 120) return fail('The question must be 120 characters or fewer.')
  if (labels.length < 2) return fail('Add at least 2 options.')
  if (labels.length > MAX_OPTIONS) return fail(`You can have at most ${MAX_OPTIONS} options.`)

  const tooLong = labels.find((label) => label.length > 60)
  if (tooLong) return fail(`"${tooLong.slice(0, 20)}…" is too long: options must be 60 characters or fewer.`)

  const seen = new Set<string>()
  for (const label of labels) {
    const key = label.toLowerCase()
    if (seen.has(key)) return fail(`"${label}" is in the list twice. Each option must be different.`)
    seen.add(key)
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return fail('Your session has ended. Please log in again.')

  // Do NOT send owner_id or code: the database fills them in.
  const { data: poll, error: pollError } = await supabase
    .from('polls')
    .insert({ question })
    .select('id, code')
    .single()

  if (pollError || !poll) return fail('Could not save the poll. Please try again.')

  const { error: optionsError } = await supabase
    .from('options')
    .insert(labels.map((label, position) => ({ poll_id: poll.id, label, position })))

  if (optionsError) {
    // Don't leave a poll with no options behind.
    await supabase.from('polls').delete().eq('id', poll.id)
    return fail('Could not save the options. Please try again.')
  }

  revalidatePath('/dashboard')
  return { ok: true, message: 'Poll created', ...empty() }
}

export type SetPollOpenResult = { message: string }

const NOT_YOURS = "That poll doesn't exist, or it isn't yours."

// Close (isOpen = false) or reopen (isOpen = true) a poll.
// The owner is NOT checked here: row-level security only lets a host update their own polls.
export async function setPollOpen(pollId: number, isOpen: boolean): Promise<SetPollOpenResult> {
  // Never trust input: these arguments come from the browser.
  if (!Number.isSafeInteger(pollId) || pollId <= 0 || typeof isOpen !== 'boolean') {
    return { message: NOT_YOURS }
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('polls')
    .update({ is_open: isOpen })
    .eq('id', pollId)
    .select('id')

  // A logged-out visitor has no update permission at all (42501).
  if (error?.code === '42501') return { message: NOT_YOURS }
  if (error) return { message: 'Could not update the poll. Please try again.' }
  // When RLS hides the row, Supabase changes 0 rows without an error.
  if (!data || data.length === 0) return { message: NOT_YOURS }

  revalidatePath('/dashboard')
  return { message: '' }
}
