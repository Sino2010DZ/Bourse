import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'

interface Props<T extends string> {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
  label: string
  role?: 'tablist' | 'radiogroup' | 'group'
}

// Sélecteur à capsule glissante (comme les sélecteurs de période d'Apple Bourse).
export function Segmented<T extends string>({ options, value, onChange, label, role = 'tablist' }: Props<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const [pill, setPill] = useState<CSSProperties | null>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const measure = () => {
      const el = root.querySelector<HTMLElement>('[data-on="true"]')
      if (el) setPill({ transform: `translateX(${el.offsetLeft}px)`, width: el.offsetWidth })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    return () => ro.disconnect()
  }, [value, options.length])

  const itemRole = role === 'tablist' ? 'tab' : role === 'radiogroup' ? 'radio' : undefined

  // Flèches gauche/droite : passer au choix précédent/suivant (comme sur macOS).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const i = options.findIndex((o) => o.value === value)
    const next = options[(i + (e.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length]
    onChange(next.value)
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[data-on="true"]')?.focus())
  }
  return (
    <div className={`segmented ${pill ? 'has-pill' : ''}`} ref={ref} role={role} aria-label={label} onKeyDown={onKeyDown}>
      {pill && <span className="seg-pill" style={pill} aria-hidden="true" />}
      {options.map((o) => {
        const on = o.value === value
        return (
          <button key={o.value} type="button" role={itemRole} data-on={on}
            aria-selected={role === 'tablist' ? on : undefined}
            aria-checked={role === 'radiogroup' ? on : undefined}
            aria-pressed={role === 'group' ? on : undefined}
            tabIndex={on ? 0 : -1} className={on ? 'on' : ''} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
