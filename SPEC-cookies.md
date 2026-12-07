# Cookies and analytics

## What

- **Google Analytics 4** (`G-L85S7GQELC`), loaded only after the visitor
  accepts analytics on the cookie banner. Without consent nothing is requested
  from Google Analytics. Consent Mode defaults are all `denied`; on consent
  only `analytics_storage` is granted. `config` runs once per page load with
  `allow_google_signals: false` and `allow_ad_personalization_signals: false`
  and the default `send_page_view` (true), which sends the first page view.
  Client-side route changes are counted by GA4's Enhanced Measurement setting
  "page changes based on browser history events" (on by default). There is no
  manual `page_view`, so nothing is counted twice. **If someone turns that
  Enhanced Measurement setting off in GA, client-side page changes stop being
  counted** (only full page loads would be).
- **Cookie banner** (`src/components/CookieBanner.tsx`): frosted ink card,
  bottom-left (full width under 520px). × (top-left), a line of text with a
  "Privacy notice" link, and three equal pills: Accept, Decline,
  Preferences → Save. Preferences shows Analytics (unticked) and Marketing
  (disabled: "Not used on this site…").
- **Privacy notice** at `/privacy` (`src/app/privacy/page.tsx`), linked from
  the banner and the footer, listed in the sitemap. Its `ConsentControl` lets
  a visitor turn analytics off or on again at any time.
- No marketing or advertising tags. No CSP exists in `next.config.ts`, so
  none was added.

Ported from the Maginhawa group site (`lib/consent.ts`,
`components/layout/CookieBanner.tsx`, `components/analytics/GoogleTag.tsx`).

## Why

UK PECR needs consent before analytics cookies are written; UK GDPR needs
refusing to be as easy as accepting (so Accept and Decline are identical
pills) and withdrawal to be as easy as giving (so the control on /privacy).

## How it works

- `src/lib/consent.ts` holds the record in localStorage under
  `cafemama-consent-v1`: `{ analytics, marketing, asked }`. No record = not
  asked yet (banner shows); it is never read as "denied" or "granted".
  A bad or hand-edited record reads as not asked. If storage is blocked the
  choice holds for the page view only.
- The × records **no** consent. It sets `cafemama-consent-asked-v1` in
  sessionStorage, so the banner stays away for that tab session and asks
  again next visit.
- `useConsent()` (useSyncExternalStore) keeps the banner, GoogleTag and
  ConsentControl in step in one tab and across tabs.
- Withdrawal (Turn off on /privacy, or a changed record from another tab):
  `analytics_storage: denied`, `window["ga-disable-G-L85S7GQELC"] = true`,
  and `_ga` / `_ga_L85S7GQELC` are expired (no domain, then
  `domain=.<hostname>` and `domain=.<hostname without www.>`). A re-grant in
  the same page load only updates consent; it never calls `config` again, so
  it adds no page view.
- `CookieBanner` is the first thing in `<body>` in `src/app/layout.tsx`
  (keyboard users reach it before the page; it's fixed-position so it doesn't
  move), `GoogleTag` after the page. Both cover every route. The banner is `z-[200]`: above the navbar, CRT overlay,
  FocusMode, MusicToggle and the overlays; below CustomCursor.

## Where the ID lives / how to change or remove it

- Change the ID: `GA_ID` in `src/lib/consent.ts`.
- Remove analytics: delete `<GoogleTag />` and `<CookieBanner />` from
  `src/app/layout.tsx`, and rewrite the "Cookies and analytics" section of
  `/privacy` (it must not describe analytics the site doesn't run).
- Add a new purpose (e.g. marketing): set `marketingConfigured`, wire the tag,
  update /privacy. Visitors who answered before are re-asked only about the
  new purpose (`asked`). If an existing category's meaning changes, bump the
  `-v1` key to re-ask everyone.
- If the privacy notice's facts change (new third party, Focus Mode sending
  something new), update `/privacy` and its date.

## How to test

No test framework in this repo. Manually, in a production build:

1. Fresh profile: banner shows bottom-left; no request to
   `googletagmanager.com` in the Network tab.
2. ×: banner closes, nothing in localStorage, `cafemama-consent-asked-v1` in
   sessionStorage; reload in the same tab → no banner; new tab → banner.
3. Decline: `{"analytics":false,...}` stored, no Google request, banner gone
   for good.
4. Accept: `gtag/js?id=G-L85S7GQELC` loads, `_ga` and `_ga_…` cookies appear,
   exactly one `collect` request carries `page_view`; navigate to /privacy →
   one more `page_view` (from Enhanced Measurement), not two.
5. Preferences → Save with nothing ticked = Decline; with Analytics ticked =
   Accept.
6. /privacy → Turn off: no further `collect` requests (GoogleTag sets
   `analytics_storage: denied` and `window["ga-disable-G-L85S7GQELC"]`), and
   `_ga` / `_ga_L85S7GQELC` disappear from the cookies list. Turn on resumes
   without an extra `page_view`.
7. Tab from a fresh load: focus reaches the banner's controls before the
   page's own links.
8. With the custom cursor (desktop), the pills, ×, checkboxes and link show
   the pointing hand and are reachable by Tab with a visible outline.
9. Reduced motion: the card appears without the rise.
