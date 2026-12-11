import Image from "next/image";
import Link from "next/link";
import { PROFILE } from "@/data/portfolio";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="border-b border-[var(--border-subtle)] bg-white/95">
        <div className="flex h-16 w-full items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            aria-label="Back to portfolio"
            className="inline-flex min-h-11 items-center rounded-lg transition-opacity duration-150 hover:opacity-80"
          >
            <Image
              src="/logo.png"
              alt=""
              width={32}
              height={32}
              priority
              className="h-8 w-8 shrink-0 rounded object-contain"
            />
          </Link>
          <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
            404
          </span>
        </div>
      </header>

      <main
        id="main-content"
        className="flex flex-1 items-center px-5 py-16 sm:px-8 lg:px-12"
      >
        <div className="max-w-lg">
          <h1 className="text-balance text-[clamp(2rem,5vw,3rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
            Page not found
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            The route you requested does not exist on {PROFILE.name}&apos;s
            portfolio. Return to the main page to browse projects, experience,
            and contact details.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-3 text-sm font-medium text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
            >
              Back to portfolio
            </Link>
            <Link
              href="/#contact"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[var(--border-control)] bg-white px-5 py-3 text-sm font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--ink-primary)]"
            >
              Contact Yazid
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
