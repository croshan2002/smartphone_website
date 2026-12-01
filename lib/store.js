// Shared mutable state read by the 3D scene every frame.
export const stage = {
  shot: 0, // index into SHOTS
  shotP: 0, // 0..1 progress within the current shot (drives the slow dolly)
  charge: 0, // battery shot: charging glow
}

export const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
