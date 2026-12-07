import type { Metadata } from "next";
import Link from "next/link";
import { ConsentControl } from "@/components/CookieBanner";
import { cldUrl } from "@/lib/cloudinary";

/**
 * Privacy notice. Written from what the code actually does — which third
 * parties the browser contacts, what the Focus Mode comment box sends, what
 * is kept in storage — so when any of that changes, change this page too.
 * It is not a lawyer's review.
 */

const UPDATED = "7 December 2026";
const CONTACT_EMAIL = "info@mgnhw.com";

export const metadata: Metadata = {
  title: "Privacy notice",
  description:
    "How the Cafe Mama & Sons website uses your information: Google Analytics (only if you accept), the services that deliver the site, the Focus Mode comment box, and your rights under UK GDPR.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "website",
    url: "/privacy",
    siteName: "Cafe Mama & Sons",
    title: "Privacy notice · Cafe Mama & Sons",
    description:
      "What this website collects, who receives it, and your rights under UK data protection law.",
    locale: "en_GB",
    images: [
      {
        url: cldUrl("/media/shopfront.jpg"),
        width: 1200,
        height: 630,
        alt: "Cafe Mama & Sons shopfront on Kentish Town Road, London NW1",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy notice · Cafe Mama & Sons",
    description:
      "What this website collects, who receives it, and your rights under UK data protection law.",
    images: [cldUrl("/media/shopfront.jpg")],
  },
};

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-12 font-arialblack text-xl uppercase leading-tight tracking-tight sm:text-2xl">
      {children}
    </h2>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-4">{children}</p>;
}

function UL({ children }: { children: React.ReactNode }) {
  return <ul className="mt-4 list-disc space-y-2 pl-6">{children}</ul>;
}

function A({ href, children }: { href: string; children: React.ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className="underline decoration-1 underline-offset-[0.18em] hover:opacity-70"
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

export default function PrivacyPage() {
  return (
    // select-text: the site disables selection on <body> for its drag
    // gestures, but a legal page should be copyable.
    <main className="min-h-screen select-text bg-cream text-ink">
      <article className="mx-auto w-full max-w-2xl px-4 py-16 text-base leading-relaxed sm:px-8 sm:py-24 sm:text-lg">
        <Link
          href="/"
          className="inline-block rounded-full border-[3px] border-current px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] transition-transform hover:-translate-y-0.5"
        >
          Back to home
        </Link>

        <h1 className="mt-10 font-arialblack text-4xl uppercase leading-[0.95] tracking-tight sm:text-6xl">
          Privacy notice
        </h1>
        <p className="mt-4 text-sm text-ink-soft">Last updated {UPDATED}</p>

        <P>
          This notice explains what happens to information about you when you
          use this website, cafemamasons.com. It covers the website only — not
          visits to the cafe itself.
        </P>

        <H2>Who we are</H2>
        <P>
          Cafe Mama &amp; Sons is a cafe and bakery at 83 Kentish Town Rd,
          London NW1 8NY, and part of the Maginhawa Group. For anything about
          this notice or your information, email us at{" "}
          <A href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</A>.
        </P>

        <H2>What this website collects</H2>
        <P>
          There are no accounts, sign-ups, booking forms or newsletters on this
          site, and we don&rsquo;t ask for your name or email address. What we
          and our providers handle is:
        </P>
        <UL>
          <li>
            the technical information any website receives to deliver a page
            (your IP address, the page requested, the time, and your
            browser type);
          </li>
          <li>
            if you accept analytics, how the site is used, through Google
            Analytics (below);
          </li>
          <li>
            if you use Focus Mode&rsquo;s comment box, the comment you type
            (below).
          </li>
        </UL>

        <H2>Cookies and analytics</H2>
        <P>
          <strong>
            We use Google Analytics, and it only runs if you agree to it.
          </strong>{" "}
          Nothing is measured and no analytics cookie is written until you
          choose &ldquo;Accept&rdquo; on the cookie banner (or tick Analytics
          under Preferences and save, or use &ldquo;Turn on&rdquo; in the
          control on this page). If you decline, or close or ignore the
          banner, the Google Analytics script is never loaded at all, so no
          request is made to Google for it.
        </P>
        <P>If you accept, Google Analytics sets two cookies on your device:</P>
        <UL>
          <li>
            <strong>_ga</strong> — distinguishes one browser from another so a
            returning visit isn&rsquo;t counted as a new person. Expires after
            2 years.
          </li>
          <li>
            <strong>_ga_&lt;container-id&gt;</strong> — keeps the state of your
            current visit. Expires after 2 years.
          </li>
        </UL>
        <P>
          We use this to see which pages are visited and how the site is used,
          not to identify you. We have not enabled Google Signals, advertising
          features or remarketing, and we run no advertising or marketing
          cookies. Google Analytics doesn&rsquo;t receive anything you type
          into Focus Mode.
        </P>
        <P>
          Google Analytics is run by Google LLC, which may process this data in
          the United States. For UK visitors, that transfer is covered by the
          UK&rsquo;s data bridge with the US and Google&rsquo;s standard
          contractual clauses. Google Analytics keeps the detailed,
          visitor-level data for no longer than 14 months and then deletes
          it; after that only totals with no individual visitor in them
          remain in our reports.
        </P>
        <P>
          <strong>Our lawful basis for analytics is your consent</strong>, and
          you can withdraw it at any time, as easily as you gave it, using the
          control below. Turning it off stops any further measurement straight
          away and removes this site&rsquo;s Google Analytics cookies from your
          browser.
        </P>

        <ConsentControl />

        <P>
          Your cookie choice itself is kept in your browser&rsquo;s{" "}
          <em>local storage</em>, not in a cookie, and is never sent to us. If
          you close the banner with &times; without choosing, we note that in{" "}
          <em>session storage</em> so the banner doesn&rsquo;t reappear while
          you browse; that note is deleted when you close the tab, and the
          banner asks again on your next visit.
        </P>
        <P>
          Some of the services below, such as the Google Maps embed, may set
          their own cookies. We don&rsquo;t control or have access to those.
        </P>

        <H2>Focus Mode comments</H2>
        <P>
          Focus Mode lets you post a comment under a video and get a reply in
          the cafe&rsquo;s voice. When you post a comment, its text is sent to
          our website&rsquo;s server. Your comment is not published anywhere:
          it only appears on your screen, and it is gone when you reload the
          page.
        </P>
        <P>
          Our server first tries to answer the comment itself, from the menu,
          prices and opening hours built into the site. If it doesn&rsquo;t
          recognise what you&rsquo;ve asked, it may send the text of your
          comment (up to its first 280 characters) to an AI service to write a
          reply: <strong>Groq</strong>, then <strong>Google Gemini</strong>,
          then <strong>Anthropic</strong>, trying the next only if the one
          before isn&rsquo;t available. Only the comment text goes to them,
          together with our own instructions about the cafe — not your IP
          address or anything else about you. These providers handle it under
          their own terms.
        </P>
        <P>
          We don&rsquo;t save your comments: our code keeps no copy of them on
          our server or in your browser. Please don&rsquo;t type personal
          information into the comment box.
        </P>

        <H2>Who else is involved</H2>
        <P>
          Delivering this site means your browser, or our server, contacts a
          few other companies. The ones your browser contacts directly
          (Cloudflare, Cloudinary, Adobe Fonts, Google Maps and, if you accept,
          Google Analytics) receive your IP address and basic browser
          information as a necessary part of what they do. The AI services are
          contacted by our server, not your browser, so they don&rsquo;t:
        </P>
        <UL>
          <li>
            <strong>Cloudflare</strong> hosts the website and runs its server.
            It processes the technical information about each request to serve
            the site, protect it from attack, and help us fix faults.
          </li>
          <li>
            <strong>Cloudinary</strong> serves most of the site&rsquo;s
            photos, its videos and its background music.
          </li>
          <li>
            <strong>Adobe Fonts</strong> (use.typekit.net) serves the
            typeface used for the poster titles. The site&rsquo;s other fonts
            are served from our own hosting.
          </li>
          <li>
            <strong>Google Maps</strong> — the maps in the Location section are
            embedded from Google. They load from Google (usually as you scroll
            near that part of the page), and Google may set its own cookies; Google
            handles that data under{" "}
            <A href="https://policies.google.com/privacy">
              its privacy policy
            </A>
            .
          </li>
          <li>
            <strong>Google Analytics</strong> — only if you accept, as
            described above.
          </li>
          <li>
            <strong>Groq, Google (Gemini) and Anthropic</strong> — only the
            text of a Focus Mode comment, as described above.
          </li>
        </UL>
        <P>
          Some of these companies are based in the United States, so your
          information may be processed outside the UK. Links to other sites,
          such as our Instagram, take you to services with their own privacy
          policies.
        </P>
        <P>
          Apart from analytics, which needs your consent, we rely on our
          legitimate interest in running a working, secure website, and in
          answering the comments you choose to send.
        </P>

        <H2>Your rights</H2>
        <P>Under UK data protection law (the UK GDPR) you have the right to:</P>
        <UL>
          <li>ask for a copy of the information we hold about you;</li>
          <li>ask us to correct or delete it;</li>
          <li>object to, or ask us to restrict, how we use it;</li>
          <li>
            withdraw your consent to analytics at any time, using the control
            above.
          </li>
        </UL>
        <P>
          To use any of these rights, email{" "}
          <A href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</A>. In practice
          we hold very little that can identify you: the site has no accounts
          and doesn&rsquo;t store your comments.
        </P>
        <P>
          If you&rsquo;re unhappy with how we&rsquo;ve handled your
          information, you can complain to the Information Commissioner&rsquo;s
          Office (ICO) at{" "}
          <A href="https://ico.org.uk/make-a-complaint/">
            ico.org.uk/make-a-complaint
          </A>
          . We&rsquo;d appreciate the chance to put it right first.
        </P>

        <H2>Changes to this notice</H2>
        <P>
          If what the website does with your information changes, we&rsquo;ll
          update this page and the date at the top.
        </P>
      </article>
    </main>
  );
}
