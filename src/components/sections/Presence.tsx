import { experience, site } from "@/data/site";
import Anchor from "@/components/portrait/Anchor";
import Reveal from "@/components/motion/Reveal";

/**
 * Scene 02 — Rotate.
 *
 * The head turns through its whole honest range while this section passes,
 * with the key light moved to the other side. The words beside it are the
 * plain facts of the job, and the four figures are the verified ones.
 */
export default function Presence() {
  const role = experience[0];

  return (
    <section id="presence" data-scene="rotate" className="relative overflow-clip">
      <div className="shell grid gap-12 py-24 lg:grid-cols-12 lg:gap-12 lg:py-[20svh]">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[9svh]">
            <Anchor scene="rotate" className="mx-auto w-full max-w-[46svh] lg:mx-0 lg:h-[82svh] lg:w-auto lg:max-w-none" sizes="(min-width: 1024px) 60vw, 120vw" />
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-[8svh]">
          <Reveal>
            <p className="mono-label">02 / In practice</p>
            <h2 className="display mt-6 text-[clamp(2.5rem,6vw,5.25rem)]">
              One engineer. <span className="text-ink-dim">The whole pipeline.</span>
            </h2>
          </Reveal>

          <Reveal className="mt-10 max-w-[54ch] space-y-5 text-[0.9375rem] leading-relaxed text-ink-dim">
            <p>
              I am the entire engineering function at {role.org}, a restaurant-growth consultancy
              serving 150+ clients across India. There is no product manager and no spec — the work
              starts with a conversation about what is slow, and ends with a system in production
              that somebody who is not an engineer can run.
            </p>
            <p className="mono-label !text-ink-dim">
              {role.period} · {site.location}
            </p>
          </Reveal>

          <Reveal as="dl" stagger className="mt-16 grid grid-cols-2 gap-x-8 gap-y-12 border-t border-rule pt-10 lg:mt-24">
            {site.stats.map((s) => (
              <div key={s.label}>
                <dt className="figure text-[clamp(2.75rem,6vw,5rem)] text-ink">{s.value}</dt>
                <dd className="mt-3">
                  <span className="block text-[0.9375rem] text-ink">{s.label}</span>
                  <span className="mt-1 block text-[0.8125rem] text-ink-faint">{s.detail}</span>
                </dd>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
