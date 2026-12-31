"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NAV_ITEMS } from "@/data/portfolio";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import {
  BOTANICAL_EASE,
  RollText,
} from "@/components/motion/KineticPrimitives";

function YzMonogram({ dark }: { dark: boolean }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="h-7 w-7 shrink-0"
    >
      <rect
        width="64"
        height="64"
        rx="16"
        fill={dark ? "#F4ECE1" : "#161412"}
      />
      <path
        d="M12 16 H48 L22 48 H12 L34 23 H12 Z"
        fill={dark ? "#161412" : "#F4ECE1"}
      />
      <path
        d="M24 23 L32 34 L48 16 H52 L32 41 L20 23 Z"
        fill={dark ? "#A93E18" : "#E09B6B"}
      />
      <path
        d="M35 48 H52 V41 H41 Z"
        fill={dark ? "#A93E18" : "#E09B6B"}
      />
    </svg>
  );
}

export function Navbar() {
  const { lang, setLang, t, activeTheme, scrollToTarget } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");
  const navRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const isPine = activeTheme === "pine";

  useEffect(() => {
    let rafId = 0;

    const syncScroll = () => {
      rafId = 0;
      setScrolled(window.scrollY > 40);

      const threshold = 180;
      let current = NAV_ITEMS[0].id;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = item.id;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        current = NAV_ITEMS[NAV_ITEMS.length - 1].id;
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (
        navRef.current &&
        e.target instanceof Node &&
        !navRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    };

    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = (e: MediaQueryListEvent) => {
      if (e.matches) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
      mq.removeEventListener("change", onMq);
    };
  }, [menuOpen]);

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setActiveId(id);
    setMenuOpen(false);
    scrollToTarget(`#${id}`);

    const target = document.getElementById(id);
    if (target) {
      window.setTimeout(() => {
        target.focus({ preventScroll: true });
      }, 220);
    }
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:px-5">
      <nav
        ref={navRef}
        aria-label={t("Primary navigation", "Navigasi utama")}
        className={`pointer-events-auto mx-auto rounded-[28px] border backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
          scrolled
            ? "max-w-4xl shadow-[0_14px_40px_-20px_rgba(22,20,18,0.42)]"
            : "max-w-6xl shadow-[0_6px_24px_-16px_rgba(22,20,18,0.18)]"
        } ${
          isPine
            ? "border-[var(--mint)]/18 bg-[var(--pine)]/86 text-[var(--mint)]"
            : "border-[var(--pine)]/12 bg-[var(--paper-2)]/86 text-[var(--pine)]"
        }`}
      >
        <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-5 md:grid md:grid-cols-[1fr_auto_1fr]">
          {/* Brand mark */}
          <a
            href="#home"
            onClick={(e) => handleJump(e, "home")}
            className="roll-host inline-flex min-h-11 items-center gap-2.5 justify-self-start rounded-full px-1.5 text-sm font-bold tracking-[-0.02em]"
          >
            <YzMonogram dark={isPine} />
            <RollText>Yazid</RollText>
          </a>

          {/* Centered desktop nav links */}
          <ul className="hidden items-center justify-center gap-1 justify-self-center md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleJump(e, item.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`roll-host relative inline-flex min-h-10 items-center rounded-full px-3.5 py-1.5 text-[13.5px] transition-colors duration-200 ${
                      isActive
                        ? isPine
                          ? "font-semibold text-[var(--pine)]"
                          : "font-semibold text-[var(--mint)]"
                        : isPine
                          ? "text-[var(--mint)]/75 hover:text-[var(--mint)]"
                          : "text-[var(--fog)] hover:text-[var(--pine)]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill-active"
                        transition={{ duration: 0.32, ease: BOTANICAL_EASE }}
                        className={`absolute inset-0 rounded-full ${
                          isPine ? "bg-[var(--mint)]" : "bg-[var(--pine)]"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">
                      <RollText>{item.label[lang]}</RollText>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Right controls: EN|ID toggle + Mobile trigger */}
          <div className="flex items-center justify-end gap-2 justify-self-end">

            <div
              role="group"
              aria-label={t("Language selector", "Pilihan bahasa")}
              className={`inline-flex items-center rounded-full border p-0.5 font-mono text-[11px] font-medium ${
                isPine
                  ? "border-[var(--mint)]/22 bg-[var(--pine-2)]/40"
                  : "border-[var(--pine)]/15 bg-[var(--paper)]/80"
              }`}
            >
              {(["en", "id"] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    aria-pressed={active}
                    className={`min-h-11 min-w-11 rounded-full px-2.5 uppercase transition-colors duration-200 md:min-h-10 md:min-w-10 ${
                      active
                        ? isPine
                          ? "bg-[var(--mint)] font-semibold text-[var(--pine)]"
                          : "bg-[var(--pine)] font-semibold text-[var(--mint)]"
                        : isPine
                          ? "text-[var(--mint)]/70 hover:text-[var(--mint)]"
                          : "text-[var(--fog)] hover:text-[var(--pine)]"
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                menuOpen
                  ? t("Close navigation menu", "Tutup menu navigasi")
                  : t("Open navigation menu", "Buka menu navigasi")
              }
              className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-3 text-xs font-semibold transition-colors md:hidden ${
                isPine
                  ? "border-[var(--mint)]/25 bg-[var(--pine)] text-[var(--mint)]"
                  : "border-[var(--pine)]/20 bg-[var(--paper-2)] text-[var(--pine)]"
              }`}
            >
              {menuOpen ? t("Close", "Tutup") : "Menu"}
            </button>
          </div>
        </div>

        {/* Accessible Mobile Dropdown */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: BOTANICAL_EASE }}
              className={`overflow-hidden border-t md:hidden ${
                isPine
                  ? "border-[var(--mint)]/15"
                  : "border-[var(--pine)]/10"
              }`}
            >
              <ul className="flex flex-col gap-1 px-3 py-3">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => handleJump(e, item.id)}
                        aria-current={isActive ? "location" : undefined}
                        className={`flex min-h-11 items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? isPine
                              ? "bg-[var(--mint)] text-[var(--pine)]"
                              : "bg-[var(--pine)] text-[var(--mint)]"
                            : isPine
                              ? "text-[var(--mint)]/85 hover:bg-[var(--mint)]/10"
                              : "text-[var(--pine)] hover:bg-[var(--paper)]"
                        }`}
                      >
                        <span>{item.label[lang]}</span>
                        <span className="font-mono text-xs opacity-60">
                          {item.index}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
