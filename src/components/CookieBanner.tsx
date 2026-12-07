"use client";

import Link from "next/link";
import { useState } from "react";
import {
  analyticsConfigured,
  consentRequired,
  marketingConfigured,
  needsAsking,
  NO_CONSENT,
  setConsent,
  setDismissed,
  useConsent,
} from "@/lib/consent";

/**
 * Cookie banner — frosted ink card, bottom-left, ported from the Maginhawa
 * group site. Mounted in the root layout so it covers every route.
 *
 * z-[200]: above the navbar (70), the CRT overlay layers (80–84, whose
 * vignette would otherwise darken the card's corner), FocusMode's panel
 * (80), the gallery/W4W overlays (95), MusicToggle (110) and the scrollbar
 * (120); below CustomCursor (9999) so the hand still draws over it. It
 * covers MusicToggle and FocusMode's panel bottom-left until answered.
 *
 * Glass recipe: ink at 75% under blur(20px) saturate(150%). Text contrast,
 * measured on the composite: cream body text 7.0:1 over the cream page
 * (#f6efdd), 6.6:1 over white (the BestSellers cards); the 78% cream notes
 * 5.0:1 and 4.8:1. Maginhawa's 72% gives the notes only 4.3:1 over white.
 */
const PILL =
  "rounded-full border py-[0.72em] font-body text-sm font-medium leading-none whitespace-nowrap transition-shadow duration-[440ms] ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-[3px] disabled:cursor-default disabled:opacity-45";
// Filled pill — Accept and Decline. They must stay identical: refusing has
// to be as easy as accepting (ICO), so never restyle just one of them.
const FILLED = `${PILL} px-[0.6em] border-transparent bg-cream text-ink shadow-[inset_0_2px_12px_rgba(34,26,18,0.14)] hover:shadow-[inset_0_4px_18px_rgba(34,26,18,0.3)] active:shadow-[inset_0_6px_24px_rgba(34,26,18,0.45)] focus-visible:outline-cream`;
// Outlined pill — Preferences/Save only. It isn't an answer, so it may be
// quieter. Don't move this onto Accept or Decline.
const OUTLINED = `${PILL} px-[0.6em] bg-transparent text-cream border-current hover:bg-cream hover:text-ink focus-visible:outline-cream`;

export default function CookieBanner() {
  const { ready, consent, dismissed } = useConsent();
  const [prefsOpened, setPrefsOpened] = useState(false);
  // null = untouched. Untouched boxes show the visitor's earlier answer if
  // they're being re-asked about a new purpose, otherwise unticked: a
  // pre-ticked box isn't consent, so Save with nothing ticked is a refusal.
  const [analyticsPick, setAnalyticsPick] = useState<boolean | null>(null);
  const [marketingPick, setMarketingPick] = useState<boolean | null>(null);
  const analyticsOn = analyticsPick ?? consent?.analytics ?? false;
  const marketingOn = marketingPick ?? consent?.marketing ?? false;
  // Someone who has answered before is here for the detail, so open on it.
  const showPrefs = prefsOpened || consent !== null;

  if (!consentRequired || !ready) return null;
  if (!needsAsking(consent) || dismissed) return null;

  const close = () => setDismissed();

  // Accept grants every purpose that exists, not a hardcoded pair.
  const acceptAll = () =>
    setConsent({
      analytics: analyticsConfigured,
      marketing: marketingConfigured,
    });

  const save = () =>
    setConsent({
      analytics: analyticsConfigured && analyticsOn,
      marketing: marketingConfigured && marketingOn,
    });

  const prefs = [
    {
      key: "marketing",
      label: "Marketing",
      checked: marketingOn,
      set: setMarketingPick,
      enabled: marketingConfigured,
      note: "Not used on this site. We run no advertising or marketing cookies.",
    },
    {
      key: "analytics",
      label: "Analytics",
      checked: analyticsOn,
      set: setAnalyticsPick,
      enabled: analyticsConfigured,
      note: "Allows storage related to analytics (e.g., visit durations).",
    },
  ];

  return (
    <aside
      role="region"
      aria-label="Cookie choices"
      className="fixed bottom-4 left-4 z-[200] w-[min(420px,calc(100vw-2rem))] animate-consent-rise rounded-2xl border border-cream/20 bg-ink/75 p-3.5 font-body text-cream shadow-[0_8px_14px_-6px_rgba(34,26,18,0.3),0_16px_28px_-14px_rgba(34,26,18,0.4)] backdrop-blur-[20px] backdrop-saturate-150 motion-reduce:animate-none sm:bottom-6 sm:left-6 max-[520px]:inset-x-2 max-[520px]:bottom-[max(0.5rem,env(safe-area-inset-bottom))] max-[520px]:w-auto [@supports_not_((backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px)))]:bg-ink"
    >
      {/* The × writes no consent. It only notes, for this session, that the
          visitor has been asked, so the banner doesn't return on the next
          route. Its label says "without accepting" so it can't be read as
          consent. */}
      <button
        type="button"
        onClick={close}
        aria-label="Close without accepting"
        className="mb-2 grid h-[26px] w-[26px] place-items-center rounded-full border border-cream/40 bg-transparent p-0 text-cream transition-colors duration-[260ms] hover:bg-cream hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-cream"
      >
        <svg viewBox="0 0 16 16" aria-hidden focusable="false" className="h-3 w-3">
          <path
            d="M4 4l8 8M12 4l-8 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <p className="mb-3.5 text-sm leading-normal text-cream">
        We use cookies to measure how this site is used, only if you agree.
        We do not use them for advertising.{" "}
        {/* No prefetch: the banner is on every route, and /privacy isn't
            worth fetching for everyone who never opens it. */}
        <Link
          href="/privacy"
          prefetch={false}
          className="underline decoration-1 underline-offset-[0.18em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
        >
          Privacy notice
        </Link>
      </p>

      {showPrefs && (
        <div className="mb-3.5 border-t border-cream/20">
          {prefs.map((p) => (
            <div
              key={p.key}
              className="flex flex-col gap-0.5 border-b border-cream/20 py-2"
            >
              {/* The label wraps the box so the name is the hit area too;
                  data-cursor-target gives it CustomCursor's pointing hand. */}
              <label
                data-cursor-target
                className="flex cursor-pointer items-center gap-2"
              >
                <input
                  type="checkbox"
                  checked={p.checked}
                  disabled={!p.enabled}
                  onChange={(e) => p.set(e.target.checked)}
                  className="h-4 w-4 flex-none cursor-pointer accent-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream disabled:cursor-default"
                />
                <span className="text-sm font-bold italic text-cream">
                  {p.label}
                </span>
              </label>
              <span className="text-[0.8125rem] leading-[1.35] text-cream/78">
                {p.note}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Three equal tracks so Accept and Decline are the same size as well
          as the same style; the two answers sit together, Preferences last. */}
      <div className="grid grid-cols-3 gap-1.5">
        <button type="button" onClick={acceptAll} className={FILLED}>
          Accept
        </button>
        <button
          type="button"
          onClick={() => setConsent(NO_CONSENT)}
          className={FILLED}
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => (showPrefs ? save() : setPrefsOpened(true))}
          aria-expanded={showPrefs ? undefined : false}
          className={OUTLINED}
        >
          {showPrefs ? "Save" : "Preferences"}
        </button>
      </div>
    </aside>
  );
}

/**
 * The withdrawal control on /privacy. Withdrawing has to be as easy as
 * giving, so it lives somewhere permanent rather than in a banner that's
 * gone once answered. Turning analytics off stops further measurement at
 * once (GoogleTag subscribes to the same store) and GoogleTag expires this
 * site's Google Analytics cookies (_ga, _ga_<id>).
 */
const CONTROL_PILL = `${PILL} px-4 border-transparent bg-ink text-cream shadow-[inset_0_2px_12px_rgba(34,26,18,0.14)] hover:enabled:shadow-[inset_0_4px_18px_rgba(0,0,0,0.45)] focus-visible:outline-ink`;

export function ConsentControl() {
  const { ready, consent } = useConsent();

  if (!consentRequired) return null;

  const current = consent ?? NO_CONSENT;
  const flip = (key: "analytics" | "marketing", value: boolean) =>
    setConsent({
      analytics: current.analytics,
      marketing: current.marketing,
      [key]: value,
    });

  const rows = [
    { key: "analytics" as const, label: "Analytics", shown: analyticsConfigured },
    { key: "marketing" as const, label: "Marketing", shown: marketingConfigured },
  ].filter((r) => r.shown);

  return (
    <div className="my-5 rounded-2xl border border-ink/20 p-3.5">
      {rows.map((r) => (
        <div
          key={r.key}
          className="mb-2 border-b border-ink/20 pb-2 last-of-type:mb-0 last-of-type:border-b-0"
        >
          <p className="mb-2 font-bold">
            {!ready
              ? `${r.label}: checking…`
              : consent === null
                ? `${r.label}: off — you have not made a choice yet.`
                : `${r.label}: ${current[r.key] ? "ON" : "OFF"} for this browser.`}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => flip(r.key, false)}
              disabled={!ready || (consent !== null && !current[r.key])}
              className={CONTROL_PILL}
            >
              Turn off
            </button>
            <button
              type="button"
              onClick={() => flip(r.key, true)}
              disabled={!ready || current[r.key]}
              className={CONTROL_PILL}
            >
              Turn on
            </button>
          </div>
        </div>
      ))}
      <p className="mt-2 text-sm text-ink-soft">
        Turning analytics off stops further measurement immediately and
        removes this site&rsquo;s Google Analytics cookies from your browser.
      </p>
    </div>
  );
}
