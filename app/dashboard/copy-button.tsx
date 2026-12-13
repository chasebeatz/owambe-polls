'use client'

import { useState } from 'react'

// Copies the full share link (e.g. https://site/p/abc123) to the clipboard.
export default function CopyButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    const url = new URL(path, window.location.origin).toString()
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link:', url)
    }
  }

  return (
    <button type="button" onClick={copy} className="btn btn-teal btn-sm">
      {copied ? 'Copied! ✓' : 'Copy link'}
    </button>
  )
}
