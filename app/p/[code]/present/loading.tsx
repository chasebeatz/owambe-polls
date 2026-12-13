// Shown instantly while the Present screen loads the poll (its own boundary,
// so navigating here from the dashboard or the vote page doesn't block).
export default function Loading() {
  return (
    <main className="ankara-page flex flex-1 items-center justify-center px-6">
      <p className="font-display animate-pulse text-5xl font-black text-gold-400">Setting up the big screen… 🎶</p>
    </main>
  )
}
