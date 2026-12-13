import Link from 'next/link'

/** The Owambe Polls wordmark: gold diamond + chunky type. */
export default function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <Link
      href="/"
      className={`font-display inline-flex items-center gap-2.5 font-black tracking-tight text-cream-50 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-teal-400 ${
        size === 'lg' ? 'text-3xl' : 'text-xl'
      }`}
    >
      <span
        aria-hidden="true"
        className={`gem-spin inline-block rotate-45 border-2 border-plum-950 bg-gold-400 shadow-[3px_3px_0_var(--color-coral-500)] ${
          size === 'lg' ? 'h-6 w-6' : 'h-4 w-4'
        }`}
      />
      <span>
        Owambe<span className="text-gold-400"> Polls</span>
      </span>
      <span className="sr-only"> home</span>
    </Link>
  )
}
