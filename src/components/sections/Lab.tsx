"use client";

import { useMemo, useState } from "react";
import { EDGES, LAYERS, NODES, type LayerId, type NodeId } from "@/data/systems";
import Reveal from "@/components/motion/Reveal";

/**
 * Section B — "Inside the machine".
 *
 * A real interactive diagram, not a picture of one. Nodes are buttons, state
 * lives in React, the keyboard works, and the selected node's detail is
 * announced through a live region.
 *
 * It is explicitly labelled as a generalised illustration. Animating packets
 * along a wire and implying they are real production traffic would be the
 * kind of claim this whole site is built to avoid.
 */

type RunState = "idle" | "running" | "approval" | "done";

export default function Lab() {
  const [layer, setLayer] = useState<LayerId>("core");
  const [selected, setSelected] = useState<NodeId>("orchestration");
  const [run, setRun] = useState<RunState>("idle");

  const visible = useMemo(
    () => NODES.filter((n) => n.layers.includes(layer)),
    [layer]
  );
  const visibleIds = useMemo(() => new Set(visible.map((n) => n.id)), [visible]);
  const edges = useMemo(
    () => EDGES.filter(([a, b]) => visibleIds.has(a) && visibleIds.has(b)),
    [visibleIds]
  );

  const node = NODES.find((n) => n.id === selected)!;
  const activeLayer = LAYERS.find((l) => l.id === layer)!;

  // A simulated pass through the pipeline. Labelled as a demonstration.
  const demo = () => {
    if (run !== "idle") return;
    setRun("running");
    window.setTimeout(() => setRun("approval"), 1500);
    window.setTimeout(() => setRun("done"), 2900);
    window.setTimeout(() => setRun("idle"), 5200);
  };

  const X = (v: number) => 40 + v * 880;
  const Y = (v: number) => 30 + v * 300;

  return (
    <section id="systems" className="relative scroll-mt-24 border-t border-rule py-28 sm:py-36">
      <div className="shell">
        <Reveal>
          <p className="mono-label">02 / Architecture</p>
          <h2 className="display mt-5 max-w-[14ch] text-[clamp(2.25rem,6vw,4.5rem)]">
            Inside the machine.
          </h2>
          <p className="mt-7 max-w-[62ch] text-[0.9375rem] leading-relaxed text-ink-dim">
            The shape most of these systems share. Select a stage for what it
            does, what it trades away, and how it fails. This is a generalised
            illustration of the pipeline — not a live view of any running
            deployment.
          </p>
        </Reveal>

        {/* ---------- Layer filter ---------- */}
        <Reveal className="mt-10">
          <div role="tablist" aria-label="Architecture layers" className="flex flex-wrap gap-2">
            {LAYERS.map((l) => {
              const on = l.id === layer;
              return (
                <button
                  key={l.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setLayer(l.id)}
                  className={[
                    "rounded-full border px-4 py-2 text-[0.8125rem] transition-colors",
                    on
                      ? "border-signal bg-signal text-ground"
                      : "border-rule text-ink-dim hover:border-rule-strong hover:text-ink",
                  ].join(" ")}
                >
                  {l.label}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-[0.8125rem] text-ink-faint">{activeLayer.blurb}</p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* ---------- Diagram ---------- */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[14px] border border-rule bg-surface">
              <div className="flex items-center justify-between gap-4 border-b border-rule px-4 py-2.5">
                <span className="mono-label">Pipeline · {activeLayer.label}</span>
                <button
                  onClick={demo}
                  disabled={run !== "idle"}
                  className="rounded-full border border-rule px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-ink-dim transition-colors enabled:hover:border-signal enabled:hover:text-signal disabled:opacity-50"
                >
                  {run === "idle" ? "Run demo" : run === "running" ? "Running…" : run === "approval" ? "Awaiting approval" : "Complete"}
                </button>
              </div>

              <div className="relative bg-ground">
                <div className="grid-field absolute inset-0 opacity-50" aria-hidden />
                <svg viewBox="0 0 960 360" className="relative block h-full w-full">
                  {/* edges */}
                  <g fill="none" strokeWidth="1.25">
                    {edges.map(([a, b]) => {
                      const na = NODES.find((n) => n.id === a)!;
                      const nb = NODES.find((n) => n.id === b)!;
                      const lit = run === "running" || run === "done";
                      // Nodes sharing a column need a vertical connector. A
                      // horizontal bezier between them folds back on itself
                      // and draws a Z across the diagram.
                      const sameColumn = Math.abs(na.x - nb.x) < 0.02;
                      const d = sameColumn
                        ? `M${X(na.x)} ${Y(na.y) + 26} L ${X(nb.x)} ${Y(nb.y) - 26}`
                        : `M${X(na.x) + 54} ${Y(na.y)} C ${X(na.x) + 110} ${Y(na.y)}, ${X(nb.x) - 110} ${Y(nb.y)}, ${X(nb.x) - 54} ${Y(nb.y)}`;
                      return (
                        <path
                          key={`${a}-${b}`}
                          d={d}
                          stroke={lit ? "#c8f751" : "#f2efe8"}
                          strokeOpacity={lit ? 0.55 : 0.14}
                          className={lit ? "flowing" : undefined}
                        />
                      );
                    })}
                  </g>

                  {/* nodes */}
                  {visible.map((n) => {
                    const on = n.id === selected;
                    const gated = n.id === "approval" && run === "approval";
                    return (
                      <g key={n.id} transform={`translate(${X(n.x) - 54}, ${Y(n.y) - 26})`}>
                        <foreignObject width="108" height="52" overflow="visible">
                          <button
                            onClick={() => setSelected(n.id)}
                            aria-pressed={on}
                            className={[
                              "h-[52px] w-[108px] rounded-[10px] border px-2 text-center transition-colors",
                              on
                                ? "border-signal bg-signal-wash text-ink"
                                : "border-rule bg-panel text-ink-dim hover:border-rule-strong hover:text-ink",
                              gated ? "ring-2 ring-signal" : "",
                            ].join(" ")}
                          >
                            <span className="block font-mono text-[0.625rem] uppercase leading-tight tracking-[0.1em]">
                              {n.label}
                            </span>
                          </button>
                        </foreignObject>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* run state legend */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule px-4 py-3">
                {[
                  { k: "Success", c: "bg-signal" },
                  { k: "Approval required", c: "bg-signal/40" },
                  { k: "Retry / failure", c: "bg-ink-faint" },
                ].map((l) => (
                  <span key={l.k} className="flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${l.c}`} aria-hidden />
                    <span className="mono-label">{l.k}</span>
                  </span>
                ))}
                <span className="ml-auto font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint/70">
                  Demonstration
                </span>
              </div>
            </div>
          </div>

          {/* ---------- Inspector ---------- */}
          <div className="lg:col-span-5">
            <div
              className="rounded-[14px] border border-rule bg-panel p-6"
              aria-live="polite"
            >
              <div className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
                <h3 className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-ink">
                  {node.label}
                </h3>
              </div>

              <p className="mt-5 text-[0.9375rem] leading-relaxed text-ink-dim">
                {node.summary}
              </p>

              <div className="mt-7 border-t border-rule pt-5">
                <h4 className="mono-label">Trade-off</h4>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-ink-dim">{node.tradeoff}</p>
              </div>

              <div className="mt-6 border-t border-rule pt-5">
                <h4 className="mono-label">Failure mode</h4>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-ink-dim">{node.failure}</p>
              </div>

              <div className="mt-6 border-t border-rule pt-5">
                <h4 className="mono-label">Typically</h4>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {node.tech.map((t) => (
                    <li key={t} className="rounded-full border border-rule px-2.5 py-1 font-mono text-[0.625rem] text-ink-faint">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Stage list doubles as a keyboard-friendly alternative to the SVG. */}
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {visible.map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => setSelected(n.id)}
                    aria-pressed={n.id === selected}
                    className={`w-full rounded-[10px] border px-3 py-2 text-left text-[0.75rem] transition-colors ${
                      n.id === selected
                        ? "border-signal/50 bg-signal-wash text-ink"
                        : "border-rule text-ink-dim hover:border-rule-strong hover:text-ink"
                    }`}
                  >
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
