/**
 * Static stand-in for the computational core.
 *
 * Deliberately a separate module with no Three.js import, so it can render on
 * devices that will never load the 3D bundle. If this lived inside CoreScene,
 * importing it would pull Three.js along with it — which defeats the point.
 */
export default function CoreFallback() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 62% 48%, rgba(200,247,81,0.14) 0%, rgba(200,247,81,0.04) 24%, transparent 58%)",
        }}
      />
      {/* Sized from the parent's height with a square aspect, never from vw.
          A vw-based size changes the moment a scrollbar appears, which resizes
          this element after paint and registers as layout shift. */}
      <svg
        className="absolute right-[4%] top-1/2 aspect-square h-[62%] -translate-y-1/2"
        viewBox="0 0 400 400"
        preserveAspectRatio="xMidYMid meet"
      >
        <g fill="none" stroke="#f2efe8" strokeOpacity="0.1">
          <circle cx="200" cy="200" r="150" />
          <circle cx="200" cy="200" r="118" />
        </g>
        <g fill="none" stroke="#c8f751" strokeOpacity="0.28">
          <ellipse cx="200" cy="200" rx="150" ry="54" transform="rotate(24 200 200)" />
          <ellipse cx="200" cy="200" rx="150" ry="54" transform="rotate(-38 200 200)" />
        </g>
        {/* Faceted shell, echoing the 3D cage */}
        <g fill="none" stroke="#c8f751" strokeOpacity="0.34">
          <polygon points="200,118 265,158 265,242 200,282 135,242 135,158" />
          <polygon points="200,118 265,242 135,242" strokeOpacity="0.18" />
          <polygon points="200,282 265,158 135,158" strokeOpacity="0.18" />
        </g>
        <circle cx="200" cy="200" r="5" fill="#c8f751" />
      </svg>
    </div>
  );
}
