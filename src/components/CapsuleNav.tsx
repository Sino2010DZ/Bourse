import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

export interface NavItem { to: string; icon: IconName; label: string; match: (path: string) => boolean }

// Navigation dont la sélection est une capsule de verre qui glisse (et se
// déforme brièvement) d'un élément à l'autre, avec une courbe « ressort ».
export function CapsuleNav({ items, linkClass, iconSize = 20, extra, label }: { items: NavItem[]; linkClass: string; iconSize?: number; extra?: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 })
  const [moving, setMoving] = useState(false)
  const first = useRef(true)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const measure = () => {
      const el = root.querySelector<HTMLElement>('[data-active="true"]')
      setStyle(el
        ? { transform: `translate3d(${el.offsetLeft}px, ${el.offsetTop}px, 0)`, width: el.offsetWidth, height: el.offsetHeight, opacity: 1 }
        : (s) => ({ ...s, opacity: 0 }))
    }
    measure()
    // Mesure aussi quand la taille change (barre réduite/étendue, rotation).
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    return () => ro.disconnect()
  }, [pathname, items.length])

  // Petite déformation « liquide » pendant le glissement (pas au premier affichage).
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return }
    setMoving(true)
    const t = window.setTimeout(() => setMoving(false), 650)
    return () => window.clearTimeout(t)
  }, [pathname])

  return (
    <nav className="capsule-nav" ref={ref} aria-label={label}>
      <span className={`capsule ${moving ? 'moving' : ''}`} style={style} aria-hidden="true" />
      {items.map((n) => {
        const active = n.match(pathname)
        return (
          <Link key={n.to} to={n.to} viewTransition className={`${linkClass} ${active ? 'active' : ''}`} data-active={active} aria-current={active ? 'page' : undefined} title={n.label}>
            <Icon name={n.icon} size={iconSize} /> <span>{n.label}</span>
          </Link>
        )
      })}
      {extra}
    </nav>
  )
}
