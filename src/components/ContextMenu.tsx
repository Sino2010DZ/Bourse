import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

export interface MenuItem { label: string; icon?: IconName; onSelect: () => void; danger?: boolean; separatorBefore?: boolean }
interface MenuState { x: number; y: number; items: MenuItem[] }

const Ctx = createContext<(e: { clientX: number; clientY: number; preventDefault: () => void }, items: MenuItem[]) => void>(() => {})

// Menu contextuel flottant en verre (clic droit, ou appui long sur mobile).
export function ContextMenuProvider({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState<MenuState | null>(null)
  const open = useCallback((e: { clientX: number; clientY: number; preventDefault: () => void }, items: MenuItem[]) => {
    e.preventDefault()
    const w = 240
    const h = items.length * 40 + 16
    setMenu({ x: Math.min(e.clientX, window.innerWidth - w - 8), y: Math.min(e.clientY, window.innerHeight - h - 8), items })
  }, [])

  useEffect(() => {
    if (!menu) return
    const close = () => setMenu(null)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('pointerdown', close)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [menu])

  return (
    <Ctx.Provider value={open}>
      {children}
      {menu && (
        <div className="ctx-menu glass glass-strong" role="menu" style={{ left: menu.x, top: menu.y }} onPointerDown={(e) => e.stopPropagation()}>
          {menu.items.map((it, i) => (
            <div key={i}>
              {it.separatorBefore && <hr />}
              <button role="menuitem" className={it.danger ? 'danger' : ''} onClick={() => { setMenu(null); it.onSelect() }}>
                {it.icon && <Icon name={it.icon} size={16} />} {it.label}
              </button>
            </div>
          ))}
        </div>
      )}
    </Ctx.Provider>
  )
}

export const useContextMenu = () => useContext(Ctx)
