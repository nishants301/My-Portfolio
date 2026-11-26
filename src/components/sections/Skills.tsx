"use client";

import { useState } from "react";
import { skillGroups, type Tech } from "@/data/site";
import { projects } from "@/data/projects";
import Reveal from "@/components/motion/Reveal";

/**
 * Section D — Capability map.
 *
 * Not a badge wall. Selecting a technology says what it is used *for* and
 * which systems on this page actually use it — which is the only honest
 * reason to list a tool at all.
 *
 * Note what is deliberately absent: proficiency bars, star ratings and
 * percentages. They are unverifiable, and claiming 90% at nine technologies
 * is a tell rather than a credential.
 */
export default function Skills() {
  const [groupId, setGroupId] = useState(skillGroups[0].id);
  const [tech, setTech] = useState<Tech>(skillGroups[0].items[0]);

  const group = skillGroups.find((g) => g.id === groupId)!;
  const used = projects.filter((p) => tech.projects.includes(p.slug));

  return (
    <section className="relative border-t border-rule py-28 sm:py-36">
      <div className="shell">
        <Reveal>
          <p className="mono-label">04 / Capability</p>
          <h2 className="display mt-5 max-w-[18ch] text-[clamp(2.25rem,6vw,4.5rem)]">
            What I reach for, <span className="text-ink-dim">and why.</span>
          </h2>
          <p className="mt-7 max-w-[56ch] text-[0.9375rem] leading-relaxed text-ink-dim">
            Grouped by the job it does, not by logo. Select anything to see its
            role and the systems on this page that use it.
          </p>
        </Reveal>

        {/* ---------- Group tabs ---------- */}
        <Reveal className="mt-10">
          <div role="tablist" aria-label="Capability groups" className="flex flex-wrap gap-2">
            {skillGroups.map((g) => {
              const on = g.id === groupId;
              return (
                <button
                  key={g.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => { setGroupId(g.id); setTech(g.items[0]); }}
                  className={[
                    "rounded-full border px-4 py-2 text-[0.8125rem] transition-colors",
                    on ? "border-signal bg-signal text-ground"
                       : "border-rule text-ink-dim hover:border-rule-strong hover:text-ink",
                  ].join(" ")}
                >
                  {g.label}
                </button>
              );
            })}
          </div>
          <p className="mt-3 max-w-[60ch] text-[0.8125rem] text-ink-faint">{group.blurb}</p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* ---------- Tech list ---------- */}
          <div className="lg:col-span-7">
            <ul className="grid gap-2 sm:grid-cols-2">
              {group.items.map((t) => {
                const on = t.name === tech.name;
                return (
                  <li key={t.name}>
                    <button
                      onClick={() => setTech(t)}
                      aria-pressed={on}
                      className={[
                        "flex w-full items-center justify-between gap-3 rounded-[10px] border px-4 py-3 text-left transition-colors",
                        on
                          ? "border-signal/50 bg-signal-wash text-ink"
                          : "border-rule text-ink-dim hover:border-rule-strong hover:text-ink",
                      ].join(" ")}
                    >
                      <span className="text-[0.875rem]">{t.name}</span>
                      <span
                        aria-hidden
                        className={`font-mono text-[0.625rem] ${on ? "text-signal" : "text-ink-faint"}`}
                      >
                        {t.projects.length ? `${t.projects.length}×` : "—"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* ---------- Detail ---------- */}
          <div className="lg:col-span-5">
            <div className="rounded-[14px] border border-rule bg-panel p-6" aria-live="polite">
              <h3 className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-ink">
                {tech.name}
              </h3>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-dim">{tech.role}</p>

              <div className="mt-6 border-t border-rule pt-5">
                <h4 className="mono-label">Used in</h4>
                {used.length ? (
                  <ul className="mt-3 space-y-2">
                    {used.map((p) => (
                      <li key={p.slug} className="flex items-baseline gap-3">
                        <span className="font-mono text-[0.625rem] text-signal">{p.idx}</span>
                        <span className="text-[0.875rem] text-ink-dim">{p.name}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-[0.875rem] text-ink-faint">
                    Background and training, not represented by a project on this page.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
