"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  CONTACT,
  PROFILE,
  TELEMETRY_ITEMS,
  type Locale,
} from "@/data/portfolio";
import {
  validateFields,
  type ErrorCode,
  type FormErrorCodes,
  type FormFields,
} from "@/lib/portfolioLogic";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import {
  MaskLines,
  Reveal,
  RollText,
  useJakartaTime,
} from "@/components/motion/KineticPrimitives";
import DartSendButton, {
  type DartSendButtonHandle,
} from "@/components/ui/dart-send-button";

type CopyState = "idle" | "copied" | "error";

function getErrorCopy(code: ErrorCode, lang: Locale): string {
  const messages: Record<ErrorCode, { en: string; id: string }> = {
    name_required: {
      en: "Please add your name so I know who is writing.",
      id: "Isi nama Anda supaya saya tahu siapa yang menghubungi.",
    },
    email_required: {
      en: "Please add your email so I can reply.",
      id: "Isi alamat email Anda supaya saya bisa membalas.",
    },
    email_invalid: {
      en: "That does not look like a valid email (try name@domain.com).",
      id: "Format email belum tepat (contoh: nama@domain.com).",
    },
    subject_required: {
      en: "Add a short subject, like a role or project name.",
      id: "Tambahkan subjek singkat, misalnya nama peran atau proyek.",
    },
    message_short: {
      en: "Write at least 10 characters so I have enough context to reply.",
      id: "Tulis minimal 10 karakter agar konteks pesannya cukup jelas.",
    },
  };
  return messages[code][lang];
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  return ok;
}

function LiveTelemetryPill() {
  const prefersReduced = useReducedMotion();
  const { lang, t } = usePortfolio();
  const [idx, setIdx] = useState(0);
  const [inView, setInView] = useState(false);
  const pillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = pillRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReduced || !inView) return;
    const id = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % TELEMETRY_ITEMS.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [prefersReduced, inView]);

  const item = TELEMETRY_ITEMS[idx];

  return (
    <div
      ref={pillRef}
      aria-hidden="true"
      className="mt-8 flex flex-col items-center"
    >
      <div className="flex w-full max-w-[380px] items-center gap-3 rounded-full border border-[var(--mint)]/18 bg-white/[0.06] px-4 py-3 font-mono text-xs backdrop-blur-md sm:w-auto sm:min-w-[340px] sm:px-5">
        <span className="font-semibold text-[var(--mint-strong)]">
          {item.prefix}
        </span>

        <span className="relative inline-block h-[18px] w-[142px] shrink-0 overflow-hidden text-left">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={item.code}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
              className="absolute inset-0 text-[var(--paper-2)]"
            >
              {item.code}
            </motion.span>
          </AnimatePresence>
        </span>

        <span className="ml-auto font-sans text-[11px] font-medium text-[var(--pine-muted)]">
          {item.tag[lang]}
        </span>

        <span className="flex gap-1.5" key={`dots-${idx}`}>
          {[0, 1, 2].map((dot) => (
            <motion.i
              key={dot}
              initial={
                prefersReduced
                  ? false
                  : { backgroundColor: "rgba(244,236,225,0.22)" }
              }
              animate={{ backgroundColor: "#f4ece1" }}
              transition={{
                delay: prefersReduced ? 0 : 0.35 + dot * 0.5,
                duration: 0.28,
              }}
              className="block h-2 w-2 rounded-full"
            />
          ))}
        </span>
      </div>

      <p className="mt-3 font-mono text-[11px] text-[var(--pine-muted)]">
        {t(
          "Architecture  ·  Production  ·  Collaboration",
          "Arsitektur  ·  Produksi  ·  Kolaborasi"
        )}
      </p>
    </div>
  );
}

export function ContactSection() {
  const prefersReduced = useReducedMotion();
  const { lang, t, subscribeInquiry } = usePortfolio();
  const wibTime = useJakartaTime(true);

  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end end"],
  });
  const auraScale = useTransform(scrollYProgress, [0, 1], [0.45, 1.15]);

  const [copyEmailState, setCopyEmailState] = useState<CopyState>("idle");
  const [copyDraftState, setCopyDraftState] = useState<CopyState>("idle");
  const [fields, setFields] = useState<FormFields>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errorCodes, setErrorCodes] = useState<FormErrorCodes>({});
  const [submitStatus, setSubmitStatus] = useState<"idle" | "dispatched">(
    "idle"
  );

  const emailTimerRef = useRef<number | null>(null);
  const draftTimerRef = useRef<number | null>(null);
  const dartRef = useRef<DartSendButtonHandle>(null);

  // Carry over subject from Project Detail Modal cleanly via subscription
  useEffect(() => {
    return subscribeInquiry((nextSubject) => {
      setFields((prev) => ({ ...prev, subject: nextSubject }));
      setErrorCodes((prev) => {
        if (!prev.subject) return prev;
        const next = { ...prev };
        delete next.subject;
        return next;
      });
    });
  }, [subscribeInquiry]);

  useEffect(() => {
    return () => {
      if (emailTimerRef.current !== null) {
        window.clearTimeout(emailTimerRef.current);
      }
      if (draftTimerRef.current !== null) {
        window.clearTimeout(draftTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      const ok = await copyTextSafe(CONTACT.email);
      if (!ok) throw new Error("Copy failed");
      setCopyEmailState("copied");
    } catch {
      setCopyEmailState("error");
    }

    if (emailTimerRef.current !== null) {
      window.clearTimeout(emailTimerRef.current);
    }
    emailTimerRef.current = window.setTimeout(() => {
      setCopyEmailState("idle");
    }, 3200);
  };

  const buildDraftText = () =>
    [
      `To: ${CONTACT.email}`,
      `Subject: ${fields.subject.trim()}`,
      `From: ${fields.name.trim()} <${fields.email.trim()}>`,
      "",
      fields.message.trim(),
    ].join("\n");

  const handleFieldChange = (key: keyof FormFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (errorCodes[key]) {
      setErrorCodes((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitStatus === "dispatched") {
      setSubmitStatus("idle");
    }
  };

  const handleValidateAndDispatch = (): boolean => {
    const nextErrors = validateFields(fields);
    if (Object.keys(nextErrors).length > 0) {
      setErrorCodes(nextErrors);
      setSubmitStatus("idle");
      const firstKey = Object.keys(nextErrors)[0] as keyof FormFields;
      document.getElementById(`contact-${firstKey}`)?.focus();
      return false;
    }

    setErrorCodes({});
    const subjectParam = encodeURIComponent(fields.subject.trim());
    const bodyParam = encodeURIComponent(
      `Hi Yazid,\n\n${fields.message.trim()}\n\nBest regards,\n${fields.name.trim()}\n(${fields.email.trim()})`
    );

    const mailtoHref = `mailto:${CONTACT.email}?subject=${subjectParam}&body=${bodyParam}`;
    setSubmitStatus("dispatched");

    const anchor = document.createElement("a");
    anchor.href = mailtoHref;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return true;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dartRef.current?.trigger();
  };

  const handleCopyDraft = async () => {
    const nextErrors = validateFields(fields);
    if (Object.keys(nextErrors).length > 0) {
      setErrorCodes(nextErrors);
      setSubmitStatus("idle");
      const firstKey = Object.keys(nextErrors)[0] as keyof FormFields;
      document.getElementById(`contact-${firstKey}`)?.focus();
      return;
    }

    try {
      const ok = await copyTextSafe(buildDraftText());
      if (!ok) throw new Error("Copy failed");
      setCopyDraftState("copied");
    } catch {
      setCopyDraftState("error");
    }

    if (draftTimerRef.current !== null) {
      window.clearTimeout(draftTimerRef.current);
    }
    draftTimerRef.current = window.setTimeout(() => {
      setCopyDraftState("idle");
    }, 3200);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      tabIndex={-1}
      data-theme="pine"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden bg-[var(--pine)] px-5 pb-20 pt-24 text-[var(--mint)] sm:px-8 sm:pt-36 lg:px-12"
    >
      {/* Scroll-scaling radial Warm Amber / Terracotta aura */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { scale: auraScale }}
        className="pointer-events-none absolute left-1/2 top-[22%] h-[58rem] w-[58rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(224,155,107,0.22),rgba(169,62,24,0.14)_42%,transparent_70%)] will-change-transform"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Centered Tawf Finale Header + Live Telemetry Pill */}
        <div className="flex flex-col items-center text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--pine-muted)]">
            {t("Direct Contact · Jakarta WIB", "Kontak Langsung · Jakarta WIB")}
          </p>

          <h2
            id="contact-heading"
            className="mt-5 max-w-4xl font-display text-[clamp(2.2rem,8vw,6.2rem)] font-extrabold leading-[0.92] tracking-[-0.055em] text-[var(--mint)]"
          >
            <MaskLines lines={[CONTACT.heading[lang]]} />
          </h2>

          <p className="mt-6 max-w-[44ch] text-base leading-relaxed text-[var(--pine-muted)] sm:text-lg">
            {CONTACT.subheading[lang]}
          </p>

          <LiveTelemetryPill />
        </div>

        {/* Contact Grid: Left direct channels, Right Paper-2 folder form */}
        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <Reveal delay={0.04}>
              <div className="space-y-3.5">
                {/* Copy Email Card */}
                <div className="rounded-[22px] border border-[var(--mint)]/16 bg-white/[0.04] p-5 backdrop-blur-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pine-muted)]">
                        Email
                      </p>
                      <p className="mt-1 truncate text-base font-semibold text-[var(--mint)]">
                        {CONTACT.email}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      data-cursor={t("Copy", "Salin")}
                      aria-label={t(
                        `Copy ${CONTACT.email}`,
                        `Salin ${CONTACT.email}`
                      )}
                      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-[var(--mint)] px-4 py-2 text-xs font-semibold text-[var(--pine)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
                    >
                      {copyEmailState === "copied"
                        ? t("Copied ✓", "Tersalin ✓")
                        : t("Copy", "Salin")}
                    </button>
                  </div>

                  <div aria-live="polite" role="status">
                    {copyEmailState === "copied" && (
                      <p className="mt-2.5 text-xs font-medium text-[var(--success-dark)]">
                        {t(
                          `Copied ${CONTACT.email} to clipboard.`,
                          `${CONTACT.email} berhasil disalin.`
                        )}
                      </p>
                    )}
                    {copyEmailState === "error" && (
                      <p className="mt-2.5 text-xs font-medium text-[var(--danger-dark)]">
                        {t(
                          `Clipboard blocked. Use Open mail or copy ${CONTACT.email} manually.`,
                          `Akses clipboard diblokir. Gunakan Buka email atau salin ${CONTACT.email} manual.`
                        )}
                      </p>
                    )}
                  </div>
                </div>

                {/* Direct Mail Client */}
                <div className="flex items-center justify-between gap-3 rounded-[22px] border border-[var(--mint)]/16 bg-white/[0.04] p-5 backdrop-blur-sm">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pine-muted)]">
                      {t("Direct Channel", "Saluran Langsung")}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--mint)]">
                      {t(
                        "Launch default mail client",
                        "Buka aplikasi email bawaan"
                      )}
                    </p>
                  </div>
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-[var(--mint)]/28 px-4 py-2 text-xs font-semibold text-[var(--mint)] transition-colors hover:border-[var(--mint)] hover:bg-[var(--mint)]/10"
                  >
                    {t("Open mail", "Buka email")}
                  </a>
                </div>

                {/* Location & Live Jakarta WIB Clock */}
                <div className="flex items-center justify-between gap-3 rounded-[22px] border border-[var(--mint)]/16 bg-white/[0.04] p-5 backdrop-blur-sm">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pine-muted)]">
                      {t("Location & Local Time", "Lokasi & Waktu Lokal")}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--mint)]">
                      {PROFILE.location}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-medium tabular-nums text-[var(--mint-strong)]">
                    {wibTime ? `${wibTime} WIB` : "UTC+7"}
                  </span>
                </div>
              </div>

              {/* Verified Profiles with BuiltByValentino RollText */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {CONTACT.profiles.map((profile) =>
                  profile.url ? (
                    <a
                      key={profile.id}
                      href={profile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor={t("Open", "Buka")}
                      className="roll-host inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--mint)]/28 bg-white/[0.04] px-5 py-2 text-sm font-semibold text-[var(--mint)] transition-colors hover:border-[var(--mint)] hover:bg-[var(--mint)] hover:text-[var(--pine)]"
                    >
                      <RollText>{profile.label}</RollText>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null
                )}
              </div>
            </Reveal>
          </div>

          {/* Right Column: Paper-2 Layered Folder Form + Deep Pine DartSendButton */}
          <div className="lg:col-span-7">
            <Reveal delay={0.08}>
              <div className="relative pt-2 text-[var(--pine)]">
                <div className="relative flex items-end justify-between">
                  <div className="relative z-20 inline-flex items-center gap-2 rounded-t-2xl border-x border-t border-[var(--pine)]/15 bg-[var(--paper-2)] px-4 py-2.5">
                    <span
                      className="h-2 w-2 rounded-full bg-[var(--moss)]"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-xs font-semibold text-[var(--pine)]">
                      direct-message.folder
                    </span>
                  </div>

                  <div
                    className="pointer-events-none absolute bottom-0 left-6 right-0 top-2.5 z-0 rounded-t-2xl border-x border-t border-[var(--mint)]/20 bg-[var(--mint)]/25"
                    aria-hidden="true"
                  />
                </div>

                <div className="relative z-10 -mt-px overflow-visible rounded-b-[26px] rounded-tr-[26px] border border-[var(--pine)]/15 bg-[var(--paper-2)] p-6 shadow-[0_28px_70px_-28px_rgba(0,0,0,0.55)] sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--pine)]/12 pb-4">
                    <p className="font-display text-base font-bold tracking-[-0.02em] text-[var(--pine)]">
                      {t("Draft an email", "Susun draf email")}
                    </p>
                    <span className="font-mono text-[11px] text-[var(--fog)]">
                      {t(
                        "Opens your email app · Nothing stored here",
                        "Membuka aplikasi email · Tidak disimpan di server"
                      )}
                    </span>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-6 space-y-5"
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-[var(--pine)]"
                        >
                          {t("Your name", "Nama Anda")}
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          required
                          value={fields.name}
                          onChange={(e) =>
                            handleFieldChange("name", e.target.value)
                          }
                          placeholder={t("Your name", "Nama lengkap Anda")}
                          aria-invalid={Boolean(errorCodes.name)}
                          aria-describedby={
                            errorCodes.name ? "contact-name-error" : undefined
                          }
                          className="mt-2 block min-h-11 w-full rounded-xl border border-[var(--pine)]/22 bg-[var(--paper)] px-3.5 py-2.5 text-sm text-[var(--pine)] placeholder:text-[var(--fog)] transition-colors focus:border-[var(--moss)] focus:bg-[var(--paper-2)]"
                        />
                        {errorCodes.name && (
                          <p
                            id="contact-name-error"
                            role="alert"
                            className="mt-1.5 text-xs font-medium text-[var(--danger)]"
                          >
                            {getErrorCopy(errorCodes.name, lang)}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-[var(--pine)]"
                        >
                          {t("Email address", "Alamat email")}
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={fields.email}
                          onChange={(e) =>
                            handleFieldChange("email", e.target.value)
                          }
                          placeholder="you@domain.com"
                          aria-invalid={Boolean(errorCodes.email)}
                          aria-describedby={
                            errorCodes.email ? "contact-email-error" : undefined
                          }
                          className="mt-2 block min-h-11 w-full rounded-xl border border-[var(--pine)]/22 bg-[var(--paper)] px-3.5 py-2.5 text-sm text-[var(--pine)] placeholder:text-[var(--fog)] transition-colors focus:border-[var(--moss)] focus:bg-[var(--paper-2)]"
                        />
                        {errorCodes.email && (
                          <p
                            id="contact-email-error"
                            role="alert"
                            className="mt-1.5 text-xs font-medium text-[var(--danger)]"
                          >
                            {getErrorCopy(errorCodes.email, lang)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold text-[var(--pine)]"
                      >
                        {t("Subject", "Subjek")}
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        required
                        value={fields.subject}
                        onChange={(e) =>
                          handleFieldChange("subject", e.target.value)
                        }
                        placeholder={t(
                          "Internship opportunity or project collaboration",
                          "Peluang magang atau kolaborasi proyek"
                        )}
                        aria-invalid={Boolean(errorCodes.subject)}
                        aria-describedby={
                          errorCodes.subject
                            ? "contact-subject-error"
                            : undefined
                        }
                        className="mt-2 block min-h-11 w-full rounded-xl border border-[var(--pine)]/22 bg-[var(--paper)] px-3.5 py-2.5 text-sm text-[var(--pine)] placeholder:text-[var(--fog)] transition-colors focus:border-[var(--moss)] focus:bg-[var(--paper-2)]"
                      />
                      {errorCodes.subject && (
                        <p
                          id="contact-subject-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[var(--danger)]"
                        >
                          {getErrorCopy(errorCodes.subject, lang)}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-[var(--pine)]"
                      >
                        {t("Message", "Pesan")}
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        required
                        value={fields.message}
                        onChange={(e) =>
                          handleFieldChange("message", e.target.value)
                        }
                        placeholder={t(
                          "Tell me about the role, timeline, or project you have in mind",
                          "Ceritakan peran, jadwal, atau proyek yang sedang Anda siapkan"
                        )}
                        aria-invalid={Boolean(errorCodes.message)}
                        aria-describedby={
                          errorCodes.message
                            ? "contact-message-error"
                            : undefined
                        }
                        className="mt-2 block w-full resize-y rounded-xl border border-[var(--pine)]/22 bg-[var(--paper)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--pine)] placeholder:text-[var(--fog)] transition-colors focus:border-[var(--moss)] focus:bg-[var(--paper-2)]"
                      />
                      {errorCodes.message && (
                        <p
                          id="contact-message-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[var(--danger)]"
                        >
                          {getErrorCopy(errorCodes.message, lang)}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <DartSendButton
                        ref={dartRef}
                        theme="light"
                        label={t("Open email", "Buka email")}
                        ariaLabel={t(
                          "Open draft in email app",
                          "Buka draf di aplikasi email"
                        )}
                        sentLabel={t("Opened", "Dibuka")}
                        holdMs={1800}
                        onSend={handleValidateAndDispatch}
                      />

                      <button
                        type="button"
                        onClick={handleCopyDraft}
                        className="inline-flex h-12 items-center justify-center rounded-full border border-[var(--pine)]/24 bg-[var(--paper-2)] px-5 text-sm font-semibold text-[var(--pine)] transition-colors hover:border-[var(--pine)] hover:bg-[var(--paper)]"
                      >
                        {copyDraftState === "copied"
                          ? t("Draft copied ✓", "Draf tersalin ✓")
                          : t("Copy draft", "Salin draf")}
                      </button>
                    </div>

                    <div aria-live="polite" role="status" className="min-h-5">
                      {submitStatus === "dispatched" && (
                        <p className="rounded-xl border border-[var(--moss)]/25 bg-[var(--mint)]/45 px-3.5 py-2.5 text-xs font-medium text-[var(--pine)]">
                          {t(
                            `Your email app should open with a pre-filled draft to ${CONTACT.email}. Review it and hit Send there, or click Copy draft to paste into webmail.`,
                            `Aplikasi email Anda akan terbuka dengan draf ke ${CONTACT.email}. Periksa lalu kirim dari sana, atau klik Salin draf untuk ditempel di webmail.`
                          )}
                        </p>
                      )}
                      {copyDraftState === "copied" && (
                        <p className="mt-2 text-xs font-medium text-[var(--success)]">
                          {t(
                            "Draft copied. Paste it into your email app and send.",
                            "Draf tersalin. Tempel di aplikasi email Anda lalu kirim."
                          )}
                        </p>
                      )}
                      {copyDraftState === "error" && (
                        <p className="mt-2 text-xs font-medium text-[var(--danger)]">
                          {t(
                            "Clipboard blocked. Click Open email instead or copy the address on the left.",
                            "Akses clipboard diblokir. Klik Buka email atau salin alamat email di sebelah kiri."
                          )}
                        </p>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
