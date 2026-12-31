"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import type { Locale, ThemeBand } from "@/data/portfolio";
import { shouldLenisPrevent } from "@/lib/portfolioLogic";

export const THEME_HEX: Record<ThemeBand, string> = {
  paper: "#f4f0e8",
  mint: "#efe3d0",
  "paper-2": "#fdfbf7",
  sage: "#eae4d9",
  pine: "#161412",
};

interface PortfolioContextValue {
  lang: Locale;
  setLang: (locale: Locale) => void;
  t: (en: string, id: string) => string;
  activeTheme: ThemeBand;
  bootDone: boolean;
  markBootDone: () => void;
  setInquirySubject: (subject: string) => void;
  subscribeInquiry: (listener: (subject: string) => void) => () => void;
  scrollToTarget: (target: string | number) => void;
  setScrollLocked: (locked: boolean) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used inside PortfolioShell");
  }
  return ctx;
}

function ScrollProgressHairline({ dark }: { dark: boolean }) {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 38,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: smooth }}
      className={`pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] origin-left transition-colors duration-500 ${
        dark ? "bg-[var(--mint)]" : "bg-[var(--moss)]"
      }`}
    />
  );
}

export function PortfolioShell({ children }: { children: ReactNode }) {
  const prefersReduced = useReducedMotion();
  const [lang, setLangState] = useState<Locale>("en");
  const [activeTheme, setActiveTheme] = useState<ThemeBand>("paper");
  const [bootDone, setBootDone] = useState<boolean>(false);
  const [scrollLocked, setScrollLocked] = useState<boolean>(false);

  const lenisRef = useRef<Lenis | null>(null);
  const inquiryListenersRef = useRef<Set<(subject: string) => void>>(new Set());

  const setInquirySubject = useCallback((subject: string) => {
    if (subject) {
      inquiryListenersRef.current.forEach((fn) => fn(subject));
    }
  }, []);

  const subscribeInquiry = useCallback(
    (listener: (subject: string) => void) => {
      inquiryListenersRef.current.add(listener);
      return () => {
        inquiryListenersRef.current.delete(listener);
      };
    },
    []
  );

  // Restore saved session language asynchronously after mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.sessionStorage.getItem("portozed-lang");
        if (saved === "en" || saved === "id") {
          setLangState(saved);
        }
      } catch {
        // Ignore storage failures
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setLang = useCallback((next: Locale) => {
    setLangState(next);
    try {
      window.sessionStorage.setItem("portozed-lang", next);
    } catch {
      // Ignore storage failures
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Dynamic scroll-triggered background theme morphing (Tawf Labs pattern)
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-theme]")
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const theme = entry.target.getAttribute("data-theme") as
              | ThemeBand
              | null;
            if (theme && theme in THEME_HEX) {
              setActiveTheme(theme);
            }
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.activeTheme = activeTheme;
    document.body.style.backgroundColor = THEME_HEX[activeTheme];
  }, [activeTheme]);

  // Lenis smooth scroll (disabled under reduced motion and before boot completes)
  useEffect(() => {
    if (prefersReduced || !bootDone) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      duration: 1.15,
      smoothWheel: true,
      prevent: shouldLenisPrevent,
    });
    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReduced, bootDone]);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (scrollLocked) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [scrollLocked, bootDone]);

  const scrollToTarget = useCallback(
    (target: string | number) => {
      if (typeof target === "number") {
        if (lenisRef.current && !prefersReduced) {
          lenisRef.current.scrollTo(target, { duration: 1.05 });
        } else {
          window.scrollTo({
            top: target,
            behavior: prefersReduced ? "auto" : "smooth",
          });
        }
        return;
      }

      const id = target.replace(/^#/, "");
      const el = document.getElementById(id);
      if (!el) return;

      // Snap sticky spatial #projects board flush to viewport top on desktop
      const isSpatialProjects =
        id === "projects" && window.innerWidth >= 1024 && !prefersReduced;
      const offset = isSpatialProjects ? 0 : -72;

      if (lenisRef.current && !prefersReduced) {
        lenisRef.current.scrollTo(el, { offset, duration: 1.1 });
      } else {
        const y = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({
          top: Math.max(0, y),
          behavior: prefersReduced ? "auto" : "smooth",
        });
      }
    },
    [prefersReduced]
  );

  const t = useCallback(
    (en: string, id: string) => (lang === "id" ? id : en),
    [lang]
  );

  const markBootDone = useCallback(() => setBootDone(true), []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      lang,
      setLang,
      t,
      activeTheme,
      bootDone,
      markBootDone,
      setInquirySubject,
      subscribeInquiry,
      scrollToTarget,
      setScrollLocked,
    }),
    [
      lang,
      setLang,
      t,
      activeTheme,
      bootDone,
      markBootDone,
      setInquirySubject,
      subscribeInquiry,
      scrollToTarget,
    ]
  );

  return (
    <MotionConfig reducedMotion="user">
      <PortfolioContext.Provider value={value}>
        <div
          className="relative flex min-h-screen flex-col transition-colors duration-1000 ease-[cubic-bezier(.65,0,.35,1)]"
          style={{ backgroundColor: THEME_HEX[activeTheme] }}
        >
          <ScrollProgressHairline dark={activeTheme === "pine"} />
          {children}
        </div>
      </PortfolioContext.Provider>
    </MotionConfig>
  );
}
