"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { useActiveSection, useScrollProgress } from "@/lib/hooks";

/**
 * Fixed navigation.
 *
 * The mobile menu is a real dialog: focus moves in on open, is trapped while
 * open, returns to the trigger on close, Escape closes, and background scroll
 * is locked. A hamburger that only toggles a class is not a menu.
 */

const LINKS = [
  { id: "work", label: "Work" },
  { id: "systems", label: "Systems" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export default function Nav() {
  const progress = useScrollProgress();
  const active = useActiveSection(["top", ...LINKS.map((l) => l.id)]);
  const [lifted, setLifted] = useState(false);
  const [open, setOpen] = useState(false);

  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setLifted(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Open/close behaviour: scroll lock, focus move, focus restore.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panel.current?.querySelector<HTMLElement>("a, button");
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key !== "Tab" || !panel.current) return;
      // Trap focus inside the panel.
      const items = panel.current.querySelectorAll<HTMLElement>("a, button");
      if (!items.length) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
    };
    document.addEventListener("keydown", onKey);

    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      trigger.current?.focus();
    };
  }, [open]);

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 transition-colors duration-500",
        lifted ? "border-b border-rule bg-ground/80 backdrop-blur-xl" : "border-b border-transparent",
      ].join(" ")}
    >
      <div
        className="absolute inset-x-0 top-0 h-px origin-left bg-signal/70"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />

      <nav className="shell flex h-16 items-center justify-between gap-6" aria-label="Primary">
        {/* No aria-label: it would override the visible "NS / Shekhar" text and
            break Label in Name. The visible text is the accessible name. */}
        <Link href="#top" className="flex items-center gap-2.5">
          <span className="pip h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
          <span className="font-mono text-[0.8125rem] tracking-tight text-ink">NS</span>
          <span className="hidden font-mono text-[0.8125rem] tracking-tight text-ink-faint sm:inline">
            / {site.name.split(" ")[1]}
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.id}
              href={`#${l.id}`}
              aria-current={active === l.id ? "true" : undefined}
              className={`text-[0.8125rem] transition-colors hover:text-ink ${
                active === l.id ? "text-ink" : "text-ink-dim"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <a
            href={site.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-rule-strong px-4 py-1.5 text-[0.8125rem] text-ink transition-colors hover:border-signal hover:text-signal"
          >
            Résumé
          </a>
        </div>

        <button
          ref={trigger}
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-rule text-ink-dim md:hidden"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label="Open menu"
        >
          <span className="flex flex-col gap-[5px]" aria-hidden>
            <span className="block h-px w-4 bg-current" />
            <span className="block h-px w-4 bg-current" />
          </span>
        </button>
      </nav>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[60] md:hidden"
        >
          <div className="absolute inset-0 bg-ground/95 backdrop-blur-xl" />
          <div ref={panel} className="relative flex h-full flex-col">
            <div className="shell flex h-16 items-center justify-between">
              <span className="font-mono text-[0.8125rem] text-ink">NS</span>
              <button
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-rule text-ink-dim"
                aria-label="Close menu"
              >
                <span aria-hidden className="text-lg leading-none">×</span>
              </button>
            </div>

            <div className="shell flex flex-1 flex-col justify-center gap-1 pb-24">
              {LINKS.map((l, i) => (
                <Link
                  key={l.id}
                  href={`#${l.id}`}
                  onClick={() => setOpen(false)}
                  className="border-b border-rule py-5 text-[clamp(1.75rem,8vw,2.5rem)] tracking-[-0.03em] text-ink"
                >
                  <span className="mono-label mr-4">{String(i + 1).padStart(2, "0")}</span>
                  {l.label}
                </Link>
              ))}
              <a
                href={site.resume}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-rule-strong px-6 py-3 text-sm text-ink"
              >
                Résumé (PDF) ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
