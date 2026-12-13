import { cache } from 'react'

import { createClient } from '@/lib/supabase/server'

export type HostPoll = {
  id: number
  code: string
  question: string
  is_open: boolean
  closes_at: string | null
  results_hidden: boolean
  event_id: number | null
  created_at: string
}

export type HostEvent = {
  id: number
  code: string
  name: string
  current_poll_id: number | null
}

/**
 * Everything the dashboard needs, loaded once per request (React cache) and shared
 * by the sections that stream in separately.
 * Polls and events are readable by everyone, so we filter to this host on purpose.
 */
export const loadDashboard = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { user: null, polls: [] as HostPoll[], events: [] as HostEvent[], error: false }

  const [polls, events] = await Promise.all([
    supabase
      .from('polls')
      .select('id, code, question, is_open, closes_at, results_hidden, event_id, created_at')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('events')
      .select('id, code, name, current_poll_id')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false }),
  ])

  return {
    user,
    polls: (polls.data ?? []) as HostPoll[],
    events: (events.data ?? []) as HostEvent[],
    error: Boolean(polls.error || events.error),
  }
})
