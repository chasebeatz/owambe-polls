'use client'

import { useEffect, useRef, useState } from 'react'

import { createClient } from '@/lib/supabase/client'

// Only these emoji are sent or shown: never trust what arrives over the wire.
export const REACTIONS = ['🔥', '😂', '👏', '💃', '🎉', '😍'] as const
const ALLOWED = new Set<string>(REACTIONS)
const COOLDOWN_MS = 600
const MAX_ON_SCREEN = 40

const channelName = (pollId: number) => `reactions:poll-${pollId}`

/** Guests' phones: a row of emoji buttons that fly up the big screen. */
export function ReactionBar({ pollId }: { pollId: number }) {
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>['channel']> | null>(null)
  const lastSent = useRef(0)
  const [pressed, setPressed] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase.channel(channelName(pollId)).subscribe()
    channelRef.current = channel
    return () => {
      channelRef.current = null
      void supabase.removeChannel(channel)
    }
  }, [pollId])

  function send(emoji: string, at: number) {
    const now = at
    if (now - lastSent.current < COOLDOWN_MS) return
    lastSent.current = now
    setPressed(emoji)
    setTimeout(() => setPressed(null), 250)
    void channelRef.current?.send({ type: 'broadcast', event: 'react', payload: { emoji } })
  }

  return (
    <div className="card-dark p-4">
      <p className="mb-3 text-center text-sm font-bold uppercase tracking-[0.2em] text-gold-300">
        Hype the big screen
      </p>
      <div className="grid grid-cols-6 gap-2">
        {REACTIONS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={(e) => send(emoji, e.timeStamp)}
            aria-label={`Send ${emoji}`}
            className={`react-btn aspect-square rounded-2xl bg-plum-800 text-3xl transition active:scale-90 ${
              pressed === emoji ? 'scale-125 bg-plum-600' : ''
            }`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  )
}

type Floater = { id: number; emoji: string; left: number; size: number }

/** The Present screen: emoji float up from the bottom as guests send them. */
export function ReactionStream({ pollId }: { pollId: number }) {
  const [floaters, setFloaters] = useState<Floater[]>([])
  const nextId = useRef(0)

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(channelName(pollId))
      .on('broadcast', { event: 'react' }, ({ payload }) => {
        const emoji = typeof payload?.emoji === 'string' ? payload.emoji : ''
        if (!ALLOWED.has(emoji)) return
        const id = nextId.current++
        const floater = { id, emoji, left: 4 + Math.random() * 88, size: 2.5 + Math.random() * 2 }
        setFloaters((list) => [...list.slice(-(MAX_ON_SCREEN - 1)), floater])
        setTimeout(() => setFloaters((list) => list.filter((f) => f.id !== id)), 3300)
      })
      .subscribe()
    return () => {
      void supabase.removeChannel(channel)
    }
  }, [pollId])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-screen overflow-hidden">
      {floaters.map((f) => (
        <span
          key={f.id}
          className="reaction-float absolute bottom-4"
          style={{ left: `${f.left}%`, fontSize: `${f.size}rem` }}
        >
          {f.emoji}
        </span>
      ))}
    </div>
  )
}
