"use client";

import Link from "next/link";
import { useState } from "react";
import { projects, type Project } from "@/data/projects";
import Reveal from "@/components/motion/Reveal";
import ProjectVisual from "@/components/ui/ProjectVisual";
import CaseStudy from "@/components/ui/CaseStudy";

/**
 * Section A — Deployed systems.
 *
 * Asymmetric editorial layout: the five primary projects alternate side and
 * scale so the column never settles into a grid, and the three smaller ones
 * sit in a compact index below.
 *
 * Every visual is drawn in SVG/CSS from the project's own data rather than
 * being a screenshot of a screenshot — see ProjectVisual.
 */

const PRIMARY = ["swiggy-analytics", "propalate-os", "replyji", "agent-fleet", "plateful-technologies"];

export default function Work() {
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  const primary = PRIMARY.map((s) => projects.find((p) => p.slug === s)).filter(Boolean) as Project[];
  const secondary = projects.filter((p) => !PRIMARY.includes(p.slug));
  const open = projects.find((p) => p.slug === openSlug) ?? null;

  return (
    <section id="work" className="relative scroll-mt-24 py-28 sm:py-36">
      <div className="shell">
        <Reveal>
          <p className="mono-label">01 / Deployed systems</p>
          <h2 className="display mt-5 max-w-[16ch] text-[clamp(2.25rem,6vw,4.5rem)]">
            Not demos.{" "}
            <span className="text-ink-dim">Systems in production.</span>
          </h2>
          <p className="mt-7 max-w-[56ch] text-[0.9375rem] leading-relaxed text-ink-dim">
            Each of these is deployed and in daily use by real clients or an
            internal team. Open one for the problem, the approach and the
            architecture behind it.
          </p>
        </Reveal>

        {/* ---------- Primary case studies ---------- */}
        <div className="mt-20 space-y-28 sm:space-y-36">
          {primary.map((p, i) => {
            const flip = i % 2 === 1;
            return (
              <Reveal key={p.slug}>
                <article className="group grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                  <div
                    className={[
                      "lg:col-span-7",
                      flip ? "lg:order-2" : "",
                      // Vary the scale slightly so the rhythm is not a grid.
                      i === 2 ? "lg:col-span-6" : "",
                    ].join(" ")}
                  >
                    <ProjectVisual project={p} />
                  </div>

                  <div className={["lg:col-span-5", flip ? "lg:order-1" : "", i === 2 ? "lg:col-span-6" : ""].join(" ")}>
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-[0.6875rem] text-signal">
                        {p.idx}
                      </span>
                      <span className="h-px flex-1 bg-rule" />
                      <span className="mono-label">{p.status}</span>
                    </div>

                    <h3 className="display mt-6 text-[clamp(1.75rem,3.6vw,2.75rem)]">
                      {p.name}
                    </h3>

                    <p className="mt-4 max-w-[46ch] text-[0.9375rem] leading-relaxed text-ink-dim">
                      {p.tagline}
                    </p>

                    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-rule pt-6">
                      {p.outcomes.slice(0, 4).map((o) => (
                        <div key={o.label}>
                          <dt className="font-mono text-lg leading-none text-ink">{o.value}</dt>
                          <dd className="mt-1.5 text-xs leading-snug text-ink-faint">{o.label}</dd>
                        </div>
                      ))}
                    </dl>

                    <ul className="mt-7 flex flex-wrap gap-1.5">
                      {p.stack.map((s) => (
                        <li
                          key={s}
                          className="rounded-full border border-rule px-2.5 py-1 font-mono text-[0.625rem] text-ink-faint"
                        >
                          {s}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-9 flex flex-wrap items-center gap-5">
                      <button
                        onClick={() => setOpenSlug(p.slug)}
                        className="group/cta inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-ground transition-colors hover:bg-signal"
                        aria-haspopup="dialog"
                      >
                        Case study
                        <span aria-hidden className="transition-transform group-hover/cta:translate-x-1">→</span>
                      </button>
                      {p.url && (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-ink-dim underline-offset-4 transition-colors hover:text-signal hover:underline"
                        >
                          Visit live ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* ---------- Secondary index ---------- */}
        <Reveal className="mt-32">
          <p className="mono-label">Also built</p>
          <ul className="mt-7 border-t border-rule">
            {secondary.map((p) => (
              <li key={p.slug}>
                <button
                  onClick={() => setOpenSlug(p.slug)}
                  aria-haspopup="dialog"
                  className="group grid w-full grid-cols-12 items-baseline gap-4 border-b border-rule py-5 text-left transition-colors hover:bg-surface/60"
                >
                  <span className="col-span-2 font-mono text-[0.6875rem] text-signal sm:col-span-1">
                    {p.idx}
                  </span>
                  <span className="col-span-10 text-[0.9375rem] text-ink transition-colors group-hover:text-signal sm:col-span-4">
                    {p.name}
                  </span>
                  <span className="col-span-12 text-[0.875rem] text-ink-dim sm:col-span-5">
                    {p.kicker}
                  </span>
                  <span className="col-span-10 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-ink-faint sm:col-span-1 sm:text-right">
                    {p.year}
                  </span>
                  <span aria-hidden className="col-span-2 text-right text-ink-faint transition-all group-hover:translate-x-1 group-hover:text-signal sm:col-span-1">
                    →
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <CaseStudy project={open} onClose={() => setOpenSlug(null)} />
    </section>
  );
}
