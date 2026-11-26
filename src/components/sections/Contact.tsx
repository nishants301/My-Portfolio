"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import Anchor from "@/components/portrait/Anchor";
import Reveal from "@/components/motion/Reveal";
import Magnetic from "@/components/ui/Magnetic";

type CopyState = "idle" | "copied" | "failed";

/**
 * Scene 07 — Contact.
 *
 * The portrait comes in close and settles; the words take over. There is no
 * contact form here on purpose: nothing behind this site could receive one,
 * and a form that looks as if it sent is worse than no form. Every channel
 * below is a real link that works without JavaScript. Copying the address
 * says plainly whether it worked.
 */
export default function Contact() {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const address = useRef<HTMLAnchorElement>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const settle = (next: CopyState) => {
    setState(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 3200);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      settle("copied");
    } catch {
      // The clipboard can be blocked. Say so, and select the address so it can be copied by hand.
      const el = address.current;
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      settle("failed");
    }
  };

  const links = [
    { k: "LinkedIn", v: "in/nishant301", href: site.linkedin, ext: true },
    { k: "Phone", v: site.phone, href: `tel:${site.phone.replace(/[^+0-9]/g, "")}`, ext: false },
    { k: "Résumé", v: "PDF · one page", href: site.resume, ext: true },
  ];

  return (
    <section id="contact" data-scene="contact" className="relative scroll-mt-20 overflow-clip">
      <div className="pointer-events-none absolute inset-x-0 top-[6svh] flex justify-center lg:inset-y-0 lg:left-auto lg:right-[4vw] lg:top-0 lg:items-center">
        <Anchor scene="contact" className="pointer-events-auto w-[min(84vw,38svh)] lg:h-[72svh] lg:w-auto" sizes="(min-width: 1024px) 90vw, 170vw" />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,var(--color-ground)_30%,color-mix(in_srgb,var(--color-ground)_70%,transparent)_56%,transparent_80%)] lg:bg-[linear-gradient(to_right,var(--color-ground)_8%,color-mix(in_srgb,var(--color-ground)_72%,transparent)_40%,transparent_66%)]"
      />

      <div className="shell pointer-events-none relative flex min-h-[100svh] flex-col justify-end pb-10 pt-[46svh] lg:justify-center lg:pb-28 lg:pt-28">
        <div className="pointer-events-auto max-w-[46rem]">
          <Reveal>
            <p className="mono-label">07 / Contact</p>
            <h2 className="display mt-6 text-[clamp(2.75rem,8vw,7.5rem)]">{site.contact.headline}</h2>
            <p className="mt-8 max-w-[48ch] text-[1rem] leading-relaxed text-ink-dim">{site.contact.support}</p>
          </Reveal>

          <Reveal className="mt-12 border-y border-rule-strong py-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <a ref={address} href={`mailto:${site.email}`} className="link-u w-fit font-mono text-[clamp(1rem,2.6vw,1.5rem)] tracking-tight text-ink">
                {site.email}
              </a>
              <div className="flex shrink-0 items-center gap-2.5">
                <button type="button" onClick={copy} className="btn btn-line min-w-[8.5rem]" aria-describedby="copy-status">
                  {state === "copied" ? "Copied ✓" : state === "failed" ? "Not copied" : "Copy address"}
                </button>
                <Magnetic>
                  <a href={`mailto:${site.email}`} className="btn btn-solid">
                    Write <span aria-hidden>→</span>
                  </a>
                </Magnetic>
              </div>
            </div>
            <p id="copy-status" role="status" aria-live="polite" className="mono-label mt-4 min-h-[1rem] !text-ink-dim">
              {state === "copied" && "Address copied to your clipboard."}
              {state === "failed" && "Your browser blocked the clipboard. The address is selected — copy it from there."}
            </p>
          </Reveal>

          <Reveal as="ul" stagger className="mt-2 grid sm:grid-cols-3">
            {links.map((l) => (
              <li key={l.k} className="border-b border-rule sm:border-b-0 sm:border-r sm:last:border-r-0">
                <a
                  href={l.href}
                  target={l.ext ? "_blank" : undefined}
                  rel={l.ext ? "noopener noreferrer" : undefined}
                  className="group flex items-center justify-between gap-4 py-5 sm:px-5"
                >
                  <span>
                    <span className="mono-label block">{l.k}</span>
                    <span className="mt-1.5 block text-[0.875rem] text-ink-dim transition-colors group-hover:text-ink">{l.v}</span>
                  </span>
                  <span aria-hidden className="text-ink-faint transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:text-ink">
                    {l.ext ? "↗" : "→"}
                  </span>
                </a>
              </li>
            ))}
          </Reveal>
        </div>

        <footer className="pointer-events-auto mt-16 max-w-[46rem] space-y-2 border-t border-rule pt-6 lg:mt-24">
          <p className="mono-label">© {new Date().getFullYear()} {site.name} · {site.location}</p>
          <p className="text-[0.75rem] leading-relaxed text-ink-faint">
            The portrait is a depth relief reconstructed from one photograph. It is not a 3D scan.
          </p>
        </footer>
      </div>
    </section>
  );
}
