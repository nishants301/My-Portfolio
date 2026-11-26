"use client";

import { useEffect, useRef, useState } from "react";
import { EDGES, LAYERS, NODES, type LayerId, type NodeId } from "@/data/systems";
import Reveal from "@/components/motion/Reveal";

/**
 * The systems lab — "Inside the machine".
 *
 * A working interface, not a picture of one: stages are buttons, the run is
 * application state, and a person really does have to press Approve for the
 * request to reach the output. Layers highlight the stages they live in; they
 * never hide the rest of the path, because the path is the point.
 *
 * It is a scripted run through a generalised pipeline, and the interface says
 * so. It is not reading any deployed system.
 *
 * State is carried without colour: filled means active, outlined means done,
 * dashed means waiting on something — a person, or a retry.
 */
const PATH: NodeId[] = ["input", "orchestration", "model", "tools", "validation", "approval", "output"];
const GATE = PATH.indexOf("approval");
const STEP = 850; // ms a request spends at each stage

type Phase = "idle" | "running" | "retrying" | "approval" | "done" | "declined";
type Run = { phase: Phase; at: number; log: string[] };
type NodeState = "idle" | "active" | "done" | "waiting" | "retry" | "stopped";

const LINES: Record<NodeId, string> = {
  input: "User input received and treated as untrusted data.",
  orchestration: "Orchestration planned the steps, with a cap on how many.",
  model: "Model drafted a response.",
  tools: "Tools and retrieval returned data.",
  validation: "Validation passed its schema and policy checks.",
  approval: "Public output: waiting for a person to approve.",
  output: "Output delivered, with an audit record.",
};

const STATE_LABEL: Record<NodeState, string> = {
  idle: "",
  active: "Processing",
  done: "Done",
  waiting: "Needs approval",
  retry: "Retry 2 of 2",
  stopped: "Stopped here",
};

function useRun(failTool: boolean) {
  const [run, setRun] = useState<Run>({ phase: "idle", at: -1, log: [] });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clear, []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const start = () => {
    clear();
    let t = 0;
    let log: string[] = [];
    const push = (phase: Phase, at: number, line: string, wait: number) => {
      log = [...log, line];
      const snap: Run = { phase, at, log };
      later(() => setRun(snap), t);
      t += wait;
    };
    for (let i = 0; i <= GATE; i++) {
      const id = PATH[i];
      if (id === "tools" && failTool) {
        push("retrying", i, "Tool call failed. Backing off, then retrying — attempt 2 of 2.", STEP * 1.7);
        push("running", i, "Retry succeeded. The step is idempotent, so nothing was duplicated.", STEP);
      } else if (i === GATE) {
        push("approval", i, LINES.approval, 0);
      } else {
        push("running", i, LINES[id], STEP);
      }
    }
  };

  const approve = () => {
    if (run.phase !== "approval") return;
    clear();
    const log = [...run.log, "Approved by a person."];
    setRun({ phase: "running", at: GATE, log });
    later(() => setRun({ phase: "done", at: PATH.length - 1, log: [...log, LINES.output] }), STEP);
  };

  const decline = () => {
    if (run.phase !== "approval") return;
    clear();
    setRun({ phase: "declined", at: GATE, log: [...run.log, "Declined. Nothing was sent; the decision is logged."] });
  };

  const reset = () => {
    clear();
    setRun({ phase: "idle", at: -1, log: [] });
  };

  const stateOf = (id: NodeId): NodeState => {
    const i = PATH.indexOf(id);
    if (run.at < 0 || i > run.at) return "idle";
    if (i < run.at || run.phase === "done") return "done";
    if (run.phase === "approval") return "waiting";
    if (run.phase === "retrying") return "retry";
    if (run.phase === "declined") return "stopped";
    return "active";
  };

  return { run, start, approve, decline, reset, stateOf };
}

const X = (v: number) => 40 + v * 880;
const Y = (v: number) => 30 + v * 300;
const node = (id: NodeId) => NODES.find((n) => n.id === id)!;

const SHELL: Record<NodeState, string> = {
  idle: "border-rule-strong bg-panel text-ink-dim hover:border-ink hover:text-ink",
  active: "border-ink bg-ink text-ground",
  done: "border-ink bg-ground text-ink",
  waiting: "border-dashed border-ink bg-signal-wash text-ink",
  retry: "border-dashed border-ink-dim bg-panel text-ink",
  stopped: "border-ink-faint bg-ground text-ink-faint",
};

export default function Lab() {
  const [layer, setLayer] = useState<LayerId>("core");
  const [selected, setSelected] = useState<NodeId>("orchestration");
  const [failTool, setFailTool] = useState(false);
  const { run, start, approve, decline, reset, stateOf } = useRun(failTool);

  const active = LAYERS.find((l) => l.id === layer)!;
  const shown = node(selected);
  const busy = run.phase === "running" || run.phase === "retrying";

  const stageButton = (id: NodeId, wide = false) => {
    const n = node(id);
    const st = stateOf(id);
    const inLayer = n.layers.includes(layer);
    return (
      <button
        type="button"
        onClick={() => setSelected(id)}
        aria-pressed={id === selected}
        className={[
          "rounded-[10px] border px-2 text-center transition-[background-color,border-color,color,opacity] duration-300",
          wide ? "flex w-full items-center justify-between gap-3 px-4 py-3 text-left" : "h-[52px] w-[116px]",
          SHELL[st],
          inLayer ? "opacity-100" : "opacity-35",
          id === selected ? "outline outline-1 outline-offset-[3px] outline-ink" : "",
        ].join(" ")}
      >
        <span className="block font-mono text-[0.625rem] uppercase leading-tight tracking-[0.1em]">{n.label}</span>
        <span className={`block font-mono text-[0.5rem] uppercase tracking-[0.12em] ${wide ? "" : "mt-0.5"} ${st === "active" ? "" : "opacity-70"}`}>
          {STATE_LABEL[st]}
        </span>
      </button>
    );
  };

  return (
    <section id="systems" data-scene="lab" className="relative scroll-mt-20 border-t border-rule bg-ground py-28 sm:py-36">
      <div className="shell">
        <Reveal>
          <p className="mono-label">Systems lab</p>
          <h2 className="display mt-6 max-w-[14ch] text-[clamp(2.5rem,6.4vw,5.5rem)]">Inside the machine.</h2>
          <p className="mt-8 max-w-[60ch] text-[0.9375rem] leading-relaxed text-ink-dim">
            The shape most of these systems share. Select a stage for what it is for, what decides its
            design, and how it fails. Run a request through it — it will stop and wait for you at the
            approval gate.
          </p>
        </Reveal>

        <Reveal className="mt-12">
          <div role="group" aria-label="Highlight a layer of the architecture" className="flex flex-wrap gap-2">
            {LAYERS.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={l.id === layer}
                onClick={() => setLayer(l.id)}
                className={`rounded-full border px-4 py-2 text-[0.8125rem] transition-colors duration-300 ${
                  l.id === layer ? "border-ink bg-ink text-ground" : "border-rule-strong text-ink-dim hover:border-ink hover:text-ink"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <p className="mt-4 min-h-[2.5rem] max-w-[70ch] text-[0.8125rem] leading-relaxed text-ink-faint" aria-live="polite">
            {active.blurb}
          </p>
        </Reveal>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-[14px] border border-rule-strong bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-3">
                <span className="mono-label">Demonstration · scripted run, not a live system</span>
                <div className="flex flex-wrap items-center gap-2">
                  {run.phase === "approval" ? (
                    <>
                      <button type="button" onClick={approve} className="btn btn-solid !min-h-9 !px-4">Approve</button>
                      <button type="button" onClick={decline} className="btn btn-line !min-h-9 !px-4">Decline</button>
                    </>
                  ) : run.phase === "done" || run.phase === "declined" ? (
                    <button type="button" onClick={reset} className="btn btn-line !min-h-9 !px-4">Reset</button>
                  ) : (
                    <button type="button" onClick={start} disabled={busy} className="btn btn-solid !min-h-9 !px-4">
                      {busy ? "Running" : "Run a request"}
                    </button>
                  )}
                </div>
              </div>

              {/* The diagram. On a phone it becomes a vertical list: same stages, same states. */}
              <div className="relative hidden bg-ground sm:block">
                <div className="hairline-grid absolute inset-0 opacity-60" aria-hidden />
                <svg viewBox="0 0 960 360" className="relative block h-auto w-full">
                  <g fill="none" strokeWidth="1.25" stroke="#f4f3ef">
                    {EDGES.map(([a, b]) => {
                      const na = node(a);
                      const nb = node(b);
                      const reach = Math.max(PATH.indexOf(a), PATH.indexOf(b));
                      // The direct route to output is the one taken when no approval is needed.
                      // This run needs one, so that wire stays dark.
                      const bypass = a === "validation" && b === "output";
                      const travelled = !bypass && run.phase !== "idle" && run.at >= reach;
                      const live = !bypass && busy && run.at === reach;
                      const d =
                        Math.abs(na.x - nb.x) < 0.02
                          ? `M${X(na.x)} ${Y(na.y) + 26} L ${X(nb.x)} ${Y(nb.y) - 26}`
                          : `M${X(na.x) + 58} ${Y(na.y)} C ${X(na.x) + 112} ${Y(na.y)}, ${X(nb.x) - 112} ${Y(nb.y)}, ${X(nb.x) - 58} ${Y(nb.y)}`;
                      return (
                        <path
                          key={`${a}-${b}`}
                          d={d}
                          strokeOpacity={travelled ? 0.85 : 0.16}
                          strokeDasharray={bypass ? "2 6" : undefined}
                          className={live ? "flowing" : undefined}
                        />
                      );
                    })}
                  </g>
                  {NODES.map((n) => (
                    <g key={n.id} transform={`translate(${X(n.x) - 58}, ${Y(n.y) - 26})`}>
                      <foreignObject width="116" height="52" overflow="visible">
                        {stageButton(n.id)}
                      </foreignObject>
                    </g>
                  ))}
                </svg>
              </div>
              <ol className="space-y-2 p-4 sm:hidden">
                {PATH.map((id) => (
                  <li key={id}>{stageButton(id, true)}</li>
                ))}
              </ol>

              <div className="grid gap-4 border-t border-rule px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-start">
                <ol aria-live="polite" aria-label="Run log" className="min-h-[4.5rem] space-y-1.5">
                  {run.log.length === 0 ? (
                    <li className="text-[0.8125rem] text-ink-faint">Nothing has run yet.</li>
                  ) : (
                    run.log.slice(-4).map((line, i, all) => (
                      <li key={line} className={`text-[0.8125rem] leading-snug ${i === all.length - 1 ? "text-ink" : "text-ink-faint"}`}>
                        {line}
                      </li>
                    ))
                  )}
                </ol>
                <label className={`flex cursor-pointer items-center gap-2.5 ${busy || run.phase === "approval" ? "pointer-events-none opacity-40" : ""}`}>
                  <input
                    type="checkbox"
                    checked={failTool}
                    disabled={busy || run.phase === "approval"}
                    onChange={(e) => setFailTool(e.target.checked)}
                    className="h-4 w-4 accent-[#f4f3ef]"
                  />
                  <span className="mono-label !text-ink-dim">Make a tool call fail</span>
                </label>
              </div>
            </div>

            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2" aria-label="How state is shown">
              {[
                { k: "Active", c: "border-ink bg-ink" },
                { k: "Done", c: "border-ink" },
                { k: "Waiting / retrying", c: "border-dashed border-ink" },
                { k: "Outside the layer", c: "border-rule-strong opacity-40" },
              ].map((l) => (
                <li key={l.k} className="flex items-center gap-2.5">
                  <span aria-hidden className={`h-3 w-5 rounded-[3px] border ${l.c}`} />
                  <span className="mono-label">{l.k}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ---------- Inspector ---------- */}
          <div className="lg:col-span-4">
            <div className="rounded-[14px] border border-rule-strong bg-panel p-6" aria-live="polite">
              <p className="mono-label">Stage</p>
              <h3 className="display mt-3 text-[2rem] leading-none">{shown.label}</h3>
              <p className="mt-5 text-[0.9375rem] leading-relaxed text-ink-dim">{shown.summary}</p>

              <div className="mt-6 border-t border-rule pt-5">
                <h4 className="mono-label">Implementation consideration</h4>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-ink-dim">{shown.tradeoff}</p>
              </div>
              <div className="mt-6 border-t border-rule pt-5">
                <h4 className="mono-label">Failure mode</h4>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-ink-dim">{shown.failure}</p>
              </div>
              <div className="mt-6 border-t border-rule pt-5">
                <h4 className="mono-label">Typically built with</h4>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {shown.tech.map((t) => (
                    <li key={t} className="rounded-full border border-rule-strong px-2.5 py-1 font-mono text-[0.625rem] text-ink-dim">{t}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 border-t border-rule pt-5">
                <h4 className="mono-label">Takes part in</h4>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-faint">
                  {LAYERS.filter((l) => shown.layers.includes(l.id)).map((l) => l.label).join(" · ")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
