"use client";

import Script from "next/script";
import { useEffect } from "react";
import { GA_ID, useConsent } from "@/lib/consent";

/**
 * Google Analytics 4, loaded only once the visitor has accepted analytics on
 * the CookieBanner. Without consent nothing is requested from Google at all:
 * UK PECR wants consent before anything is written to the device, so this
 * doesn't use the "load with everything denied" pattern. The Consent Mode
 * default of denied still runs first, so anything Google adds later starts
 * off.
 *
 * Mounted in the root layout so it covers every route. Ported from the
 * Maginhawa group site, without its Google Ads tag.
 */
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// Expire the first-party GA cookies (_ga and _ga_<id>) on withdrawal. They
// may have been written with no domain or on the widest domain gtag could set
// (the host or any parent of it), so clear every variant; a mismatched one is a no-op.
function clearGaCookies() {
  const names = ["_ga", `_ga_${GA_ID.replace(/^G-/, "")}`];
  const parts = window.location.hostname.split(".");
  const domains = parts.slice(0, -1).map((_, i) => parts.slice(i).join("."));
  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; path=/`;
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.${d}`;
    }
  }
}

export default function GoogleTag() {
  // Not ready (server render, first client render) reads as no consent.
  const { consent } = useConsent();

  const analyticsOn = consent?.analytics === true;

  // gtag/dataLayer are set up here rather than in an inline <Script>: an
  // inline next/script runs once per page load, so a withdraw-then-re-grant
  // in the same visit would never run it again. On withdrawal: consent
  // denied, Google's documented opt-out flag (so the already-loaded gtag.js
  // sends nothing at all) and the GA cookies expired. Re-grant undoes the
  // first two; gtag.js writes fresh cookies.
  //
  // Page views: `config` runs once per page load and sends the first
  // page_view itself (send_page_view defaults to true). Client-side route
  // changes are counted by GA4's Enhanced Measurement ("page changes based
  // on browser history events", on by default), so there is no manual
  // page_view here; doing both would count every navigation twice. A
  // re-grant after withdrawal only updates consent and never calls `config`
  // again, so it can't add a page view.
  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    w[`ga-disable-${GA_ID}`] = !analyticsOn;
    if (!analyticsOn) {
      window.gtag?.("consent", "update", { analytics_storage: "denied" });
      // Only after a real "no". Until storage has been read (the first render
      // after hydration) consent is unknown, and clearing then would wipe a
      // consenting visitor's _ga on every page load.
      if (consent?.analytics === false) clearGaCookies();
      return;
    }
    if (typeof window.gtag !== "function") {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        // gtag.js reads the Arguments object, not an array — keep `arguments`.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("consent", "default", {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: "denied",
      });
      window.gtag("consent", "update", { analytics_storage: "granted" });
      // Signals and ad personalisation off in code, so the privacy page's
      // "We have not enabled Google Signals…" doesn't depend on GA settings.
      window.gtag("config", GA_ID, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
    } else {
      window.gtag("consent", "update", { analytics_storage: "granted" });
    }
  }, [analyticsOn, consent]);

  if (!analyticsOn) return null;

  // Only the library goes through next/script. Once loaded it stays loaded;
  // remounting after a re-grant doesn't fetch it again.
  return (
    <Script
      id="google-tag-src"
      strategy="afterInteractive"
      src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
    />
  );
}
