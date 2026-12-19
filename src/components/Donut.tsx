import { useEffect, useState } from 'react'

export const SLICE_COLORS = ['#0a84ff', '#34d399', '#bf5af2', '#ff9f0a', '#64d2ff', 'rgba(150,155,170,.7)']

// Anneau de répartition, dont les arcs se déploient à l'affichage.
export function Donut({ shares, label }: { shares: number[]; label: string }) {
  const [shown, setShown] = useState(false)
  useEffect(() => { const f = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(f) }, [])
  const r = 54
  const c = 2 * Math.PI * r
  let offset = 0
  return (
    <svg className="donut" viewBox="0 0 150 150" role="img" aria-label={label}>
      <circle cx="75" cy="75" r={r} fill="none" stroke="rgba(127,127,127,.15)" strokeWidth="16" />
      {shares.map((s, i) => {
        const len = Math.max(0, s * c - (shares.length > 1 ? 3 : 0))
        const el = (
          <circle key={i} cx="75" cy="75" r={r} fill="none" stroke={SLICE_COLORS[i % SLICE_COLORS.length]} strokeWidth="16" strokeLinecap="round"
            strokeDasharray={shown ? `${len} ${c}` : `0 ${c}`} strokeDashoffset={-offset} transform="rotate(-90 75 75)" />
        )
        offset += s * c
        return el
      })}
    </svg>
  )
}
