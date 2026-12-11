"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { NAV_ITEMS } from "@/data/portfolio";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  // Position-based active section detection handles tall pinned runways reliably
  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      const threshold = 160;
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
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    const mq = window.matchMedia("(min-width: 768px)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    mq.addEventListener("change", handleMediaChange);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
      mq.removeEventListener("change", handleMediaChange);
    };
  }, [menuOpen]);

  const handleNavClick = (sectionId: string) => {
    setActiveId(sectionId);
    setMenuOpen(false);

    const target = document.getElementById(sectionId);
    if (target) {
      window.setTimeout(() => {
        target.focus({ preventScroll: true });
      }, 150);
    }
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md"
    >
      <div className="flex h-16 w-full items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <a
          href="#home"
          onClick={() => handleNavClick("home")}
          aria-label="Back to home"
          className="inline-flex min-h-11 min-w-0 items-center rounded-lg transition-opacity duration-150 hover:opacity-80"
        >
          <Image
            src="/logo.png"
            alt=""
            width={32}
            height={32}
            priority
            className="h-8 w-8 shrink-0 rounded object-contain"
          />
        </a>

        {/* Quiet desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative inline-flex min-h-11 items-center rounded-lg px-3.5 py-2 text-sm transition-colors duration-150 ${
                      isActive
                        ? "font-medium text-[var(--ink-primary)]"
                        : "font-normal text-[var(--ink-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-indicator"
                        transition={{
                          duration: 0.22,
                          ease: EDITORIAL_EASE,
                        }}
                        className="absolute inset-x-3.5 bottom-1.5 h-0.5 rounded-full bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Quiet mobile menu trigger */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--border-control)] bg-white px-3 text-sm font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] active:bg-[var(--surface-elevated)] md:hidden"
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            {menuOpen ? (
              <path
                d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M2.5 4.5H13.5M2.5 8H13.5M2.5 11.5H13.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Subtle 2px Cobalt scroll-progress hairline */}
      <div
        className="h-0.5 w-full bg-[var(--border-subtle)]"
        aria-hidden="true"
      >
        <motion.div
          className="h-full origin-left bg-[var(--accent)]"
          style={{ scaleX: smoothProgress }}
        />
      </div>

      {/* Accessible mobile drawer panel */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            key="mobile-nav-drawer"
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-b border-[var(--border-subtle)] bg-white shadow-[0_12px_28px_rgba(17,24,39,0.08)] md:hidden"
          >
            <div className="px-5 py-3">
              <ul className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={() => handleNavClick(item.id)}
                        aria-current={isActive ? "location" : undefined}
                        className={`flex min-h-11 items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${
                          isActive
                            ? "bg-[var(--surface-elevated)] font-medium text-[var(--ink-primary)]"
                            : "text-[var(--ink-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                            aria-hidden="true"
                          />
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
