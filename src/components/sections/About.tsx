import { site, experience, education, milestones } from "@/data/site";
import Reveal from "@/components/motion/Reveal";
import Portrait from "@/components/ui/Portrait";

/**
 * Section C — About.
 *
 * The argument is range across one pipeline, not seniority. The milestone rail
 * runs from the robotics background through to agents in production, because
 * that sequence is the actual claim: problem → system → deployed → handed over.
 */
export default function About() {
  return (
    <section id="about" className="relative scroll-mt-24 border-t border-rule py-28 sm:py-36">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="mono-label">03 / About</p>
              <h2 className="display mt-5 max-w-[12ch] text-[clamp(2.25rem,6vw,4.5rem)]">
                One engineer.{" "}
                <span className="text-ink-dim">The whole pipeline.</span>
              </h2>
            </Reveal>

            <Reveal className="mt-10 max-w-[24rem]">
              <div className="overflow-hidden rounded-[14px] border border-rule bg-panel">
                <div className="relative aspect-[4/5]">
                  <Portrait alt={site.name} />
                </div>
                <dl className="divide-y divide-rule border-t border-rule">
                  {[
                    { k: "Based", v: site.location },
                    { k: "Role", v: "AI Systems Engineer" },
                    { k: "Scope", v: "Discovery → handover" },
                  ].map((r) => (
                    <div key={r.k} className="flex items-center justify-between gap-4 px-4 py-2.5">
                      <dt className="mono-label">{r.k}</dt>
                      <dd className="text-[0.8125rem] text-ink-dim">{r.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal>
              <div className="max-w-[62ch] space-y-5 text-[0.9375rem] leading-relaxed text-ink-dim">
                <p>
                  I am the entire engineering function at Plateful Consulting, a
                  restaurant-growth consultancy serving 150+ clients across
                  India. There is no product manager and no spec — the work
                  starts with a conversation about what is slow, and ends with a
                  system in production that somebody who is not an engineer can
                  run.
                </p>
                <p>
                  That constraint shapes everything I build. Systems have to
                  fail safely, hand over cleanly, and keep working while I am
                  busy with the next one. It is why I care more about whether a
                  tool is still open six weeks after launch than about how it
                  looked on the day it shipped.
                </p>
                <p>
                  My background is automation and robotics, which is where the
                  instinct comes from: treat an AI agent like any other machine
                  on a line — give it limits, instrument it, and put a human at
                  the point where a mistake becomes expensive.
                </p>
              </div>
            </Reveal>

            {/* ---------- Milestone rail ---------- */}
            <div className="mt-14">
              <p className="mono-label">Milestones</p>
              <ol className="mt-6 border-l border-rule">
                {milestones.map((m, i) => (
                  <Reveal as="li" key={m.t} delay={i * 0.05} className="relative pb-8 pl-7 last:pb-0">
                    <span
                      aria-hidden
                      className="absolute left-0 top-1.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-signal"
                    />
                    <span className="mono-label">{m.k}</span>
                    <h3 className="mt-1.5 text-[1.0625rem] tracking-tight text-ink">{m.t}</h3>
                    <p className="mt-1.5 max-w-[58ch] text-[0.875rem] leading-relaxed text-ink-dim">
                      {m.d}
                    </p>
                  </Reveal>
                ))}
              </ol>
            </div>

            {/* ---------- Current role ---------- */}
            {experience.map((e) => (
              <Reveal key={e.org} className="mt-14 border-t border-rule pt-7">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="text-base tracking-tight text-ink">
                    {e.role} · {e.org}
                  </h3>
                  <span className="mono-label">{e.period}</span>
                </div>
                <p className="mt-2 text-[0.8125rem] text-ink-faint">{e.context}</p>
                <ul className="mt-6 space-y-4">
                  {e.points.map((pt) => (
                    <li key={pt} className="flex gap-4">
                      <span aria-hidden className="mt-2.5 h-px w-4 shrink-0 bg-signal/50" />
                      <span className="max-w-[66ch] text-[0.875rem] leading-relaxed text-ink-dim">
                        {pt}
                      </span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}

            <Reveal className="mt-12 border-t border-rule pt-7">
              <p className="mono-label">Education &amp; certification</p>
              <ul className="mt-5 space-y-4">
                {education.map((ed) => (
                  <li key={ed.title}>
                    <p className="text-[0.9375rem] text-ink">{ed.title}</p>
                    <p className="mt-0.5 text-[0.8125rem] text-ink-faint">{ed.detail}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
