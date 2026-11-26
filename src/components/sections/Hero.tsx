import Link from "next/link";
import { site } from "@/data/site";
import Anchor from "@/components/portrait/Anchor";
import Magnetic from "@/components/ui/Magnetic";

/**
 * Scene 01 — Reveal.
 *
 * Every word here is server-rendered HTML and animates with CSS alone, so the
 * hero is readable before any script runs and before a byte of three.js has
 * been requested. The portrait is drawn by the stage into the anchor box; if
 * there is no stage, the same box shows the still.
 */
export default function Hero() {
  const statement = ["I engineer", "intelligence into", "things that work."];

  return (
    <section id="top" data-scene="reveal" className="relative min-h-[100svh] overflow-clip">
      {/* The portrait: right of centre on a wide screen, above the words on a narrow one. */}
      <div className="pointer-events-none absolute inset-x-0 top-[8svh] flex justify-center lg:inset-y-0 lg:left-auto lg:right-[5vw] lg:top-0 lg:items-center">
        <Anchor
          scene="reveal"
          describe
          priority
          sizes="(min-width: 1024px) 62vw, 112vw"
          className="pointer-events-auto w-[min(92vw,46svh)] lg:h-[90svh] lg:w-auto"
        />
      </div>

      {/* Keeps the words legible wherever they cross the bust. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,var(--color-ground)_4%,color-mix(in_srgb,var(--color-ground)_78%,transparent)_34%,transparent_62%)] lg:bg-[linear-gradient(to_right,var(--color-ground)_0%,color-mix(in_srgb,var(--color-ground)_70%,transparent)_30%,transparent_56%)]"
      />

      <div className="shell pointer-events-none relative flex min-h-[100svh] flex-col justify-end pb-10 pt-[54svh] lg:justify-center lg:pb-24 lg:pt-28">
        <div className="pointer-events-auto w-fit max-w-full">
          <h1 className="rise caps text-[clamp(1.05rem,2.1vw,1.75rem)] font-medium text-ink" style={{ "--i": 0 } as React.CSSProperties}>
            <span>{site.name}</span>
          </h1>

          <p className="mt-3 flex flex-col gap-1 sm:flex-row sm:gap-5">
            {site.lines.map((line, i) => (
              <span key={line} className="fade mono-label" style={{ "--i": 2 + i } as React.CSSProperties}>
                {line}
              </span>
            ))}
          </p>

          <p className="display mt-8 text-[clamp(2.5rem,6.1vw,5.75rem)] lg:mt-12">
            {statement.map((line, i) => (
              <span key={line} className="rise" style={{ "--i": 3 + i } as React.CSSProperties}>
                <span>{line}</span>
              </span>
            ))}
          </p>

          <p
            className="fade mt-7 max-w-[44ch] text-[0.9375rem] leading-relaxed text-ink-dim lg:mt-9"
            style={{ "--i": 8 } as React.CSSProperties}
          >
            {site.support}
          </p>

          <div className="fade mt-9 flex flex-wrap items-center gap-3" style={{ "--i": 10 } as React.CSSProperties}>
            <Magnetic>
              <Link href="#work" className="btn btn-solid">
                {site.cta.primary}
                <span aria-hidden>↓</span>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="#contact" className="btn btn-line">
                {site.cta.secondary}
              </Link>
            </Magnetic>
          </div>
        </div>

        <p
          className="fade mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule pt-5 lg:absolute lg:inset-x-[var(--gutter)] lg:bottom-8 lg:mt-0"
          style={{ "--i": 12 } as React.CSSProperties}
        >
          {site.meta.map((m) => (
            <span key={m} className="mono-label">{m}</span>
          ))}
          <span className="mono-label ml-auto hidden sm:inline">01 / Reveal</span>
        </p>
      </div>
    </section>
  );
}
