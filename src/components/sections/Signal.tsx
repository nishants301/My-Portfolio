import Link from "next/link";
import { EDGES, NODES } from "@/data/systems";

/**
 * Scene 04 — Reconstruct.
 *
 * The points that were a face travel into the seven stages of the pipeline and
 * stream along its connections. The stage labels are real HTML laid out in the
 * same box the stage draws the graph into, so the two always agree.
 *
 * The section is tall and its content is `position: sticky`: the frame holds
 * while the points travel, using native scrolling — nothing is pinned by script.
 */
export default function Signal() {
  const byId = (id: string) => NODES.find((n) => n.id === id)!;

  return (
    <section id="signal" data-scene="reconstruct" className="relative h-[190svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-clip py-20">
        <div className="shell">
          <p className="mono-label">04 / Reconstruct</p>
          <h2 className="display mt-5 max-w-[18ch] text-[clamp(2.25rem,5.4vw,4.75rem)]">
            Then put back together <span className="text-ink-dim">as a system.</span>
          </h2>
        </div>

        <div className="shell mt-8 lg:mt-12">
          <div data-stage-graph className="relative mx-auto aspect-[5/4] w-full max-w-[74rem] sm:aspect-[960/360]">
            {/* Shown only when there is no live stage: the same graph, drawn flat. */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="poster absolute inset-0 h-full w-full" aria-hidden>
              {EDGES.map(([a, b]) => {
                const p = byId(a);
                const q = byId(b);
                const dx = (q.x - p.x) * 50;
                return (
                  <path
                    key={`${a}-${b}`}
                    d={`M${p.x * 100} ${p.y * 100} C ${p.x * 100 + dx} ${p.y * 100}, ${q.x * 100 - dx} ${q.y * 100}, ${q.x * 100} ${q.y * 100}`}
                    fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>

            <ol aria-label="The seven stages the points resolve into" className="absolute inset-0" style={{ opacity: "calc(var(--graph, 0) * 2 - 1)" }}>
              {NODES.map((n, i) => (
                <li key={n.id} className="absolute" style={{ left: `${n.x * 100}%`, top: `${n.y * 100}%` }}>
                  <span className="poster absolute left-0 top-0 block h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink bg-ground" aria-hidden />
                  <span aria-hidden className="mono-label absolute bottom-4 left-0 -translate-x-1/2 !text-ink sm:hidden">
                    {i + 1}
                  </span>
                  <span
                    className={[
                      "mono-label absolute hidden whitespace-nowrap !text-ink-dim sm:block",
                      n.y < 0.45 || (n.y < 0.55 && i % 2 === 0) ? "bottom-7" : "top-7",
                      i === 0 ? "left-0 -translate-x-2" : i === NODES.length - 1 ? "right-0 translate-x-2" : "left-0 -translate-x-1/2",
                    ].join(" ")}
                  >
                    {n.label}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="shell mt-8 lg:mt-12">
          <p className="mono-label mb-6 !leading-relaxed sm:hidden" aria-hidden>
            {NODES.map((n, i) => `${i + 1} ${n.label}`).join("  ·  ")}
          </p>
          <p className="max-w-[58ch] text-[0.9375rem] leading-relaxed text-ink-dim">
            The shape most of these systems share. A request is orchestrated, reasoned over and
            checked — and where the result is public, a person approves it before it ships.
          </p>
          <Link href="#work" className="link-u mono-label mt-6 inline-block !text-ink">
            See it in the work ↓
          </Link>
        </div>
      </div>
    </section>
  );
}
