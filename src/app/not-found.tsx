import Link from "next/link";
import { PROFILE } from "@/data/portfolio";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--pine)]">
      <header className="border-b border-[var(--pine)]/12 bg-[var(--paper-2)]/90">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 font-display text-sm font-bold tracking-[-0.02em] text-[var(--pine)] transition-opacity hover:opacity-75"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--pine)] font-mono text-xs text-[var(--mint)]">
              {PROFILE.shortMark}
            </span>
            <span>Yazid</span>
          </Link>
          <span className="font-mono text-xs tabular-nums text-[var(--fog)]">
            404
          </span>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-7xl flex-1 items-center px-5 py-16 sm:px-8 lg:px-12"
      >
        <div className="max-w-lg">
          <h1 className="font-display text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-[1.04] tracking-[-0.04em] text-[var(--pine)]">
            Page not found
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[var(--fog)] sm:text-base">
            This route does not exist on {PROFILE.name}&apos;s portfolio. Return
            to the main page to view projects, experience, and contact details.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--pine)] px-6 py-3 text-sm font-semibold text-[var(--mint)] transition-opacity hover:opacity-90"
            >
              Back to portfolio
            </Link>
            <Link
              href="/#contact"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--pine)]/25 bg-[var(--paper-2)] px-6 py-3 text-sm font-semibold text-[var(--pine)] transition-colors hover:border-[var(--pine)]"
            >
              Write to Yazid
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
