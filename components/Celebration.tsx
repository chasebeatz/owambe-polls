'use client'

import { useEffect } from 'react'

const pieces = ['🎉', '🥳', '✨', '🎊', '💃', '🕺', '🎶', '✨', '🎉', '🎊', '🥳', '👑']

// A short burst of falling emoji after a vote.
export default function Celebration() {
  useEffect(() => {
    // Drop ?voted=... from the address bar so a refresh doesn't celebrate again.
    const url = new URL(window.location.href)
    url.searchParams.delete('voted')
    window.history.replaceState(null, '', url)
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {pieces.map((piece, i) => (
        <span
          key={i}
          className="confetti-piece absolute -top-12 text-4xl"
          style={{ left: `${(i * 83) % 100}%`, animationDelay: `${(i % 6) * 0.15}s` }}
        >
          {piece}
        </span>
      ))}
    </div>
  )
}
