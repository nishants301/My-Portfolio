import { education, experience, milestones } from "@/data/site";
import Anchor from "@/components/portrait/Anchor";
import Reveal from "@/components/motion/Reveal";

/**
 * Scene 06 — The engineer.
 *
 * The portrait comes back cropped tight and lit from behind, with the rim
 * light wandering slowly. Beside it, the background as a timeline: everything
 * here is from the résumé, in the order it happened.
 */
export default function About() {
  return (
    <section id="about" data-scene="engineer" className="relative scroll-mt-20 overflow-clip">
      <div className="shell grid gap-12 py-24 lg:grid-cols-12 lg:gap-12 lg:py-[18svh]">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[9svh]">
            <Anchor scene="engineer" className="mx-auto w-full max-w-[44svh] lg:mx-0 lg:h-[74svh] lg:w-auto lg:max-w-none" sizes="(min-width: 1024px) 70vw, 130vw" />
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-[6svh]">
          <Reveal>
            <p className="mono-label">06 / The engineer</p>
            <h2 className="display mt-6 text-[clamp(2.5rem,6vw,5.25rem)]">Behind the systems.</h2>
          </Reveal>

          <Reveal className="mt-10 max-w-[56ch] space-y-5 text-[0.9375rem] leading-relaxed text-ink-dim">
            <p>
              My background is automation and robotics, and that is where the working method comes
              from: treat an AI agent like any other machine on a line. Give it limits, instrument
              it, and put a person at the point where a mistake becomes expensive.
            </p>
            <p>
              The systems on this page were built that way — scoped from a conversation about what
              was slow, shipped into daily use, and handed over to the people who run them.
            </p>
          </Reveal>

          <div className="mt-16">
            <p className="mono-label">Timeline</p>
            <ol className="mt-7">
              {milestones.map((m, i) => (
                <Reveal as="li" key={m.t} delay={i * 0.04} className="grid grid-cols-[2.25rem_1fr] gap-x-5 border-t border-rule py-6 sm:grid-cols-[2.25rem_9rem_1fr]">
                  <span className="mono-label pt-1.5">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mono-label hidden pt-1.5 sm:block">{m.k}</span>
                  <span>
                    <span className="mono-label mb-2 block sm:hidden">{m.k}</span>
                    <h3 className="display text-[clamp(1.375rem,2.2vw,1.75rem)] leading-[1.05]">{m.t}</h3>
                    <p className="mt-2.5 max-w-[52ch] text-[0.875rem] leading-relaxed text-ink-dim">{m.d}</p>
                  </span>
                </Reveal>
              ))}
            </ol>
          </div>

          {experience.map((e) => (
            <Reveal key={e.org} className="mt-14 border-t border-rule-strong pt-8">
              <p className="mono-label">Current role · {e.period}</p>
              <h3 className="display mt-4 text-[clamp(1.5rem,2.6vw,2.125rem)] leading-[1.05]">
                {e.role} <span className="text-ink-dim">· {e.org}</span>
              </h3>
              <p className="mt-3 max-w-[58ch] text-[0.8125rem] leading-relaxed text-ink-faint">{e.context}</p>
              <ul className="mt-7 space-y-4">
                {e.points.map((pt) => (
                  <li key={pt} className="flex gap-4">
                    <span aria-hidden className="mt-[0.7rem] h-px w-4 shrink-0 bg-ink-faint" />
                    <span className="max-w-[62ch] text-[0.875rem] leading-relaxed text-ink-dim">{pt}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}

          <Reveal className="mt-14 border-t border-rule pt-8">
            <p className="mono-label">Education &amp; certification</p>
            <ul className="mt-6 space-y-5">
              {education.map((ed) => (
                <li key={ed.title}>
                  <p className="text-[0.9375rem] text-ink">{ed.title}</p>
                  <p className="mt-1 text-[0.8125rem] text-ink-faint">{ed.detail}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
