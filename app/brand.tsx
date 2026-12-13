import Link from 'next/link'

export default function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 text-2xl font-black tracking-tight text-white focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      <span aria-hidden="true">🎉</span>
      Owambe Polls
      <span className="sr-only"> home</span>
    </Link>
  )
}
