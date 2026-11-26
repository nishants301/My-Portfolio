"use client";

import { useId } from "react";
import type { Project } from "@/data/projects";

/**
 * Per-project visual. Each primary project gets its own purpose-built
 * illustration rather than a shared card treatment, so the five do not read as
 * one template with different text.
 *
 * All of these are SVG/CSS drawn from project data — no stock imagery, no
 * screenshots of screenshots. They are *illustrations of the architecture*,
 * and the UI labels them as such where a visitor could mistake one for a
 * screen recording of the live product.
 */

const Frame = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <figure className="overflow-hidden rounded-[14px] border border-rule bg-surface">
    <figcaption className="flex items-center justify-between gap-3 border-b border-rule px-4 py-2.5">
      <span className="mono-label">{label}</span>
      <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint/70">
        Illustration
      </span>
    </figcaption>
    <div className="relative aspect-[16/10] bg-ground">
      <div className="grid-field absolute inset-0 opacity-50" aria-hidden />
      {children}
    </div>
  </figure>
);

/* ---------- 01 Swiggy: an analytics command centre ---------- */
function Analytics() {
  const id = useId();
  const bars = Array.from({ length: 26 }, (_, i) => 18 + Math.abs(Math.sin(i * 0.72)) * 70);
  return (
    <svg viewBox="0 0 640 400" className="absolute inset-0 h-full w-full" role="img"
         aria-label="Illustration of an analytics dashboard: a daily collection pipeline feeding a chart and metric tiles.">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c8f751" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#c8f751" stopOpacity="0.04" />
        </linearGradient>
      </defs>

      {/* pipeline strip */}
      <g fontFamily="monospace" fontSize="9" fill="#8d8a81">
        {["COLLECT", "UPSERT", "RENDER"].map((t, i) => (
          <g key={t} transform={`translate(${34 + i * 150}, 34)`}>
            <rect width="110" height="26" rx="6" fill="#181816" stroke="#2a2a26" />
            <text x="12" y="17">{t}</text>
            {i < 2 && <path d="M118 13 L144 13" stroke="#c8f751" strokeOpacity="0.5" strokeWidth="1" className="flowing" />}
          </g>
        ))}
        <g transform="translate(506, 34)">
          <rect width="100" height="26" rx="6" fill="#20201d" stroke="#c8f751" strokeOpacity="0.35" />
          <text x="12" y="17" fill="#c8f751">DAILY</text>
        </g>
      </g>

      {/* chart */}
      <g transform="translate(34, 96)">
        <rect width="572" height="200" rx="8" fill="#121211" stroke="#2a2a26" />
        {[40, 90, 140].map((y) => (
          <line key={y} x1="16" y1={y} x2="556" y2={y} stroke="#f2efe8" strokeOpacity="0.05" />
        ))}
        {bars.map((h, i) => (
          <rect key={i} x={20 + i * 21} y={180 - h} width="12" height={h} rx="2" fill={`url(#g${id})`} />
        ))}
        <polyline
          points={bars.map((h, i) => `${26 + i * 21},${180 - h - 8}`).join(" ")}
          fill="none" stroke="#c8f751" strokeWidth="1.5" strokeOpacity="0.8"
        />
      </g>

      {/* metric tiles */}
      <g transform="translate(34, 312)" fontFamily="monospace">
        {[["70+", "OUTLETS"], ["~30", "ACCOUNTS"], ["0", "MANUAL"]].map(([v, k], i) => (
          <g key={k} transform={`translate(${i * 192}, 0)`}>
            <rect width="180" height="52" rx="8" fill="#181816" stroke="#2a2a26" />
            <text x="14" y="26" fontSize="18" fill="#f2efe8">{v}</text>
            <text x="14" y="42" fontSize="8" fill="#8d8a81" letterSpacing="1.4">{k}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

/* ---------- 02 Propalate: interconnected modules + access control ---------- */
function Modules() {
  const mods = [
    { t: "CRM", x: 70, y: 86 }, { t: "SALES", x: 250, y: 60 }, { t: "REVENUE", x: 430, y: 86 },
    { t: "HR", x: 70, y: 232 }, { t: "TASKS", x: 250, y: 258 }, { t: "ANALYTICS", x: 430, y: 232 },
  ];
  return (
    <svg viewBox="0 0 640 400" className="absolute inset-0 h-full w-full" role="img"
         aria-label="Illustration of an operations platform: six connected modules behind a role-based access layer.">
      {/* connections through a central access gate */}
      <g stroke="#c8f751" strokeOpacity="0.22" strokeWidth="1">
        {mods.map((m) => (
          <line key={m.t} x1={m.x + 70} y1={m.y + 26} x2="320" y2="172" />
        ))}
      </g>

      <g transform="translate(262, 146)">
        <rect width="116" height="52" rx="10" fill="#20201d" stroke="#c8f751" strokeOpacity="0.5" />
        <text x="18" y="24" fontFamily="monospace" fontSize="10" fill="#c8f751">RBAC</text>
        <text x="18" y="40" fontFamily="monospace" fontSize="8" fill="#8d8a81" letterSpacing="1">AUDIT LOG</text>
      </g>

      {mods.map((m) => (
        <g key={m.t} transform={`translate(${m.x}, ${m.y})`}>
          <rect width="140" height="52" rx="8" fill="#181816" stroke="#2a2a26" />
          <circle cx="18" cy="26" r="3" fill="#c8f751" fillOpacity="0.7" />
          <text x="32" y="30" fontFamily="monospace" fontSize="10" fill="#f2efe8">{m.t}</text>
        </g>
      ))}
    </svg>
  );
}

/* ---------- 03 ReplyJi: a message thread ---------- */
function Thread() {
  return (
    <div className="absolute inset-0 flex flex-col justify-end gap-2.5 p-5 sm:p-7">
      <p className="mono-label mb-1">Sample conversation · not customer data</p>

      <div className="max-w-[78%] self-start rounded-[14px] rounded-bl-[4px] border border-rule bg-panel px-4 py-2.5">
        <p className="text-[0.8125rem] text-ink">Bhai, kal ka order status batao?</p>
        <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint">Customer · 10:42</p>
      </div>

      <div className="flex items-center gap-2 self-end">
        <span className="mono-label">Detected · Hinglish</span>
        <span className="h-1 w-1 rounded-full bg-signal" aria-hidden />
      </div>

      <div className="max-w-[82%] self-end rounded-[14px] rounded-br-[4px] border border-signal/30 bg-signal-wash px-4 py-2.5">
        <p className="text-[0.8125rem] text-ink">
          Namaste! Kal ka order dispatch ho chuka hai — aaj shaam tak pahunch jayega. Tracking bhej doon?
        </p>
        <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-signal/80">Auto-reply · 10:42</p>
      </div>

      <div className="mt-1 flex flex-wrap gap-1.5">
        {["Hindi", "Hinglish", "English", "Tamil", "Bengali"].map((l, i) => (
          <span key={l}
                className={`rounded-full border px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.1em] ${
                  i === 1 ? "border-signal/40 text-signal" : "border-rule text-ink-faint"}`}>
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- 04 Agent fleet: workflow graph with an approval gate ---------- */
function AgentGraph() {
  return (
    <svg viewBox="0 0 640 400" className="absolute inset-0 h-full w-full" role="img"
         aria-label="Illustration of an agent workflow: discovery and drafting flowing into a human approval gate before publishing.">
      <g stroke="#c8f751" strokeOpacity="0.3" strokeWidth="1" fill="none">
        <path d="M150 112 L250 112" className="flowing" />
        <path d="M150 288 L250 288" className="flowing" />
        <path d="M390 112 L452 180" className="flowing" />
        <path d="M390 288 L452 220" className="flowing" />
        <path d="M568 200 L600 200" />
      </g>

      {[
        { t: "DISCOVER", s: "source", x: 24, y: 86 },
        { t: "NURTURE", s: "drip", x: 24, y: 262 },
        { t: "DRAFT", s: "llm", x: 250, y: 86 },
        { t: "DRAFT", s: "llm", x: 250, y: 262 },
      ].map((n, i) => (
        <g key={i} transform={`translate(${n.x}, ${n.y})`}>
          <rect width="140" height="52" rx="8" fill="#181816" stroke="#2a2a26" />
          <text x="16" y="24" fontFamily="monospace" fontSize="10" fill="#f2efe8">{n.t}</text>
          <text x="16" y="40" fontFamily="monospace" fontSize="8" fill="#8d8a81" letterSpacing="1">{n.s}</text>
        </g>
      ))}

      {/* the gate */}
      <g transform="translate(452, 168)">
        <rect width="116" height="64" rx="10" fill="#20201d" stroke="#c8f751" strokeOpacity="0.55" />
        <text x="16" y="26" fontFamily="monospace" fontSize="10" fill="#c8f751">HUMAN</text>
        <text x="16" y="42" fontFamily="monospace" fontSize="10" fill="#c8f751">APPROVAL</text>
        <text x="16" y="56" fontFamily="monospace" fontSize="8" fill="#8d8a81" letterSpacing="1">REQUIRED</text>
      </g>

      <g transform="translate(600, 176)">
        <rect width="16" height="48" rx="4" fill="#c8f751" fillOpacity="0.18" />
      </g>

      <text x="24" y="376" fontFamily="monospace" fontSize="8" fill="#8d8a81" letterSpacing="1.4">
        NOTHING PUBLIC SHIPS WITHOUT A PERSON APPROVING IT
      </text>
    </svg>
  );
}

/* ---------- 05 Plateful Technologies: WebGL preview ---------- */
function Webgl() {
  return (
    <svg viewBox="0 0 640 400" className="absolute inset-0 h-full w-full" role="img"
         aria-label="Illustration of a WebGL marketing site: wireframe geometry with depth and highlights.">
      <g stroke="#f2efe8" strokeOpacity="0.16" fill="none">
        {Array.from({ length: 11 }, (_, i) => (
          <ellipse key={i} cx="320" cy="200" rx={40 + i * 24} ry={(40 + i * 24) * 0.36} />
        ))}
      </g>
      <g stroke="#c8f751" strokeOpacity="0.4" fill="none">
        <ellipse cx="320" cy="200" rx="88" ry="32" transform="rotate(26 320 200)" />
        <ellipse cx="320" cy="200" rx="88" ry="32" transform="rotate(-26 320 200)" />
      </g>
      <circle cx="320" cy="200" r="26" fill="#c8f751" fillOpacity="0.14" stroke="#c8f751" strokeOpacity="0.6" />
      <g fontFamily="monospace" fontSize="8" fill="#8d8a81" letterSpacing="1.4">
        <text x="24" y="40">THREE.JS · WEBGL · GLSL</text>
        <text x="24" y="376">PROCEDURAL GEOMETRY · NO DOWNLOADED MODELS</text>
      </g>
    </svg>
  );
}

const VISUALS: Record<string, { label: string; el: React.ReactNode }> = {
  "swiggy-analytics": { label: "Analytics command centre", el: <Analytics /> },
  "propalate-os": { label: "Operations architecture", el: <Modules /> },
  replyji: { label: "Reply engine", el: <Thread /> },
  "agent-fleet": { label: "Agent workflow", el: <AgentGraph /> },
  "plateful-technologies": { label: "WebGL experience", el: <Webgl /> },
};

export default function ProjectVisual({ project }: { project: Project }) {
  const v = VISUALS[project.slug];
  if (!v) return null;
  return <Frame label={v.label}>{v.el}</Frame>;
}
