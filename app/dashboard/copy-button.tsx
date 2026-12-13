'use client'

import { useState } from 'react'

// Copies the full share link (e.g. https://site/p/abc123) to the clipboard.
export default function CopyButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).toString())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link:', new URL(path, window.location.origin).toString())
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="rounded-full border-2 border-black bg-yellow-300 px-4 py-1.5 text-sm font-black text-black transition hover:bg-yellow-200"
    >
      {copied ? 'Copied!' : 'Copy'}
    </button>
  )
}
