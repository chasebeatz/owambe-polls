'use client'

import { useEffect, useState } from 'react'

function format(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

/** Ticking "m:ss" until `closesAt`. Shows `doneText` once time is up. */
export default function Countdown({
  closesAt,
  doneText = "Time's up",
  className = '',
}: {
  closesAt: string
  doneText?: string
  className?: string
}) {
  const end = new Date(closesAt).getTime()
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, 500)
    return () => clearInterval(timer)
  }, [end])

  // Before the first tick (server render), show nothing time-dependent.
  if (now === null) return <span className={className}>⏳</span>
  const left = end - now
  return (
    <span className={className} aria-live="off">
      {left > 0 ? `⏳ ${format(left)}` : doneText}
    </span>
  )
}
