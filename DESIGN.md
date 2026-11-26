# Design — "Silver"

One face, resolved from light into data and back. The portrait is the only
constant on the page; each scene changes what it is made of.

## 1. Tokens

Declared in `src/app/globals.css` with `@theme`. There is no accent colour:
state is carried by fill, outline and dash, never by hue.

| Token | Value | Use |
| --- | --- | --- |
| `ground` | `#050505` | Page, and the stage the portrait sits on |
| `surface` / `panel` / `raised` | `#0a0a0a` / `#101010` / `#181818` | Opaque sections, cards, insets |
| `ink` | `#f4f3ef` | Type, filled controls, active state |
| `ink-dim` | `#adaca7` | Body copy |
| `ink-faint` | `#8b8a85` | Labels and captions (AA on every surface above) |
| `rule` / `rule-strong` | ink at 10% / 22% | Hairlines |

Type: **Instrument Serif** for every statement and headline (`.display`,
`.figure`), **Geist** for body, **Geist Mono** for labels (`.mono-label`, 11px,
0.18em, uppercase). The name and role lines are wide-set capitals (`.caps`).

Motion (`src/lib/motion.ts`, mirrored as `--ease-*`): three curves — `out`
(arrival), `inOut` (state change), `soft` (hover) — and five durations. Nothing
overshoots. Text arrives by rising out of a line mask (`.rise`), in CSS, so the
hero animates before any script has run.

## 2. The eight scenes

`src/components/portrait/scenes.ts` is the shot list. Scroll never gets
hijacked and nothing is pinned by script: sections scroll natively over one
fixed canvas, and sticky positioning does the holding.

| # | Scene | The portrait | Section |
| --- | --- | --- | --- |
| 01 | Reveal | Gathers out of the dark; a band of light travels down it | Hero |
| 02 | Rotate | Turns through its whole range, key light on the other side | Presence |
| 03 | Deconstruct | Surface evaporates upward; points separate into depth strata | Anatomy |
| 04 | Reconstruct | The same points become the seven-stage pipeline | Signal |
| 05 | Work | Absent. The section is opaque and the stage stops rendering | Work |
| — | Systems lab | Absent | Lab |
| 06 | The engineer | Returns cropped tight, lit from behind, rim light wandering | About |
| 07 | Contact | Close, slow, settling | Contact |

Where the portrait sits is decided by CSS, not by the scene table: every scene
has an `<Anchor>` box in its section and the stage draws the framed part of the
bust into that box. The same box holds the still and is the drag handle.

## 3. The portrait, and what it honestly is

It is a **relief**, built by `scripts/portrait/bake.py` from the single
photograph in `public/portrait.jpg`:

1. Face landmarks locate the head and set a 4:5 bust crop.
2. A monocular depth model estimates depth; it is calibrated against the
   landmark depths so the proportions are anatomical rather than arbitrary.
3. A matting model cuts the subject from the background.
4. The image is super-resolved 2x with a PSNR-trained model (it sharpens; it
   does not invent features), graded to monochrome, and the shirt is burned down.
5. Normals, a silhouette-rim field and a cavity map are derived, and everything
   is packed into one atlas.

The texture is the real photograph, so the identity is exact. The geometry is
an estimate of the front of the head only. Consequences, all of them designed
for rather than hidden:

- Rotation is limited to **22 degrees of yaw and 9 of pitch**
  (`portrait.limits`), with a soft stop. Past that the missing sides would show.
- The source face is about 200 px wide, so extreme close-ups are soft. The
  contact scene is lit low-key and grained for that reason.
- Nothing on the site calls it a scan. The footer says what it is.

### Replacing it with a true 3D head

A 360-degree head needs geometry the photograph does not contain. What is
needed is a **textured head mesh** — a photogrammetry capture (roughly 60 to
100 photographs all the way round, in even light) or a depth-camera face scan,
cleaned up and exported as a `.glb` of a few megabytes with a 2K albedo map,
upright, facing +Z.

The site is built for that swap. `asset.ts` is the only module that knows how
the portrait is made. Add an asset with `kind: "mesh"`, add a matching subject
beside the relief in `engine.ts`, and raise `limits`. Scenes, anchors, lighting
presets and every section keep working unchanged.

## 4. Fallbacks

| Situation | What happens |
| --- | --- |
| `prefers-reduced-motion` | No stage. Baked stills, lit by the same model, in the same boxes |
| No WebGL2, or the context is lost | The same |
| Stage slow to arrive (over 2.2 s) | The still comes up; the stage cross-fades in over it |
| No JavaScript | Stills, and the CSS text reveals |
| Phone-class device | Smaller textures, about 28k points instead of 98k, a shorter shadow march |
| Hidden tab, or portrait off screen | The frame loop stops |

Device pixel ratio is capped at 1.5. three.js is only requested after the first
two checks have passed.

## 5. Honesty rules

- Every figure comes from `src/data` and matches the résumé. None is invented.
- Project visuals are drawn, and labelled **Illustration**.
- The ReplyJi conversation and the systems-lab run are scripted, and labelled
  **Demonstration**. Neither claims to be live.
- No contact form: nothing behind this site could receive one.
