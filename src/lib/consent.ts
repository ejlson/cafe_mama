// Whether this visitor has agreed to analytics cookies. One record, one
// home: the CookieBanner writes it, GoogleTag reads it, and the privacy
// page's ConsentControl changes it. Ported from the Maginhawa group site
// (lib/consent.ts there), minus its marketing pixels.
//
// It lives in localStorage, not a cookie: nothing is sent to a server and
// the analytics script can't read it. `null` means "not asked yet", which is
// not the same as "denied" — the banner only shows for null.

import { useMemo, useSyncExternalStore } from "react";

export type ConsentCategories = {
  analytics: boolean;
  marketing: boolean;
};

export type CategoryKey = keyof ConsentCategories;

export const NO_CONSENT: ConsentCategories = {
  analytics: false,
  marketing: false,
};

// `asked` is the purposes that were on screen when the visitor answered, so
// if a new purpose is added later only that question gets asked again.
export type ConsentRecord = ConsentCategories & { asked: CategoryKey[] };

// Bump the version if the meaning of a category changes: consent is given
// for a purpose, so a changed purpose has to be asked again.
export const CONSENT_KEY = "cafemama-consent-v1";

// The × writes this, in sessionStorage, and nothing else — see setDismissed.
const DISMISS_KEY = "cafemama-consent-asked-v1";

// GA4 measurement ID. Deleting GoogleTag and CookieBanner from
// src/app/layout.tsx turns analytics off; see SPEC-cookies.md.
export const GA_ID = "G-L85S7GQELC";

export const analyticsConfigured = true;
// No advertising or marketing tags on this site. The banner still shows the
// Marketing box, disabled, so the visitor can see it's not used.
export const marketingConfigured = false;

export const consentRequired = analyticsConfigured || marketingConfigured;

export function configuredCategories(): CategoryKey[] {
  const out: CategoryKey[] = [];
  if (marketingConfigured) out.push("marketing");
  if (analyticsConfigured) out.push("analytics");
  return out;
}

// Every storage access is wrapped: Safari private/Lockdown mode and browsers
// with site data blocked throw rather than return null. If storage refuses a
// write, the choice is kept in memory for this page view instead.
let memoryConsent: string | null = null;
let memoryDismissed = false;

function readRaw(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(CONSENT_KEY) ?? memoryConsent;
  } catch {
    return memoryConsent;
  }
}

// A missing, malformed or hand-edited record reads as "not asked", never as
// a grant: only an explicit `true` counts.
export function parseConsent(raw: string | null): ConsentRecord | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<ConsentRecord> | null;
    if (!v || typeof v !== "object") return null;
    return {
      analytics: v.analytics === true,
      marketing: v.marketing === true,
      asked: Array.isArray(v.asked)
        ? v.asked.filter(
            (k): k is CategoryKey => k === "analytics" || k === "marketing",
          )
        : ["analytics"],
    };
  } catch {
    return null;
  }
}

export function readConsent(): ConsentRecord | null {
  return parseConsent(readRaw());
}

// A `storage` event only fires in OTHER tabs, so same-tab subscribers (the
// banner, GoogleTag, ConsentControl) hear about changes through this set.
const listeners = new Set<(v: ConsentRecord | null) => void>();

export function setConsent(value: ConsentCategories): void {
  // `asked` is stamped here so no caller can forget or misstate it.
  const record: ConsentRecord = { ...value, asked: configuredCategories() };
  const raw = JSON.stringify(record);
  memoryConsent = raw;
  try {
    window.localStorage.setItem(CONSENT_KEY, raw);
  } catch {
    // Storage refused: the choice still applies to this page view (from
    // memory), it just won't be remembered.
  }
  listeners.forEach((fn) => fn(record));
}

export function subscribeConsent(
  fn: (v: ConsentRecord | null) => void,
): () => void {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CONSENT_KEY) fn(readConsent());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

// Closing the banner with × is neither consent nor refusal. It only notes,
// for this tab session, that the visitor has been asked, so the banner
// doesn't come straight back. sessionStorage (not localStorage) so it asks
// again next visit: × must never become a permanent silent answer.
export function readDismissed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === "1" || memoryDismissed;
  } catch {
    return memoryDismissed;
  }
}

export function setDismissed(): void {
  memoryDismissed = true;
  try {
    window.sessionStorage.setItem(DISMISS_KEY, "1");
  } catch {
    // Storage refused: the banner still closes for this render.
  }
  listeners.forEach((fn) => fn(readConsent()));
}

// The banner's one condition: no record, or a purpose now configured that
// wasn't on screen when they last answered.
export function needsAsking(record: ConsentRecord | null): boolean {
  if (!consentRequired) return false;
  if (record === null) return true;
  return configuredCategories().some((c) => !record.asked.includes(c));
}

// React's view of the store. useSyncExternalStore rather than an effect that
// copies storage into state: the server snapshot ("not ready") renders
// nothing, so the server HTML and the first client render agree, and every
// subscriber updates together. The snapshot is the raw string, which compares
// by value, so an unchanged record doesn't re-render.
const SERVER = "\u0000server";
const subscribe = (onChange: () => void) => subscribeConsent(() => onChange());

export function useConsent(): {
  ready: boolean;
  consent: ConsentRecord | null;
  dismissed: boolean;
} {
  const raw = useSyncExternalStore(subscribe, readRaw, () => SERVER);
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => false);
  const ready = raw !== SERVER;
  const consent = useMemo(
    () => (ready ? parseConsent(raw) : null),
    [ready, raw],
  );
  return { ready, consent, dismissed };
}
