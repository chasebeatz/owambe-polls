'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { createClient } from '@/lib/supabase/client'

const BACKUP_CHECK_MS = 5000

/**
 * Watches an event and re-renders the page when the host puts a different poll
 * on screen. Realtime makes it instant; a check every few seconds is the backup.
 */
export default function RefreshOnEventChange({
  eventId,
  currentPollId,
}: {
  eventId: number
  currentPollId: number | null
}) {
  const router = useRouter()
  const shown = useRef(currentPollId)

  useEffect(() => {
    shown.current = currentPollId
  }, [currentPollId])

  useEffect(() => {
    const supabase = createClient()

    function onCurrent(pollId: number | null) {
      if (pollId !== shown.current) {
        shown.current = pollId
        router.refresh()
      }
    }

    const channel = supabase
      .channel(`event-${eventId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'events', filter: `id=eq.${eventId}` },
        (payload) => onCurrent((payload.new as { current_poll_id: number | null }).current_poll_id ?? null)
      )
      .subscribe()

    const backup = setInterval(async () => {
      const { data } = await supabase.from('events').select('current_poll_id').eq('id', eventId).maybeSingle()
      if (data) onCurrent(data.current_poll_id)
    }, BACKUP_CHECK_MS)

    return () => {
      clearInterval(backup)
      void supabase.removeChannel(channel)
    }
  }, [eventId, router])

  return null
}
