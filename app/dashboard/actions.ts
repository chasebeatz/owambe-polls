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

  // Optional: put the poll in one of my events. RLS checks the event is mine.
  const eventInput = String(formData.get('event_id') ?? '')
  const eventId = eventInput === '' ? null : Number(eventInput)
  if (eventId !== null && (!Number.isSafeInteger(eventId) || eventId <= 0)) return fail('Please pick one of your events.')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return fail('Your session has ended. Please log in again.')

  // Do NOT send owner_id or code: the database fills them in.
  const { data: poll, error: pollError } = await supabase
    .from('polls')
    .insert({ question, event_id: eventId })
    .select('id, code')
    .single()

  if (pollError?.code === '42501') return fail("That event doesn't exist, or it isn't yours.")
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
  return { ok: true, message: 'Poll created 🎉', ...empty() }
}

// ---------------------------------------------------------------------------
// One-tap poll actions. The owner is NOT checked here: row-level security only
// lets a host change or delete their own polls and events.
// ---------------------------------------------------------------------------

export type ActionResult = { message: string }

const NOT_YOURS = "That poll doesn't exist, or it isn't yours."
const EVENT_NOT_YOURS = "That event doesn't exist, or it isn't yours."
const TIMER_MINUTES = [1, 2, 5]

const validId = (id: unknown): id is number => typeof id === 'number' && Number.isSafeInteger(id) && id > 0

/** Runs an update/delete that returns the changed rows, and turns "0 rows" into a message. */
async function changed(
  run: PromiseLike<{ data: unknown[] | null; error: { code?: string } | null }>,
  notFound: string
): Promise<ActionResult> {
  const { data, error } = await run
  // A logged-out visitor has no permission at all (42501).
  if (error?.code === '42501') return { message: notFound }
  if (error) return { message: 'Something went wrong. Please try again.' }
  // When RLS hides the row, Supabase changes 0 rows without an error.
  if (!data || data.length === 0) return { message: notFound }
  revalidatePath('/dashboard')
  return { message: '' }
}

// Close (isOpen = false) or reopen (isOpen = true) a poll. Either way the timer is cleared.
export async function setPollOpen(pollId: number, isOpen: boolean): Promise<ActionResult> {
  if (!validId(pollId) || typeof isOpen !== 'boolean') return { message: NOT_YOURS }
  const supabase = await createClient()
  return changed(
    supabase.from('polls').update({ is_open: isOpen, closes_at: null }).eq('id', pollId).select('id'),
    NOT_YOURS
  )
}

// Open the poll and close it automatically after 1, 2 or 5 minutes.
export async function setPollTimer(pollId: number, minutes: number): Promise<ActionResult> {
  if (!validId(pollId) || !TIMER_MINUTES.includes(minutes)) return { message: NOT_YOURS }
  const closesAt = new Date(Date.now() + minutes * 60_000).toISOString()
  const supabase = await createClient()
  return changed(
    supabase.from('polls').update({ is_open: true, closes_at: closesAt }).eq('id', pollId).select('id'),
    NOT_YOURS
  )
}

// Hide the counts from guests and the big screen, or reveal them.
export async function setResultsHidden(pollId: number, hidden: boolean): Promise<ActionResult> {
  if (!validId(pollId) || typeof hidden !== 'boolean') return { message: NOT_YOURS }
  const supabase = await createClient()
  return changed(
    supabase.from('polls').update({ results_hidden: hidden }).eq('id', pollId).select('id'),
    NOT_YOURS
  )
}

// Delete a poll. The database deletes its options and votes with it.
export async function deletePoll(pollId: number): Promise<ActionResult> {
  if (!validId(pollId)) return { message: NOT_YOURS }
  const supabase = await createClient()
  return changed(supabase.from('polls').delete().eq('id', pollId).select('id'), NOT_YOURS)
}

// ---------------------------------------------------------------------------
// Events: several polls, one QR code
// ---------------------------------------------------------------------------

export type CreateEventState = { ok: boolean; message: string; name: string }

export async function createEvent(prevState: CreateEventState, formData: FormData): Promise<CreateEventState> {
  const name = String(formData.get('name') ?? '').trim()
  if (name.length < 1) return { ok: false, message: 'Give your event a name.', name }
  if (name.length > 80) return { ok: false, message: 'The name must be 80 characters or fewer.', name }

  const supabase = await createClient()
  // Do NOT send owner_id or code: the database fills them in.
  const { error } = await supabase.from('events').insert({ name })
  if (error) return { ok: false, message: 'Could not create the event. Please try again.', name }

  revalidatePath('/dashboard')
  return { ok: true, message: 'Event created 🎊 Now add polls to it.', name: '' }
}

// Delete an event. Its polls stay on the dashboard, just no longer in the event.
export async function deleteEvent(eventId: number): Promise<ActionResult> {
  if (!validId(eventId)) return { message: EVENT_NOT_YOURS }
  const supabase = await createClient()
  return changed(supabase.from('events').delete().eq('id', eventId).select('id'), EVENT_NOT_YOURS)
}

// Put one of the event's polls on everyone's screen (RLS checks it belongs to the event).
export async function showPoll(eventId: number, pollId: number): Promise<ActionResult> {
  if (!validId(eventId) || !validId(pollId)) return { message: EVENT_NOT_YOURS }
  const supabase = await createClient()
  return changed(
    supabase.from('events').update({ current_poll_id: pollId }).eq('id', eventId).select('id'),
    "That poll isn't part of this event, or the event isn't yours."
  )
}

// Move everyone on to the event's next poll (in the order they were made).
export async function nextPoll(eventId: number): Promise<ActionResult> {
  if (!validId(eventId)) return { message: EVENT_NOT_YOURS }
  const supabase = await createClient()

  const { data: event } = await supabase.from('events').select('id, current_poll_id').eq('id', eventId).maybeSingle()
  if (!event) return { message: EVENT_NOT_YOURS }

  const { data: polls } = await supabase
    .from('polls')
    .select('id')
    .eq('event_id', eventId)
    .order('created_at', { ascending: true })
  if (!polls || polls.length === 0) return { message: 'Add a poll to this event first.' }

  const at = polls.findIndex((p) => p.id === event.current_poll_id)
  if (at === polls.length - 1) return { message: "That was the last poll. What a night! 🎉" }

  return showPoll(eventId, polls[at + 1].id)
}
