import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { cssVariables, matchPreset, PRESETS, sanitize, type GlassSettings, type PresetId } from './settings'
import { springEasing } from './spring'
import { readJson, writeJson } from '../lib/storage'

const KEY = 'tg.glass'
const BG_KEY = 'tg.wallpaper'
const BG_IMAGE_KEY = 'tg.wallpaper.image'

export type Wallpaper = 'aurora' | 'graphite' | 'ocean' | 'dunes' | 'custom'
export const WALLPAPERS: Wallpaper[] = ['aurora', 'dunes', 'ocean', 'graphite', 'custom']

interface GlassValue {
  settings: GlassSettings
  preset: PresetId | null
  set: <K extends keyof GlassSettings>(key: K, value: GlassSettings[K]) => void
  applyPreset: (id: PresetId) => void
  wallpaper: Wallpaper
  setWallpaper: (w: Wallpaper) => void
  customImage: string | null
  setCustomImage: (dataUrl: string | null) => boolean
}

const GlassContext = createContext<GlassValue | null>(null)

// Courbes « ressort » calculées une seule fois, utilisées par tout le CSS.
const SPRINGS = {
  '--spring': springEasing({ stiffness: 170, damping: 19 }),
  '--spring-soft': springEasing({ stiffness: 120, damping: 20 }),
  '--spring-snappy': springEasing({ stiffness: 320, damping: 26 }),
}

export function GlassProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<GlassSettings>(() => sanitize(readJson<Partial<GlassSettings> | null>(KEY, null)))
  const [wallpaper, setWallpaperState] = useState<Wallpaper>(() => readJson<Wallpaper>(BG_KEY, 'aurora'))
  const [customImage, setCustomImageState] = useState<string | null>(() => {
    try { return localStorage.getItem(BG_IMAGE_KEY) } catch { return null }
  })

  useEffect(() => {
    const root = document.documentElement
    for (const [name, { easing, duration }] of Object.entries(SPRINGS)) {
      root.style.setProperty(name, easing)
      root.style.setProperty(`${name}-ms`, `${duration}ms`)
    }
  }, [])

  useEffect(() => {
    writeJson(KEY, settings)
    document.documentElement.dataset.motion = settings.motion === 0 ? 'off' : 'on'
  }, [settings])

  useEffect(() => { writeJson(BG_KEY, wallpaper) }, [wallpaper])

  const set = useCallback(<K extends keyof GlassSettings>(key: K, value: GlassSettings[K]) => {
    setSettings((s) => sanitize({ ...s, [key]: value }))
  }, [])

  const value = useMemo<GlassValue>(() => ({
    settings,
    preset: matchPreset(settings),
    set,
    applyPreset: (id) => setSettings({ ...PRESETS[id] }),
    wallpaper,
    setWallpaper: setWallpaperState,
    customImage,
    setCustomImage: (dataUrl) => {
      try {
        if (dataUrl) localStorage.setItem(BG_IMAGE_KEY, dataUrl)
        else localStorage.removeItem(BG_IMAGE_KEY)
      } catch {
        return false
      }
      setCustomImageState(dataUrl)
      if (dataUrl) setWallpaperState('custom')
      else setWallpaperState((w) => (w === 'custom' ? 'aurora' : w))
      return true
    },
  }), [settings, set, wallpaper, customImage])

  return <GlassContext.Provider value={value}>{children}</GlassContext.Provider>
}

export function useGlass() {
  const ctx = useContext(GlassContext)
  if (!ctx) throw new Error('useGlass doit être utilisé dans <GlassProvider>')
  return ctx
}

// Applique les variables CSS du verre selon le thème effectif.
export function useApplyGlass(theme: 'light' | 'dark') {
  const { settings } = useGlass()
  useEffect(() => {
    const root = document.documentElement
    for (const [k, v] of Object.entries(cssVariables(settings, theme))) root.style.setProperty(k, v)
  }, [settings, theme])
}
