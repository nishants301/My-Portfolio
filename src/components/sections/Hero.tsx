"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import Magnetic from "@/components/ui/Magnetic";
import CoreFallback from "@/components/three/CoreFallback";

// The 3D scene is the heaviest thing on the page and is not needed for the
// content to be read, so it stays out of the initial bundle entirely.
const CoreScene = dynamic(() => import("@/components/three/CoreScene"), { ssr: false });

/**
 * Hero.
 *
 * All copy is HTML — sharp, selectable, readable by assistive tech, and
 * present before a single byte of Three.js arrives. The scene sits behind it
 * and is decorative: remove it and nothing is lost but atmosphere.
 */
export default function Hero() {
  // Capability is resolved before the dynamic import can fire. dynamic()
  // fetches its chunk the moment the component renders, so deciding *inside*
  // CoreScene would still ship ~250KB of Three.js to a phone that then draws
  // the static fallback anyway.
  const [use3D, setUse3D] = useState(false);
  // The decorative visual is withheld until after hydration. Rendering it
  // server-side made it the largest layout-shift contributor: it is absolutely
  // positioned inside a section whose height settles as webfonts swap, so it
  // moved after paint. Nothing is lost — it is ornament, and the copy is
  // server-rendered either way.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 1024) return;              // reduced detail on small screens
    if ((navigator.hardwareConcurrency ?? 4) < 4) return;
    try {
      const c = document.createElement("canvas");
      if (c.getContext("webgl2") || c.getContext("webgl")) setUse3D(true);
    } catch { /* leave the fallback in place */ }
  }, []);

  return (
    <section id="top" className="relative min-h-[100svh] overflow-hidden">
      <div className="grid-field mask-radial absolute inset-0" aria-hidden />
      {mounted && (use3D ? <CoreScene /> : <CoreFallback />)}

      {/* Scrim keeps the headline legible against the scene at every size. */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--color-ground)_0%,color-mix(in_srgb,var(--color-ground)_86%,transparent)_38%,transparent_72%)]"
        aria-hidden
      />

      <div className="shell relative flex min-h-[100svh] flex-col justify-center py-28">
        {/* Availability */}
        <div className="flex items-center gap-2.5">
          <span className="pip h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
          <span className="mono-label">
            Available for work · {site.location}
          </span>
        </div>

        <h1 className="display mt-7 text-[clamp(2.5rem,7.6vw,6.25rem)]">
          {site.name}
        </h1>
        <p className="mono-label mt-5 !text-ink-dim">{site.roleLong}</p>

        <p className="mt-10 max-w-[24ch] text-[clamp(1.375rem,3.2vw,2.5rem)] font-medium leading-[1.12] tracking-[-0.03em] text-ink">
          {site.statement}
        </p>

        <p className="mt-7 max-w-[58ch] text-[0.9375rem] leading-relaxed text-ink-dim">
          {site.support}
        </p>

        <div className="mt-11 flex flex-wrap items-center gap-3">
          <Magnetic>
            <Link
              href="#work"
              className="group inline-flex items-center gap-2.5 rounded-full bg-signal px-7 py-3.5 text-sm font-medium text-ground transition-colors hover:bg-ink"
            >
              {site.cta.primary}
              <span aria-hidden className="transition-transform group-hover:translate-y-0.5">↓</span>
            </Link>
          </Magnetic>
          <Magnetic>
            <a
              href={`mailto:${site.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-rule-strong px-7 py-3.5 text-sm text-ink transition-colors hover:border-signal hover:text-signal"
            >
              {site.cta.secondary}
            </a>
          </Magnetic>
        </div>

        {/* Status display. Labelled as an interface readout so it is never
            mistaken for live infrastructure telemetry. */}
        <dl
          className="mt-20 flex flex-wrap gap-x-10 gap-y-4 border-t border-rule pt-6"
          aria-label="Interface status display"
        >
          {site.status.map((s) => (
            <div key={s.k} className="flex items-baseline gap-2">
              <dt className="mono-label">{s.k}</dt>
              <dd className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-signal">
                {s.v}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
