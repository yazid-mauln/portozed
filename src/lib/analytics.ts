export type PortfolioEventName =
  | "project_open"
  | "project_link_click"
  | "certificate_verify_click"
  | "contact_copy_email"
  | "contact_mailto_click"
  | "contact_profile_click";

interface AnalyticsWindow extends Window {
  umami?: {
    track: (
      event: string,
      data?: Record<string, string | number | boolean>
    ) => void;
  };
  plausible?: (
    event: string,
    options?: { props?: Record<string, string | number | boolean> }
  ) => void;
}

/**
 * Cookie-free analytics dispatcher compatible with Umami and Plausible.
 * Remains a safe no-op when no analytics script is attached.
 */
export function trackPortfolioEvent(
  event: PortfolioEventName,
  props?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") {
    return;
  }

  const win = window as AnalyticsWindow;
  try {
    if (typeof win.umami?.track === "function") {
      win.umami.track(event, props);
    } else if (typeof win.plausible === "function") {
      win.plausible(event, props ? { props } : undefined);
    }
  } catch {
    // Analytics must never interrupt user interactions.
  }
}
