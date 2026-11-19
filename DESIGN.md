# DESIGN.md — Nishant Shekhar

Source: this repository, read from the code on 20 Nov 2026.
Status: every token below is VERIFIED against `src/`. There are no TBDs —
if a value appears here it is the value that ships.

---

## 1. Overview

Portfolio of a **Forward Deployed Engineer**. The concept is a
**deployment record**: not a gallery of things that were made, but a field log
of systems pushed into other people's environments — where the data is dirty,
the users are not engineers, and nobody is standing by to restart a job at 3am.

Every section is a **folder** in that record: a tab, a chapter number, a strip
of metadata, then the contents. Layered over it is an **instrument panel** —
mono readouts, counters, status pips, live figures treated as ornament.

Personality: technical, specific, unexcited. Claims are followed by evidence.
Density: sparse prose, dense metadata.
Core principle: **the layout is plain; the motion and the proof do the work.**

### What an FDE portfolio has to prove

This is the brief every decision answers. An FDE is not hired for the ability
to build — that is assumed. They are hired for what survives contact with a
real customer. So the site leads with:

| Claim | Where it is evidenced |
| --- | --- |
| It is in production, not a demo | Live URLs, `Live` status on every folder tab |
| It survives unattended | Idempotent jobs, encrypted session reuse, 3am failure framing |
| Someone else can run it | Handover phase; adoption measured in weeks, not delivery dates |
| Judgment about autonomy | The Safeguards folder — what is *not* allowed to run alone |
| Discovery, not order-taking | Process 01: find the bottleneck before building |

**Nothing is claimed without a number or an artefact behind it.** That rule
decides more layout questions than any aesthetic preference.

> ⚠️ **Positioning conflict, unresolved.** The code still says
> `role: "AI Systems Engineer"` (`src/data/site.ts:3`), and that string feeds
> the `<title>`, OG tags, JSON-LD `jobTitle` and the cover. If Forward Deployed
> Engineer is the positioning, that one constant changes all of it — but the
> résumé PDF, LinkedIn and the OG image would then disagree. Decide once,
> change everywhere. See §10.

---

## 2. Stack (verified)

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15, App Router, fully static output (14 prerendered routes) |
| Language | TypeScript, React 19 |
| Styling | Tailwind v4, tokens declared in `@theme` in `src/app/globals.css` |
| Motion | GSAP + ScrollTrigger; all values centralised in `src/lib/motion.ts` |
| Smooth scroll | Lenis, driven off `gsap.ticker` so ScrollTrigger shares one clock |
| Canvas | Hand-written 2D stipple orb. **No WebGL, no Three.js** |
| Hosting | Vercel, deployed from `main` |
| Images | `next/image`, AVIF/WebP |

Runtime dependencies, complete: `clsx`, `gsap`, `lenis`, `next`, `react`,
`react-dom`. Six. Adding a seventh needs a reason written down.

**Three.js was removed deliberately.** The hero was a WebGL particle field
costing ~170KB, which had to be disabled below 1024px to keep mobile LCP
tolerable — so phones got nothing. The 2D replacement has no dependencies and
runs everywhere. Do not reintroduce a 3D library for decoration.

---

## 3. Colors (verified — `src/app/globals.css`)

Dark only. There is no light theme and no theme switch.

| Token | Value | Use |
| --- | --- | --- |
| `ground` | `#08090a` | Page background. Near-black, never pure black |
| `surface` | `#0e1012` | Folder tone 0 |
| `panel` | `#131619` | Folder tone 1 |
| `raised` | `#191d21` | Folder tone 2 |
| *(inline)* | `#1f242a` | Folder tone 3 |
| `rule` | `rgba(255,255,255,0.07)` | Hairline borders |
| `rule-strong` | `rgba(255,255,255,0.14)` | Emphasised borders, outline buttons |
| `ink` | `#ecedee` | Headings and body |
| `ink-dim` | `#9ba1a6` | Secondary prose |
| `ink-faint` | `#8a9096` | Meta strip, counters, micro-labels |
| `signal` | `#4ade80` | The only accent |
| `signal-dim` | `#2b7a4b` | Reserved; largely unused |
| `warn` | `#f5a524` | Reserved; unused |

### Rules

- **One accent.** `signal` marks state — active tab, live pip, current filter,
  focus. It is never decorative. If something is green it is because it is
  *on*.
- **Depth is tonal, not chromatic.** The folder metaphor it derives from uses
  four hues; on a near-black ground four hues read as noise. The four folder
  tones are elevation steps, with `signal` reserved for the active tab.
- **`ink-faint` is a floor, not a suggestion.** It was `#5f666c` and measured
  **2.68–3.42:1** against the five surfaces — below WCAG AA — while carrying
  every meta label on the site. At `#8a9096` it measures **4.84:1** against the
  lightest tone and **6.18:1** against `ground`. Do not darken it. Anything
  dimmer than `ink-faint` must be non-textual.

Verified contrast, `ink-faint` on each surface: ground 6.18, surface 5.91,
panel 5.63, raised 5.25, tone-3 4.84. All pass AA for normal text.

---

## 4. Typography (verified)

| Role | Family | Loaded as |
| --- | --- | --- |
| Display + body | **Inter** | `next/font/google`, `--font-inter`, `display: swap` |
| Data, labels, numerals | **JetBrains Mono** | `next/font/google`, `--font-mono-jb` |

### Scale in use

| Role | Size | Weight | Tracking | Notes |
| --- | --- | --- | --- | --- |
| Cover display | `clamp(2.75rem, 8.5vw, 7rem)` | 500 | `-0.035em` | `.display`, line-height `0.95` |
| Section display | `clamp(2rem, 5vw, 3.75rem)` | 500 | `-0.035em` | Drawn as SVG outline |
| Section heading | `clamp(1.5rem, 3.4vw, 2.5rem)` | 500 | `-0.035em` | |
| Lead / body | `0.9375rem` | 400 | — | line-height relaxed |
| Card body | `0.875rem` | 400 | — | |
| **Meta strip** | `0.65625rem` | 400 | `0.14em` | mono, uppercase |
| Micro label | `0.625rem` | 400 | `0.12–0.14em` | mono, uppercase |

### Conventions

- **Mono carries data; sans carries prose.** Every number, counter, chapter
  index, stack tag, status and timestamp is mono. This is the single strongest
  typographic signal on the site — an engineering portfolio where the figures
  are set like figures.
- `.mono-label` is the one utility for uppercase metadata. Do not hand-roll
  another.
- Chapter counters read `04 / 07`. Indices are always two digits.
- Stack tags are pills, mono, `0.625rem`, never more than four per card.
- The slug opposite a drawn heading replaces the reference's Latin/CJK pairing:
  `WORKS` ↔ `08 PROJECTS · 2024—2026`. Latin outline left, mono fact right.

---

## 5. Layout

### Global frame

1. Fixed header — monogram `nishant.shekhar` with live pip, six section
   links with a sliding indicator, `Start a project`, scroll-progress hairline.
2. Seven folders, numbered `01 / 07` through `07 / 07`.
3. Contact folder doubles as the footer.

### The folder (`src/components/ui/Folder.tsx`)

Every section is the same unit:

```
  ┌─[ TAB ]────────────────────────────[ 04 / 07 ]─┐
  │  META · STRIP · SCROLLS · HORIZONTALLY         │
  ├────────────────────────────────────────────────┤
  │  DRAWN OUTLINE HEADING        mono slug ──────▸│
  │  content                                       │
  └────────────────────────────────────────────────┘
```

- Tab radius `12px 12px 0 0`; body radius `18px` with `rounded-tl-none` so the
  tab and body read as one cut sheet.
- Meta strip scrolls horizontally rather than wrapping. A single thin line is
  the point; two wrapped lines are not.
- Container `max-w-[96rem]`, gutter `clamp(1.25rem, 5vw, 5rem)`.

### Order

`01` Cover · `02` Contents · `03` About · `04` Work · `05` Process ·
`06` Safeguards · `07` Contact

The numbers are load-bearing. They shipped out of sequence once — folders read
01, 02, **04, 05, 06, 03**, 07 — because the render order in `page.tsx` did not
match the `index` props. If you reorder sections, reorder both.

### Radii

| Token | Value | Use |
| --- | --- | --- |
| `--radius-pill` | `99px` | Filter pills, buttons, chips |
| `--radius-card` | `18px` | Folders, cards, panels |
| `--radius-tab` | `12px` | Folder tabs (top corners only) |
| `--radius-inner` | `11px` | Nested panels |

### Breakpoints

Tailwind defaults: `sm 640` · `md 768` · `lg 1024` · `xl 1280`.
`md` is the significant one — the orb switches from a bleeding square to a
full-height right panel there, and the nav collapses below it.

Pattern: **rows, tables and folders. No card grid on the home page, no hero
photograph.** Project screenshots live inside browser-chrome frames, never
bare.

---

## 6. Components

| Component | What it is |
| --- | --- |
| `ui/Folder` | The structural unit. Tab, counter, meta strip, tonal body |
| `ui/DrawHeading` | Outline display heading that strokes itself on scroll |
| `orb/StippleOrb` | Interactive dot sphere. Drag to spin, part, click to ripple |
| `ui/ShotFrame` | Browser chrome around a screenshot; generated schematic if absent |
| `ui/Portrait` | Portrait with a labelled monogram fallback |
| `ui/Nav` | Sticky header, measured sliding indicator |
| `motion/Reveal` | Scroll entrance, opacity + transform only |
| `motion/SmoothScroll` | Lenis on the GSAP ticker |

### Self-healing assets

`ShotFrame` and `Portrait` both detect a missing or broken image and fall back
to a generated schematic or a monogram. **Dropping a file at the right path is
the entire integration** — no flag to flip, no code edit, and a half-finished
state never shows a broken-image box.

### The orb, specifically

Its character comes from **density and faintness, not brightness**: ~41% of the
canvas carries light at an average alpha of ~21/255. Thousands of large, nearly
transparent, overlapping soft dots. The intuitive implementation — a sparse
scatter of small bright dots — reads as noise, not volume. Controlling
constants are `SPRITE_CSS` and `PEAK` at the top of the file.

Three performance constraints are baked in and should not be undone:
backing store capped at `560px` and CSS-stretched; DPR pinned to `1`; sprites
blitted 1:1 at integer coordinates. Each was worth 2× or more. See §9.

### Dead code, as of this writing

- `ui/ProjectCard.tsx` — **orphaned**, zero imports. Superseded by the card
  inside `sections/Work.tsx`. Delete it.
- `ui/Reveal.tsx` — the pre-GSAP CSS/IntersectionObserver version, still used
  by `app/work/[slug]/page.tsx` only. Migrate that page to `motion/Reveal` and
  delete this, so there is one reveal primitive rather than two.

---

## 7. Motion (verified — `src/lib/motion.ts`)

Three curves. Six durations. Nothing downstream hard-codes a cubic-bezier.

| Easing | Value | Use |
| --- | --- | --- |
| `spring` | `cubic-bezier(0.3, 1.4, 0.5, 1)` | Overshoot — hover, press, pill select |
| `decelerate` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Arrival — reveals, panels, accordions |
| `draw` | `cubic-bezier(0.65, 0, 0.25, 1)` | The heading stroke draw-on |

| Duration | Seconds | Use |
| --- | --- | --- |
| `fast` | `0.25` | Link colour, micro-feedback |
| `tap` | `0.35` | Select / state change |
| `hover` | `0.50` | Card and tab lift |
| `panel` | `0.70` | Large panel movement |
| `reveal` | `0.90` | Section entrance |
| `draw` | `1.25` | Outline heading stroke |

Stagger: `letter 0.07s` · `item 0.06s`.
Travel: `section 40px` · `item 16px`.

### Rules

- **Transform and opacity only.** Never animate a layout property. The chapter
  accordion in `Contents` is transform-based specifically because the pattern
  it came from used `grid-template-rows`, which reflows every frame.
- **`prefers-reduced-motion` renders the final state, not nothing.** Drawn
  headings fall back to *filled* glyphs — an undrawn outline with animation
  disabled is invisible text, which is a failure, not a graceful degradation.
  Smooth scroll does not start at all; hijacking the wheel is exactly what the
  setting asks you not to do.
- **CSS for binary states, rAF for continuous ones.** Card lift on hover is a
  CSS transition — it needs no main-thread work. The pointer-tracked portrait
  tilt and the orb use rAF because their values are continuous. Writing a
  hover transform through React state is wrong on both counts.
- Measured budget: **60 fps** on the orb, desktop and mobile. **CLS 0.**

---

## 8. Voice and copy

- First person. Short declaratives. No marketing adjectives.
- **Every claim carries its evidence in the same sentence.** Not "scalable
  architecture" — "a re-run repairs a bad day instead of duplicating it, which
  matters when a collection job fails at 3am."
- Lead with the constraint, not the technology. "No PM and no spec, so
  discovery was the job."
- Name the thing you *didn't* do and why. The Reddit agent is gated at 100%
  human approval because full autonomy was the wrong call — saying so is
  stronger than the capability would have been.
- Numbers are specific and bounded: `70+ outlets`, `~5 hrs/day`, `10–15 daily
  users`. Never "many", never "significantly".
- Section labels are record nouns: *Cover, Contents, About, Work, Process,
  Safeguards, Contact*.
- One sentence per list item. If it needs two, it is a case study, not a row.

### Never

- Invent social proof. The testimonials section from the source pattern was
  **cut**, not filled — there are no testimonials, and fabricated praise on a
  site aimed at enterprise buyers is the fastest way to lose the room. It was
  replaced with Safeguards, which is true and more persuasive anyway.
- Publish a client's data. Every product screenshot is redacted before it
  ships: outlet names and revenue blurred in-page *before* capture, business
  metrics blurred, avatar faces blurred. Raw captures are gitignored. The rules
  live in `README.md`; the tools in `scripts/`.

---

## 9. Do / Don't

### Do

- Put every token in `globals.css` `@theme` and every duration in `motion.ts`.
- Reserve `signal` for state. Use tone for depth.
- Give any new image slot a graceful fallback, as `ShotFrame` and `Portrait` do.
- Keep folder numbering and render order in sync.
- Redact before capture, not after.
- **Measure the claim.** Contrast, fps, CLS, bundle size are all cheap to check
  and have each caught a real defect here.

### Don't

- Add a second accent, a gradient, or a drop shadow that is not elevation.
- Reintroduce a 3D library for decoration.
- Animate anything but transform and opacity.
- Trust a visual test on a moving element. An orb that auto-spins changes
  pixels every frame, so "did pixels change" proves nothing. Test the *effect*:
  dot density at the cursor, or band shift against idle drift.
- Assume a lazy import is free. `dynamic()` fetches its chunk the moment the
  component renders — gating *inside* the component still downloads it. Gate
  the render.
- Paint something under the content layer and expect it to be interactive. CSS
  has no "below visually, above for hit-testing"; the covering element must go
  `pointer-events-none` and its children opt back in. A block-level `h1` keeps
  a full-width box however narrow its text.
- Ship the layout without the motion. The static composition is deliberately
  plain and reads as unfinished on its own.

### Three traps already paid for

| Trap | Cost | Fix |
| --- | --- | --- |
| DPR 2 on a soft canvas | 13.8 fps | Pin DPR to 1 — a gradient gains nothing from retina |
| Sprite drawn at a different size than its source, on fractional coords | 25.7 fps | Blit 1:1 at integer coordinates |
| Rendering the orb at full box resolution | 25.7 fps | Cap backing store, CSS-stretch; cost scales with resolution² |

---

## 10. Open items

- [ ] **Resolve FDE vs AI Systems Engineer.** One constant in `site.ts` drives
      the title, OG, JSON-LD and cover — but the résumé PDF, OG image and
      LinkedIn must agree. This is a positioning decision, not a code change.
- [ ] Delete orphaned `ui/ProjectCard.tsx`; migrate the case-study page off
      `ui/Reveal.tsx` so one reveal primitive remains.
- [ ] Custom domain, then set `NEXT_PUBLIC_SITE_URL` in Vercel production —
      until then canonical tags and the sitemap point at `*.vercel.app`.
- [ ] Regenerate `og.png` if the role string changes (`scripts/make-og.mjs`).
- [ ] Performance score is unverified. Local Lighthouse swings 20+ points on
      this machine (59–84 on identical builds). Accessibility is a stable 100
      and CLS 0; run PageSpeed Insights for a trustworthy performance number.
- [ ] Decide whether the FDE framing warrants a deployment-telemetry readout in
      the header (uptime, last collection run, outlets live). It would suit the
      instrument-panel concept — but only with real data behind it, per §8.
