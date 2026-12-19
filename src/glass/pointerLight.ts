// Lumière qui suit doucement le curseur : une seule écoute pour toute l'application.
// Les surfaces en verre utilisent --mx / --my (coordonnées de la fenêtre) dans un
// dégradé « fixed », donc aucun calcul par élément : coût quasi nul.
export function startPointerLight(): () => void {
  if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return () => {}
  const root = document.documentElement
  let x = window.innerWidth * 0.3
  let y = -200
  let tx = x
  let ty = y
  let frame = 0
  const tick = () => {
    // Inertie légère : la lumière « glisse » vers le curseur.
    x += (tx - x) * 0.18
    y += (ty - y) * 0.18
    root.style.setProperty('--mx', `${x.toFixed(1)}px`)
    root.style.setProperty('--my', `${y.toFixed(1)}px`)
    frame = Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0
  }
  const onMove = (e: PointerEvent) => {
    tx = e.clientX
    ty = e.clientY
    if (!frame) frame = requestAnimationFrame(tick)
  }
  const onLeave = () => { ty = -400; if (!frame) frame = requestAnimationFrame(tick) }
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', onLeave)
  return () => {
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerleave', onLeave)
    cancelAnimationFrame(frame)
  }
}
