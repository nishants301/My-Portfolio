import CalmPortraitPreview from "@/components/portrait/CalmPortraitPreview";

export default function PortraitPreviewPage() {
  return (
    <main className="min-h-screen bg-ground px-5 py-14 text-ink sm:px-8 sm:py-20">
      <div className="shell">
        <p className="mono-label">Portrait study · live treatment</p>
        <h1 className="display mt-5 text-4xl sm:text-6xl">Calm 2.5D</h1>
        <p className="mt-4 max-w-[54ch] text-sm leading-relaxed text-ink-dim">
          Front-on relief, gently widened around the nose with softer depth and a 1.8 px,
          slow left-right drift. The motion translates the whole image, independent of its relief.
        </p>
        <div className="mt-10 max-w-[34rem]">
          <CalmPortraitPreview />
        </div>
        <a href="/" className="link-u mono-label mt-8 inline-block text-ink-dim">← Back to portfolio</a>
      </div>
    </main>
  );
}
