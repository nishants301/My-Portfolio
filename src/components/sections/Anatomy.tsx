"use client";

import Link from "next/link";
import { useState } from "react";
import { bySlug } from "@/data/projects";
import { skillGroups } from "@/data/site";
import Anchor from "@/components/portrait/Anchor";
import Reveal from "@/components/motion/Reveal";

/**
 * Scene 03 — Deconstruct.
 *
 * As the surface erodes and the points separate into depth strata, the work
 * is taken apart the same way: five disciplines, each opening to the tools
 * inside it. The map says where a tool is used — never how good anyone is at
 * it, which is not something a web page can verify.
 */
export default function Anatomy() {
  const [open, setOpen] = useState<string>(skillGroups[0].id);

  return (
    <section id="anatomy" data-scene="deconstruct" className="relative overflow-clip">
      <div className="shell grid gap-12 py-24 lg:grid-cols-12 lg:gap-12 lg:py-[20svh]">
        <div className="lg:order-2 lg:col-span-5 lg:col-start-8">
          <div className="lg:sticky lg:top-[9svh]">
            <Anchor scene="deconstruct" className="mx-auto w-full max-w-[46svh] lg:ml-auto lg:mr-0 lg:h-[82svh] lg:w-auto lg:max-w-none" sizes="(min-width: 1024px) 55vw, 112vw" />
          </div>
        </div>

        <div className="lg:order-1 lg:col-span-6 lg:pt-[8svh]">
          <Reveal>
            <p className="mono-label">03 / Deconstruct</p>
            <h2 className="display mt-6 text-[clamp(2.5rem,6vw,5.25rem)]">
              Taken apart, <span className="text-ink-dim">it is five disciplines.</span>
            </h2>
            <p className="mt-8 max-w-[50ch] text-[0.9375rem] leading-relaxed text-ink-dim">
              Open one to see which tools sit inside it, what each is for, and which shipped system
              it is used in.
            </p>
          </Reveal>

          <Reveal as="ul" className="mt-12 border-t border-rule">
            {skillGroups.map((g, i) => {
              const on = open === g.id;
              return (
                <li key={g.id} className="border-b border-rule">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={on}
                      aria-controls={`cap-${g.id}`}
                      onClick={() => setOpen(on ? "" : g.id)}
                      className="group flex w-full items-baseline gap-5 py-5 text-left"
                    >
                      <span className="mono-label w-7 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                      <span
                        className={`display flex-1 text-[clamp(1.5rem,2.7vw,2.25rem)] transition-colors duration-300 ${
                          on ? "text-ink" : "text-ink-dim group-hover:text-ink"
                        }`}
                      >
                        {g.label}
                      </span>
                      <span
                        aria-hidden
                        className={`font-mono text-lg leading-none text-ink-faint transition-transform duration-500 ease-out ${
                          on ? "rotate-45" : ""
                        }`}
                      >
                        +
                      </span>
                    </button>
                  </h3>

                  {/* Height animates through a grid row, so nothing has to be measured. */}
                  <div
                    id={`cap-${g.id}`}
                    inert={!on}
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                      on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-8 pl-12">
                        <p className="max-w-[52ch] text-[0.875rem] leading-relaxed text-ink-dim">{g.blurb}</p>
                        <dl className="mt-6 space-y-4">
                          {g.items.map((t) => (
                            <div key={t.name} className="grid gap-x-6 gap-y-1 sm:grid-cols-[10rem_1fr]">
                              <dt className="text-[0.875rem] text-ink">{t.name}</dt>
                              <dd className="text-[0.8125rem] leading-relaxed text-ink-faint">
                                {t.role}
                                {t.projects.length > 0 && (
                                  <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                                    {t.projects.map((slug) => {
                                      const p = bySlug(slug);
                                      return p ? (
                                        <Link key={slug} href={`/work/${slug}`} className="link-u font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink-dim hover:text-ink">
                                          {p.name}
                                        </Link>
                                      ) : null;
                                    })}
                                  </span>
                                )}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
