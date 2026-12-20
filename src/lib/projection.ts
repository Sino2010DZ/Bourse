// Projection d'épargne : intérêts composés mensuels, avec versements réguliers.
// Pure simulation à partir d'hypothèses choisies par l'utilisateur.

export interface ProjectionPoint { year: number; value: number; contributed: number }

export function project(initial: number, monthly: number, years: number, annualRatePct: number): ProjectionPoint[] {
  const r = Math.pow(1 + annualRatePct / 100, 1 / 12) - 1
  const points: ProjectionPoint[] = [{ year: 0, value: initial, contributed: initial }]
  let value = initial
  let contributed = initial
  for (let m = 1; m <= years * 12; m++) {
    value = value * (1 + r) + monthly
    contributed += monthly
    if (m % 12 === 0) points.push({ year: m / 12, value, contributed })
  }
  return points
}
