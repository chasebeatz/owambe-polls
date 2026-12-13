import Logo from './Logo'
import PartyBackdrop from './PartyBackdrop'

/** Page frame for guests' phones: Ankara backdrop, border strips, logo. */
export default function GuestFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="ankara-page flex flex-1 flex-col">
      <PartyBackdrop />
      <div className="ankara-strip" />
      <div className="mx-auto w-full max-w-2xl flex-1 px-5 py-7 sm:py-10">
        <div className="mb-8">
          <Logo />
        </div>
        {children}
      </div>
      <div className="ankara-strip rotate-180" />
    </main>
  )
}
