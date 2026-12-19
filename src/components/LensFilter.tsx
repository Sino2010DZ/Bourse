import { useEffect } from 'react'
import { useGlass } from '../glass/GlassContext'

// Distorsion optique du verre : un filtre SVG appliqué à l'arrière-plan des
// grandes surfaces. Seuls les navigateurs Chromium (Chrome, Edge, Arc, Brave)
// savent l'utiliser ; ailleurs le verre reste net, sans distorsion.
function supportsBackdropUrl() {
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands
  return !!brands?.some((b) => /Chromium/i.test(b.brand))
}

export function LensFilter() {
  const { settings } = useGlass()
  const scale = Math.round((settings.refraction / 100) * 14)
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce)').matches
    const on = scale > 0 && settings.motion > 0 && !reduced && supportsBackdropUrl()
    document.documentElement.classList.toggle('lg-refract', on)
  }, [scale, settings.motion])
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="lg-lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.006" numOctaves="2" seed="7" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
        <feDisplacementMap in="SourceGraphic" in2="soft" scale={scale} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}
