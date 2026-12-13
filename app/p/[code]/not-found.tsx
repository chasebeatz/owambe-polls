import Link from 'next/link'

export default function PollNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-gradient-to-br from-fuchsia-600 via-orange-500 to-yellow-400 px-6 py-16 text-center font-sans text-white">
      <p className="text-7xl" aria-hidden="true">🤷🏾</p>
      <h1 className="text-5xl font-black sm:text-7xl">Poll not found</h1>
      <p className="max-w-md text-xl font-semibold">Check the link or scan the QR code again.</p>
      <Link href="/" className="rounded-full bg-black px-8 py-4 text-xl font-black text-yellow-300">
        Go home
      </Link>
    </main>
  )
}
