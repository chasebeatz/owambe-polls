import Link from 'next/link'

export default function EventNotFound() {
  return (
    <main className="ankara-page flex flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <p className="text-7xl" aria-hidden="true">🤷🏾</p>
      <h1 className="font-display text-5xl font-black text-gold-400 sm:text-7xl">Event not found</h1>
      <p className="max-w-md text-xl font-semibold text-cream-100">Check the link or scan the QR code again.</p>
      <Link href="/" className="btn btn-gold btn-lg">Go home</Link>
    </main>
  )
}
