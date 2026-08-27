/**
 * Ambient 3D scene behind the board: drifting aurora orbs, a scrolling
 * perspective grid floor, and a vignette to keep cards legible.
 * Pure CSS animation; disabled entirely under prefers-reduced-motion.
 */
export default function Background() {
  return (
    <div className="bg-scene" aria-hidden="true">
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="orb orb-c" />
      <div className="grid-floor" />
      <div className="bg-vignette" />
    </div>
  )
}
