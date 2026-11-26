"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { Project } from "@/data/projects";
import ShotFrame from "@/components/ui/ShotFrame";

/**
 * Case-study overlay.
 *
 * A real dialog: focus moves in, is trapped, returns to the trigger on close,
 * Escape closes, background scroll locks. The content is the same data the
 * dedicated /work/<slug> route renders, so the overlay is a faster path to it
 * rather than a separate, divergent copy.
 */
export default function CaseStudy({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const open = Boolean(project);

  useEffect(() => {
    if (!open) return;
    returnTo.current = document.activeElement as HTMLElement;

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("button, a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])'
      );
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      returnTo.current?.focus?.();
    };
  }, [open, onClose]);

  if (!project) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <button
        aria-label="Close case study"
        onClick={onClose}
        className="absolute inset-0 bg-ground/85 backdrop-blur-sm"
      />

      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={`${project.name} case study`}
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[14px] border border-rule-strong bg-panel sm:rounded-[14px]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-rule bg-panel/95 px-6 py-4 backdrop-blur">
          <div className="min-w-0">
            <p className="mono-label">{project.kicker}</p>
            <h3 className="mt-1 truncate text-lg tracking-tight text-ink">{project.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-full border border-rule px-4 py-1.5 text-sm text-ink-dim transition-colors hover:border-signal hover:text-signal"
          >
            Close
          </button>
        </div>

        <div className="px-6 py-7">
          {project.shot && (
            <div className="mb-8">
              <ShotFrame project={project} />
              <p className="mono-label mt-2.5">
                Screenshot of the live product · client data redacted
              </p>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-rule py-6 sm:grid-cols-4">
            {project.outcomes.map((o) => (
              <div key={o.label}>
                <dt className="font-mono text-xl leading-none text-ink">{o.value}</dt>
                <dd className="mt-2 text-xs leading-snug text-ink-faint">{o.label}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-8">
            <h4 className="mono-label">The problem</h4>
            <p className="mt-3 max-w-[70ch] text-[0.9375rem] leading-relaxed text-ink-dim">
              {project.problem}
            </p>
          </section>

          <section className="mt-8">
            <h4 className="mono-label">Overview</h4>
            <p className="mt-3 max-w-[70ch] text-[0.9375rem] leading-relaxed text-ink">
              {project.summary}
            </p>
          </section>

          <section className="mt-9">
            <h4 className="mono-label">Approach &amp; architecture</h4>
            <ol className="mt-5 space-y-6">
              {project.approach.map((a, i) => (
                <li key={a.title} className="border-t border-rule pt-5">
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-signal">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h5 className="text-base tracking-tight text-ink">{a.title}</h5>
                  </div>
                  <p className="mt-2.5 max-w-[70ch] pl-8 text-[0.875rem] leading-relaxed text-ink-dim">
                    {a.body}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {project.judgment && (
            <section className="mt-9 rounded-[10px] border border-rule bg-ground/50 p-5">
              <h4 className="mono-label">Production judgment</h4>
              <ul className="mt-4 space-y-3">
                {project.judgment.map((j) => (
                  <li key={j} className="flex gap-3">
                    <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-signal/60" />
                    <span className="text-[0.875rem] leading-relaxed text-ink-dim">{j}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-9">
            <h4 className="mono-label">Stack</h4>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <li key={s} className="rounded-full border border-rule px-3 py-1 font-mono text-[0.6875rem] text-ink-faint">
                  {s}
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-rule pt-6">
            <Link
              href={`/work/${project.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-ground transition-colors hover:bg-signal"
            >
              Full page ↗
            </Link>
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-ink-dim underline-offset-4 transition-colors hover:text-signal hover:underline"
              >
                {project.urlLabel ?? "Visit live"} ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
