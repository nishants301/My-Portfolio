"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import Reveal from "@/components/motion/Reveal";
import Magnetic from "@/components/ui/Magnetic";

/**
 * Section E — Contact.
 *
 * Deliberately no contact form. A form that appears to submit without a
 * backend is the worst possible ending — it silently loses the message and
 * the visitor believes it was sent. Email, phone and LinkedIn are real and
 * work without JavaScript.
 *
 * The closing visual resolves the hero's computational core into a single
 * clean geometric mark: the system settling.
 */
export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 3000);
    } catch {
      // Clipboard can be blocked; the address is visible and selectable.
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden border-t border-rule py-28 sm:py-36">
      <div className="grid-field mask-radial absolute inset-0" aria-hidden />

      <div className="shell relative">
        <Reveal>
          <p className="mono-label">05 / Contact</p>
          <h2 className="display mt-5 max-w-[14ch] text-[clamp(2.25rem,6.5vw,5rem)]">
            Have a difficult problem?{" "}
            <span className="text-signal">Good.</span>
          </h2>
          <p className="mt-8 max-w-[56ch] text-[0.9375rem] leading-relaxed text-ink-dim">
            I build intelligent systems that reduce repetitive work, connect
            disconnected tools, and turn ideas into usable software.
          </p>
        </Reveal>

        {/* ---------- Email bar ---------- */}
        <Reveal className="mt-12">
          <div className="flex flex-col gap-5 rounded-[14px] border border-signal/30 bg-signal-wash p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <a
              href={`mailto:${site.email}`}
              className="font-mono text-[clamp(1rem,3.2vw,1.75rem)] tracking-tight text-ink transition-colors hover:text-signal"
            >
              {site.email}
            </a>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                onClick={copy}
                className="rounded-full border border-rule-strong px-5 py-2.5 text-sm text-ink transition-colors hover:border-signal hover:text-signal"
              >
                {copied ? "Copied" : "Copy"}
              </button>
              <Magnetic>
                <a
                  href={`mailto:${site.email}`}
                  className="group inline-flex items-center gap-2 rounded-full bg-signal px-6 py-2.5 text-sm font-medium text-ground"
                >
                  Write
                  <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                </a>
              </Magnetic>
            </div>
          </div>
        </Reveal>

        {/* ---------- Direct links ---------- */}
        <Reveal className="mt-4 grid gap-3 sm:grid-cols-3" stagger>
          {[
            { k: "LinkedIn", v: "in/nishant301", href: site.linkedin, ext: true },
            { k: "Phone", v: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}`, ext: false },
            { k: "Résumé", v: "PDF, one page", href: site.resume, ext: true },
          ].map((l) => (
            <a
              key={l.k}
              href={l.href}
              target={l.ext ? "_blank" : undefined}
              rel={l.ext ? "noopener noreferrer" : undefined}
              className="group flex items-center justify-between gap-4 rounded-[14px] border border-rule bg-surface/60 px-5 py-4 transition-colors hover:border-rule-strong"
            >
              <span>
                <span className="mono-label block">{l.k}</span>
                <span className="mt-1 block text-[0.875rem] text-ink-dim">{l.v}</span>
              </span>
              <span aria-hidden className="text-ink-faint transition-all group-hover:translate-x-1 group-hover:text-signal">
                ↗
              </span>
            </a>
          ))}
        </Reveal>

        {/* ---------- Closing mark: the core, resolved ---------- */}
        <div className="mt-24 flex flex-col items-center gap-6">
          <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden className="opacity-80">
            <circle cx="46" cy="46" r="43" fill="none" stroke="#f2efe8" strokeOpacity="0.1" />
            <circle cx="46" cy="46" r="30" fill="none" stroke="#f2efe8" strokeOpacity="0.14" />
            <circle cx="46" cy="46" r="17" fill="none" stroke="#c8f751" strokeOpacity="0.55" />
            <circle cx="46" cy="46" r="3" fill="#c8f751" />
          </svg>
          <p className="mono-label">{site.location} · Available for work</p>
        </div>

        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-7">
          <p className="mono-label">© {new Date().getFullYear()} {site.name}</p>
          <p className="mono-label">Next.js · Three.js · GSAP · Built from scratch</p>
        </footer>
      </div>

      {/* Copy confirmation */}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-8 z-[70] flex justify-center">
        <span
          className="rounded-full border border-signal/40 bg-panel px-5 py-2.5 text-sm text-ink shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)] transition-all duration-300"
          style={{ opacity: copied ? 1 : 0, transform: copied ? "none" : "translateY(12px)" }}
        >
          {copied ? "Email copied to clipboard" : ""}
        </span>
      </div>
    </section>
  );
}
