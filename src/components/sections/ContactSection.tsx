"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CONTACT, PROFILE } from "@/data/portfolio";
import { trackPortfolioEvent } from "@/lib/analytics";
import { Reveal } from "@/components/motion/MotionPrimitives";
import DartSendButton, {
  type DartSendButtonHandle,
} from "@/components/ui/dart-send-button";

type CopyState = "idle" | "copied" | "error";

interface FormFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormFields, string>>;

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

function validateFields(fields: FormFields): FormErrors {
  const errors: FormErrors = {};
  if (!fields.name.trim()) {
    errors.name = "Please enter your name.";
  }
  const emailVal = fields.email.trim();
  if (!emailVal) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
    errors.email =
      "Please enter a valid email address (for example name@domain.com).";
  }
  if (!fields.subject.trim()) {
    errors.subject = "Please enter a short subject.";
  }
  if (fields.message.trim().length < 10) {
    errors.message = "Please write at least 10 characters in your message.";
  }
  return errors;
}

export function ContactSection() {
  const [copyEmailState, setCopyEmailState] = useState<CopyState>("idle");
  const [copyDraftState, setCopyDraftState] = useState<CopyState>("idle");
  const [fields, setFields] = useState<FormFields>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitStatus, setSubmitStatus] = useState<"idle" | "dispatched">(
    "idle"
  );

  const emailTimerRef = useRef<number | null>(null);
  const draftTimerRef = useRef<number | null>(null);
  const dartRef = useRef<DartSendButtonHandle>(null);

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
      trackPortfolioEvent("contact_copy_email");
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
    if (errors[key]) {
      setErrors((prev) => {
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
      setErrors(nextErrors);
      setSubmitStatus("idle");
      const firstKey = Object.keys(nextErrors)[0] as keyof FormFields;
      document.getElementById(`contact-${firstKey}`)?.focus();
      return false;
    }

    setErrors({});
    const subjectParam = encodeURIComponent(fields.subject.trim());
    const bodyParam = encodeURIComponent(
      `Hi Yazid,\n\n${fields.message.trim()}\n\nBest regards,\n${fields.name.trim()}\n(${fields.email.trim()})`
    );

    const mailtoHref = `mailto:${CONTACT.email}?subject=${subjectParam}&body=${bodyParam}`;
    trackPortfolioEvent("contact_mailto_click");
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
      setErrors(nextErrors);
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
      tabIndex={-1}
      aria-labelledby="contact-heading"
      className="relative bg-white py-20 sm:py-24"
    >
      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="contact-heading"
              className="text-balance text-[clamp(2rem,4vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[var(--ink-primary)]"
            >
              Let us work together
            </h2>

            <p className="inline-flex w-fit items-center gap-2 rounded-lg border border-[var(--success-border)] bg-[var(--success-soft)] px-3 py-1.5 text-xs font-medium text-[var(--success)]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[var(--success)]"
                aria-hidden="true"
              />
              <span>Open for engineering roles and collaboration</span>
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left column: Intro + evenly spaced quiet contact cards + profiles */}
          <div className="lg:col-span-5">
            <Reveal delay={0.04}>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                I am open to Software Engineering roles, internships, and
                technical collaborations. Copy my email directly or send a
                structured message using the message form.
              </p>

              <div className="mt-6 space-y-3">
                <div className="surface-panel rounded-xl p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-elevated)] text-[var(--ink-secondary)]"
                        aria-hidden="true"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                        >
                          <rect
                            x="2"
                            y="3.5"
                            width="12"
                            height="9"
                            rx="1.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                          />
                          <path
                            d="M2.75 4.5L8 8.75L13.25 4.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs text-[var(--ink-muted)]">Email</p>
                        <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                          {CONTACT.email}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label={`Copy ${CONTACT.email}`}
                      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-control)] bg-white px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] active:bg-[var(--surface-elevated)]"
                    >
                      {copyEmailState === "copied" ? (
                        <>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M3 8.5L6.5 12L13 4.5"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            aria-hidden="true"
                          >
                            <rect
                              x="5.5"
                              y="5.5"
                              width="7.5"
                              height="8"
                              rx="1.25"
                              stroke="currentColor"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M10.5 5.5V3.75C10.5 3.06 9.94 2.5 9.25 2.5H3.75C3.06 2.5 2.5 3.06 2.5 3.75V9.25C2.5 9.94 3.06 10.5 3.75 10.5H5.5"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                            />
                          </svg>
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div aria-live="polite" role="status">
                    {copyEmailState === "copied" && (
                      <p className="mt-2.5 text-xs font-medium text-[var(--success)]">
                        Copied {CONTACT.email} to clipboard.
                      </p>
                    )}
                    {copyEmailState === "error" && (
                      <p className="mt-2.5 text-xs font-medium text-[var(--danger)]">
                        Clipboard access was blocked. Use Open mail or copy{" "}
                        {CONTACT.email} manually.
                      </p>
                    )}
                  </div>
                </div>

                <div className="surface-panel flex items-center justify-between gap-3 rounded-xl p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-elevated)] text-[var(--ink-secondary)]"
                      aria-hidden="true"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                      >
                        <path
                          d="M14 2L7.2 8.8M14 2L9.8 14L7.2 8.8L2 6.2L14 2Z"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--ink-muted)]">
                        Direct channel
                      </p>
                      <p className="text-sm font-medium text-[var(--ink-primary)]">
                        Launch default mail client
                      </p>
                    </div>
                  </div>

                  <a
                    href={`mailto:${CONTACT.email}`}
                    onClick={() => trackPortfolioEvent("contact_mailto_click")}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-[var(--border-control)] bg-white px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    Open mail
                  </a>
                </div>

                <div className="surface-panel flex items-center gap-3 rounded-xl p-4">
                  <span
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-elevated)] text-[var(--ink-secondary)]"
                    aria-hidden="true"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M8 14C8 14 12.5 10.1 12.5 6.5C12.5 4.01 10.49 2 8 2C5.51 2 3.5 4.01 3.5 6.5C3.5 10.1 8 14 8 14Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <circle cx="8" cy="6.5" r="1.5" fill="currentColor" />
                    </svg>
                  </span>
                  <div>
                    <p className="text-xs text-[var(--ink-muted)]">Location</p>
                    <p className="text-sm font-medium text-[var(--ink-primary)]">
                      {PROFILE.location}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {CONTACT.profiles.map((profile) =>
                  profile.url ? (
                    <a
                      key={profile.id}
                      href={profile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackPortfolioEvent("contact_profile_click", {
                          profile: profile.id,
                        })
                      }
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-control)] bg-white px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <span>{profile.label}</span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M6 3.5H12.5V10M12.5 3.5L4 12"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </a>
                  ) : (
                    <span
                      key={profile.id}
                      className="inline-flex min-h-11 items-center rounded-lg border border-dashed border-[var(--border-control)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-medium text-[var(--ink-muted)]"
                    >
                      {profile.placeholderLabel}
                    </span>
                  )
                )}
              </div>
            </Reveal>
          </div>

          {/* Right column: Physical Layered Folder Form + Cobalt DartSendButton */}
          <div className="lg:col-span-7">
            <Reveal delay={0.08}>
              <div className="relative pt-2">
                <div className="relative flex items-end justify-between">
                  <div className="relative z-20 inline-flex items-center gap-2 rounded-t-xl border-x border-t border-[var(--border-hover)] bg-white px-4 py-2.5">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="text-[var(--accent)]"
                      aria-hidden="true"
                    >
                      <path
                        d="M2 4.25C2 3.56 2.56 3 3.25 3H6.2L7.55 4.45H12.75C13.44 4.45 14 5.01 14 5.7V11.75C14 12.44 13.44 13 12.75 13H3.25C2.56 13 2 12.44 2 11.75V4.25Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="font-mono text-xs font-medium text-[var(--ink-primary)]">
                      direct-message.folder
                    </span>
                  </div>

                  {/* Layered back folder flap */}
                  <div
                    className="pointer-events-none absolute bottom-0 left-6 right-0 top-2.5 z-0 rounded-t-xl border-x border-t border-[var(--border-subtle)] bg-[var(--folder-back)]"
                    aria-hidden="true"
                  />
                </div>

                {/* Front Folder Body (overflow-visible so the folding paper plane launches freely) */}
                <div className="relative z-10 -mt-px overflow-visible rounded-b-2xl rounded-tr-2xl border border-[var(--border-hover)] bg-white p-6 shadow-[0_8px_24px_rgba(17,24,39,0.06)] sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
                    <p className="text-sm font-medium text-[var(--ink-primary)]">
                      Direct message
                    </p>
                    <span className="text-xs text-[var(--ink-muted)]">
                      Opens your mail app, no backend storage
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
                          className="block text-xs font-medium text-[var(--ink-primary)]"
                        >
                          Your name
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
                          placeholder="Your name"
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={
                            errors.name ? "contact-name-error" : undefined
                          }
                          className="mt-2 block min-h-11 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--accent)] focus:bg-white"
                        />
                        {errors.name && (
                          <p
                            id="contact-name-error"
                            role="alert"
                            className="mt-1.5 text-xs font-medium text-[var(--danger)]"
                          >
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-[var(--ink-primary)]"
                        >
                          Email address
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
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={
                            errors.email ? "contact-email-error" : undefined
                          }
                          className="mt-2 block min-h-11 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--accent)] focus:bg-white"
                        />
                        {errors.email && (
                          <p
                            id="contact-email-error"
                            role="alert"
                            className="mt-1.5 text-xs font-medium text-[var(--danger)]"
                          >
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-medium text-[var(--ink-primary)]"
                      >
                        Subject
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
                        placeholder="Internship opportunity or project collaboration"
                        aria-invalid={Boolean(errors.subject)}
                        aria-describedby={
                          errors.subject ? "contact-subject-error" : undefined
                        }
                        className="mt-2 block min-h-11 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--accent)] focus:bg-white"
                      />
                      {errors.subject && (
                        <p
                          id="contact-subject-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[var(--danger)]"
                        >
                          {errors.subject}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-[var(--ink-primary)]"
                      >
                        Message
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
                        placeholder="Write your message to Yazid"
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={
                          errors.message ? "contact-message-error" : undefined
                        }
                        className="mt-2 block w-full resize-y rounded-lg border border-[var(--border-control)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--accent)] focus:bg-white"
                      />
                      {errors.message && (
                        <p
                          id="contact-message-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[var(--danger)]"
                        >
                          {errors.message}
                        </p>
                      )}
                    </div>

                    {/* Height-matched action row (48px DartSendButton + 48px Copy draft) */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <DartSendButton
                        ref={dartRef}
                        theme="light"
                        label="Send message"
                        ariaLabel="Send message"
                        sentLabel="Sent"
                        holdMs={1800}
                        onSend={handleValidateAndDispatch}
                      />

                      <button
                        type="button"
                        onClick={handleCopyDraft}
                        className="inline-flex h-12 items-center justify-center rounded-lg border border-[var(--border-control)] bg-white px-4 text-sm font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] active:bg-[var(--surface-elevated)]"
                      >
                        {copyDraftState === "copied"
                          ? "Draft copied"
                          : "Copy draft"}
                      </button>
                    </div>

                    <div aria-live="polite" role="status" className="min-h-5">
                      {submitStatus === "dispatched" && (
                        <p className="rounded-lg border border-[var(--success-border)] bg-[var(--success-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--success)]">
                          Your mail app has been triggered with this message to{" "}
                          {CONTACT.email}. Using webmail? Click Copy draft above
                          and paste it into your inbox.
                        </p>
                      )}
                      {copyDraftState === "copied" && (
                        <p className="mt-2 text-xs font-medium text-[var(--success)]">
                          Message draft copied to clipboard.
                        </p>
                      )}
                      {copyDraftState === "error" && (
                        <p className="mt-2 text-xs font-medium text-[var(--danger)]">
                          Could not access clipboard. You can still send via
                          Send message or copy the text manually.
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
