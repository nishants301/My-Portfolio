import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { site } from "@/data/site";
import { siteUrl } from "@/lib/url";
import Nav from "@/components/ui/Nav";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
// The serif carries every statement and headline. One weight, with its italic.
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const description =
  "AI Systems Engineer shipping production AI end-to-end as the sole engineer at a 150+ client consultancy — analytics infrastructure across 70+ outlets, four human-gated production agents, and an internal operations platform in daily use.";

export const metadata: Metadata = {
  // Resolved from env so the Vercel URL works today and a custom domain
  // works later without a code change. See src/lib/url.ts.
  metadataBase: new URL(siteUrl()),
  alternates: { canonical: "/" },
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.name}`,
  },
  description,
  keywords: [
    "AI Systems Engineer", "AI Agents", "LLM Applications", "RAG",
    "Automation", "Next.js", "Three.js", "Claude API", "Delhi", "India",
  ],
  authors: [{ name: site.name, url: site.linkedin }],
  creator: site.name,
  openGraph: {
    type: "website",
    title: `${site.name} — ${site.role}`,
    description,
    siteName: site.name,
    locale: "en_IN",
    url: "/",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${site.name} — ${site.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.role}`,
    description,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-stage="pending"
      className={`${sans.variable} ${mono.variable} ${serif.variable}`}
      // Two attributes are set by script before and after hydration (data-js, data-stage).
      suppressHydrationWarning
    >
      <body className="grain antialiased">
        {/* Marks that scripts run, before anything paints, so scroll entrances can start hidden
            without ever hiding content from a visitor who has no JavaScript. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js='1'" }} />
        {/* Without JavaScript there is no stage, so the stills are simply shown. */}
        <noscript>
          <style>{".poster{opacity:1!important}"}</style>
        </noscript>
        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:font-mono focus:text-xs focus:uppercase focus:tracking-[0.18em] focus:text-ground"
        >
          Skip to work
        </a>
        <Nav />
        {children}
      </body>
    </html>
  );
}
