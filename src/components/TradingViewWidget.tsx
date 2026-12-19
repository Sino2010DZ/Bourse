import { memo, useEffect, useRef, useState } from 'react'

// Intègre un widget gratuit de TradingView. Les données et leur licence sont
// gérées par TradingView ; le lien « TradingView » doit rester visible.
export type TvWidget =
  | 'advanced-chart' | 'single-quote' | 'timeline' | 'ticker-tape' | 'symbol-info'
  | 'market-quotes' | 'events' | 'stock-heatmap' | 'crypto-coins-heatmap' | 'symbol-overview'

interface Props {
  widget: TvWidget
  config: Record<string, unknown>
  className?: string
  height?: number | string
  attribution?: boolean
}

function TradingViewWidgetBase({ widget, config, className, height, attribution = true }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const json = JSON.stringify(config)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    setReady(false)
    el.innerHTML = ''
    const inner = document.createElement('div')
    inner.className = 'tradingview-widget-container__widget'
    el.appendChild(inner)
    const script = document.createElement('script')
    script.src = `https://s3.tradingview.com/external-embedding/embed-widget-${widget}.js`
    script.async = true
    script.type = 'text/javascript'
    script.innerHTML = json
    el.appendChild(script)

    // Apparition en fondu une fois le cadre TradingView chargé (avec un délai
    // de sécurité si le chargement n'est jamais signalé).
    const done = () => setReady(true)
    const fallback = window.setTimeout(done, 6000)
    const watch = new MutationObserver(() => {
      const frame = el.querySelector('iframe')
      if (frame) {
        frame.addEventListener('load', () => window.setTimeout(done, 120), { once: true })
        watch.disconnect()
      }
    })
    watch.observe(el, { childList: true, subtree: true })
    return () => { watch.disconnect(); window.clearTimeout(fallback); el.innerHTML = '' }
  }, [widget, json])

  return (
    <div className={`tv-wrap ${ready ? 'ready' : ''} ${className ?? ''}`} style={{ height }}>
      <div className="tradingview-widget-container" ref={ref} style={{ height: '100%', width: '100%' }} />
      {attribution && (
        <a className="tv-credit" href="https://www.tradingview.com/" target="_blank" rel="noopener nofollow">
          TradingView
        </a>
      )}
    </div>
  )
}

export const TradingViewWidget = memo(TradingViewWidgetBase)
