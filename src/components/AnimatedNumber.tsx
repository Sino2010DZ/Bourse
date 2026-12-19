import { useEffect, useRef, useState } from 'react'

// Chiffre qui « roule » doucement vers sa nouvelle valeur, avec un bref éclat
// vert ou rouge selon le sens du changement.
export function AnimatedNumber({ value, format, className = '' }: { value: number; format: (n: number) => string; className?: string }) {
  const [shown, setShown] = useState(value)
  const [flash, setFlash] = useState<'up' | 'down' | null>(null)
  const from = useRef(value)
  const frame = useRef(0)

  useEffect(() => {
    const start = from.current
    if (start === value) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off'
    const motion = Number(getComputedStyle(document.documentElement).getPropertyValue('--motion')) || 0.8
    const duration = reduce ? 0 : 700 * motion
    setFlash(value > start ? 'up' : 'down')
    const t0 = performance.now()
    const step = (now: number) => {
      const p = duration ? Math.min(1, (now - t0) / duration) : 1
      const eased = 1 - Math.pow(1 - p, 4)
      const v = start + (value - start) * eased
      setShown(v)
      from.current = v
      if (p < 1) frame.current = requestAnimationFrame(step)
      else from.current = value
    }
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(step)
    const clear = window.setTimeout(() => setFlash(null), 900)
    return () => { cancelAnimationFrame(frame.current); window.clearTimeout(clear) }
  }, [value])

  return <span className={`num ${className} ${flash ? `flash-${flash}` : ''}`}>{format(shown)}</span>
}
