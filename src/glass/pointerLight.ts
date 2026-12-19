// Lumière qui suit doucement le curseur, posée sur la plaque de verre survolée.
//
// Pour rester à 60 images/s et plus, la lumière est une couche à part, placée
// au-dessus de la plaque, que l'on déplace uniquement avec `transform` : c'est
// la carte graphique qui la fait glisser, le verre n'est jamais redessiné.
export function startPointerLight(): () => void {
  if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return () => {}

  const light = document.createElement('div')
  light.className = 'glass-light'
  light.setAttribute('aria-hidden', 'true')
  light.innerHTML = '<div class="gl-sheen"><i></i></div><div class="gl-rim"><i></i></div>'
  document.body.appendChild(light)
  const sheen = light.querySelector<HTMLElement>('.gl-sheen i')!
  const rim = light.querySelector<HTMLElement>('.gl-rim i')!

  let lit: HTMLElement | null = null
  let rect: DOMRect | null = null
  let x = 0
  let y = 0
  let tx = 0
  let ty = 0
  let frame = 0

  const place = () => {
    if (!rect) return
    const lx = x - rect.left
    const ly = y - rect.top
    sheen.style.transform = `translate3d(${(lx - 260).toFixed(1)}px, ${(ly - 260).toFixed(1)}px, 0)`
    rim.style.transform = `translate3d(${(lx - 150).toFixed(1)}px, ${(ly - 150).toFixed(1)}px, 0)`
  }
  const tick = () => {
    // Inertie légère : la lumière « glisse » vers le curseur.
    x += (tx - x) * 0.24
    y += (ty - y) * 0.24
    place()
    frame = Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4 ? requestAnimationFrame(tick) : 0
  }
  // Disparition immédiate (pendant un défilement, rien ne doit être recalculé).
  const hide = () => {
    lit = null
    rect = null
    light.style.display = 'none'
  }
  const onMove = (e: PointerEvent) => {
    tx = e.clientX
    ty = e.clientY
    const target = (e.target as Element | null)?.closest?.('.glass') as HTMLElement | null
    if (target !== lit) {
      if (!target) return hide()
      lit = target
      rect = target.getBoundingClientRect()
      const radius = getComputedStyle(target).borderRadius
      Object.assign(light.style, {
        left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`,
        borderRadius: radius, display: 'block',
      })
      x = tx
      y = ty
      place()
    }
    if (!frame) frame = requestAnimationFrame(tick)
  }

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('scroll', hide, { passive: true, capture: true })
  window.addEventListener('resize', hide)
  document.documentElement.addEventListener('pointerleave', hide)
  return () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('scroll', hide, { capture: true })
    window.removeEventListener('resize', hide)
    document.documentElement.removeEventListener('pointerleave', hide)
    cancelAnimationFrame(frame)
    light.remove()
  }
}
