"use client";

import Link from "next/link";
import { useState } from "react";
import { projects, type Project } from "@/data/projects";
import Reveal from "@/components/motion/Reveal";
import ShotFrame from "@/components/ui/ShotFrame";
import CaseStudy from "@/components/ui/CaseStudy";
import Tilt from "@/components/ui/Tilt";

/**
 * Scene 05 — Explore the work.
 *
 * The stage is dark here on purpose: this section sits on an opaque ground and
 * the portrait is not drawn behind it. The work is the subject.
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
    <section id="work" data-scene="work" className="relative scroll-mt-20 border-t border-rule bg-ground py-28 sm:py-36">
      <div className="shell">
        <Reveal>
          <p className="mono-label">05 / Explore the work</p>
          <h2 className="display mt-6 max-w-[14ch] text-[clamp(2.5rem,6.4vw,5.5rem)]">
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
                <article className="group grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
                  <div
                    className={[
                      "lg:col-span-7",
                      flip ? "lg:order-2" : "",
                    ].join(" ")}
                  >
                    <Tilt>
                      <ShotFrame project={p} />
                    </Tilt>
                  </div>

                  <div className={["lg:col-span-5", flip ? "lg:order-1" : ""].join(" ")}>
                    <div className="flex items-center gap-4">
                      <span className="mono-label !text-ink">{p.idx}</span>
                      <span className="h-px flex-1 bg-rule" />
                      <span className="mono-label">{p.status}</span>
                    </div>

                    <h3 className="display mt-6 text-[clamp(2rem,4vw,3.25rem)]">
                      {p.name}
                    </h3>

                    <p className="mt-4 max-w-[46ch] text-[0.9375rem] leading-relaxed text-ink-dim">
                      {p.tagline}
                    </p>

                    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-rule pt-6">
                      {p.outcomes.slice(0, 4).map((o) => (
                        <div key={o.label}>
                          <dt className="figure text-[1.875rem] text-ink">{o.value}</dt>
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
                        className="group/cta btn btn-solid"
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
                          className="link-u mono-label !text-ink-dim hover:!text-ink"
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
                <div className="grid grid-cols-12 items-center gap-4 border-b border-rule py-5 transition-colors duration-300 hover:bg-panel sm:gap-5 sm:py-6">
                  <button
                    onClick={() => setOpenSlug(p.slug)}
                    aria-haspopup="dialog"
                    aria-label={`Open ${p.name} case study`}
                    className="col-span-4 block text-left sm:col-span-2"
                  >
                    <ShotFrame project={p} compact />
                  </button>
                  <button
                    onClick={() => setOpenSlug(p.slug)}
                    aria-haspopup="dialog"
                    className="group col-span-8 grid grid-cols-8 items-center gap-x-3 gap-y-2 text-left sm:col-span-10 sm:grid-cols-10 sm:gap-4"
                  >
                    <span className="mono-label col-span-2 !text-ink sm:col-span-1">{p.idx}</span>
                    <span className="display col-span-6 text-[1.125rem] leading-tight text-ink sm:col-span-3 sm:text-[1.375rem]">{p.name}</span>
                    <span className="col-span-6 col-start-3 text-[0.75rem] leading-snug text-ink-dim sm:col-span-4 sm:col-start-auto sm:text-[0.875rem]">{p.kicker}</span>
                    <span className="col-span-2 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-ink-faint sm:col-span-1 sm:text-right">{p.year}</span>
                    <span aria-hidden className="col-span-2 text-right text-ink-faint transition-all group-hover:translate-x-1 group-hover:text-signal sm:col-span-1">→</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <CaseStudy project={open} onClose={() => setOpenSlug(null)} />
    </section>
  );
}
