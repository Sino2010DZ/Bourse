// Ressort physique (masse-ressort-amortisseur) converti en courbe CSS linear().
// Résultat : des transitions CSS avec le « rebond » naturel des animations Apple,
// sans aucun calcul JavaScript pendant l'animation (donc fluide à 60 FPS et plus).

export interface SpringOptions { stiffness?: number; damping?: number; mass?: number }

export function springSamples({ stiffness = 170, damping = 20, mass = 1 }: SpringOptions = {}, steps = 48): { values: number[]; duration: number } {
  // Intégration numérique fine, puis on garde `steps` points répartis dans le temps.
  const dt = 1 / 600
  let x = 0
  let v = 0
  const raw: number[] = []
  let t = 0
  let settled = 0
  while (t < 3) {
    const a = (-stiffness * (x - 1) - damping * v) / mass
    v += a * dt
    x += v * dt
    raw.push(x)
    t += dt
    settled = Math.abs(x - 1) < 0.001 && Math.abs(v) < 0.01 ? settled + 1 : 0
    if (settled > 30) break
  }
  const values: number[] = []
  for (let i = 0; i <= steps; i++) values.push(raw[Math.min(raw.length - 1, Math.round((i / steps) * (raw.length - 1)))])
  values[values.length - 1] = 1
  return { values, duration: Math.round(raw.length * dt * 1000) }
}

export function springEasing(opts?: SpringOptions): { easing: string; duration: number } {
  const { values, duration } = springSamples(opts)
  return { easing: `linear(${values.map((v) => Math.round(v * 1000) / 1000).join(', ')})`, duration }
}
