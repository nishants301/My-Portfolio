# Nishant Shekhar — Portfolio

A portrait-driven portfolio for an AI Systems Engineer. One monochrome WebGL
portrait is the constant; the page is directed around it as eight scenes.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 ·
three.js (loaded lazily, and the only runtime dependency beyond React)

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build; every page is static
npm start
```

## How it is put together

```
src/
  app/
    layout.tsx             Fonts, metadata, navigation shell
    page.tsx               Home: the stage plus eight scenes, and JSON-LD
    globals.css            The design system: tokens and primitives
    work/[slug]/page.tsx   Case-study page, generated statically per project
  components/
    portrait/              The portrait system (see below)
    sections/              Hero, Presence, Anatomy, Signal, Work, Lab, About, Contact
    ui/                    Nav, CaseStudy, ProjectVisual, ReplyDemo, Tilt, Magnetic, ShotFrame
    motion/                Reveal (scroll entrances: IntersectionObserver + CSS)
  data/
    site.ts                Copy, verified figures, capabilities, experience
    projects.ts            Every project case study
    systems.ts             The pipeline behind the systems lab and scene 04
    portrait-looks.json    Lighting presets, shared by the bake and the shader
    portrait.generated.json  Measurements written by the bake
  lib/                     motion.ts (the one motion vocabulary), hooks.ts, url.ts
scripts/
  portrait/                The bake: one photograph in, portrait assets out
  make-og.mjs              Renders public/og.png
  capture*.mjs, blur-*.mjs Redacted product screenshots for public/shots
```

## The portrait

`src/components/portrait/` is self-contained:

| File | Job |
| --- | --- |
| `asset.ts` | The only place that knows how the portrait is made, and its limits |
| `scenes.ts` | The shot list: framing, light and treatment for each scene |
| `director.ts` | Scroll position and visitor input in, one frame description out |
| `engine.ts` | The three.js renderer. Imported dynamically, never in the page bundle |
| `shaders.ts` | GLSL: lit surface, point cloud, contours, the pipeline graph |
| `Stage.tsx` | The fixed canvas, and every guard around it |
| `Anchor.tsx` | Where the portrait goes in a section, its still, and its drag handle |

The portrait is a **depth relief reconstructed from one photograph**. It is not
a scan: it has no sides and no back, and it turns about twenty degrees. See
`DESIGN.md` for what that means and how to replace it with a real head.

To rebuild every portrait asset from a new photograph:

```bash
pip install -r scripts/portrait/requirements.txt
python scripts/portrait/bake.py --src path/to/photo.jpg
node scripts/make-og.mjs
```

Everything in the bake runs locally. The photograph is not uploaded anywhere.

## Content

All copy and every figure lives in `src/data`. Nothing on the page is invented:
the figures are the ones on the résumé, illustrations are labelled as
illustrations, and the two interactive demos are labelled as demonstrations.

## Deploying

Vercel builds it as-is. Set `NEXT_PUBLIC_SITE_URL` once a custom domain is
attached, so canonical links and the social card use it (`src/lib/url.ts`).
