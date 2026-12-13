import type { SupabaseClient } from '@supabase/supabase-js'

import type { GuestPoll } from '@/components/PollScreen'

export type EventRow = { id: number; code: string; name: string; current_poll_id: number | null }

/** Loads an event by code, plus the poll currently on screen (if any). */
export async function loadEventWithCurrentPoll(supabase: SupabaseClient, code: string) {
  const { data: event } = await supabase
    .from('events')
    .select('id, code, name, current_poll_id')
    .eq('code', code)
    .maybeSingle()
  if (!event) return null

  let poll: GuestPoll | null = null
  if (event.current_poll_id) {
    const { data } = await supabase
      .from('polls')
      .select('id, code, question, is_open, closes_at, results_hidden, options(id, label, position)')
      .eq('id', event.current_poll_id)
      .order('position', { referencedTable: 'options', ascending: true })
      .maybeSingle()
    poll = (data as GuestPoll | null) ?? null
  }
  return { event: event as EventRow, poll }
}
