"use client";

import { useEffect, useState } from "react";

const DEFAULT_GREETING = "Hi, my name is Yazid Maulana Rizky.";
const START_DELAY_MS = 160;
const BASE_CHAR_DELAY_MS = 34;
const CHAR_JITTER_MS = 14;
const CURSOR_HOLD_AFTER_DONE_MS = 1100;

interface GreetingIntroProps {
  text?: string;
}

export function GreetingIntro({
  text = DEFAULT_GREETING,
}: GreetingIntroProps) {
  const [typedText, setTypedText] = useState("");
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let timerId: number | undefined;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        setTypedText(text);
        setShowCursor(false);
      }, 0);

      return () => {
        cancelled = true;
        if (timerId !== undefined) window.clearTimeout(timerId);
      };
    }

    let index = 0;

    const typeNext = () => {
      if (cancelled) return;
      index += 1;
      setTypedText(text.slice(0, index));

      if (index < text.length) {
        const variation = Math.round((Math.random() - 0.5) * CHAR_JITTER_MS);
        const delay = Math.max(22, BASE_CHAR_DELAY_MS + variation);
        timerId = window.setTimeout(typeNext, delay);
      } else {
        timerId = window.setTimeout(() => {
          if (!cancelled) {
            setShowCursor(false);
          }
        }, CURSOR_HOLD_AFTER_DONE_MS);
      }
    };

    timerId = window.setTimeout(typeNext, START_DELAY_MS);

    return () => {
      cancelled = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [text]);

  return (
    <p className="relative block text-base font-normal text-[var(--ink-secondary)] sm:text-lg">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible block select-none">
        {text}
        <span className="ml-0.5 inline-block">|</span>
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {typedText}
        {showCursor && (
          <span className="greeting-cursor ml-0.5 inline-block font-medium text-[var(--accent)]">
            |
          </span>
        )}
      </span>
    </p>
  );
}
