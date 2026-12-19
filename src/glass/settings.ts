// Moteur « Liquid Glass » : tous les réglages du verre, en un seul endroit.
// Chaque réglage devient une variable CSS sur <html> (voir applyGlass).

export interface GlassSettings {
  transparency: number // 0 = verre plein, 100 = presque invisible
  blur: number // px de flou de l'arrière-plan
  refraction: number // 0–100 : intensité des bordures lumineuses et de la distorsion
  specular: number // 0–100 : reflets (dont la lumière qui suit la souris)
  saturation: number // % de saturation des couleurs vues à travers le verre
  brightness: number // -50…50 : verre plus sombre ou plus lumineux
  shadow: number // 0–100 : profondeur des ombres
  radius: number // px : rayon des angles
  motion: number // 0–100 : intensité des animations (0 = aucune)
  contrast: number // 0–100 : contraste du texte
}

export type PresetId = 'dynamicIsland' | 'crystal' | 'apple' | 'frosted' | 'midnight'

export const PRESETS: Record<PresetId, GlassSettings> = {
  // Reproduction du rendu de l'onglet Bourse de Dynamic Island :
  // verre très clair, flou marqué, bordures fines et lumineuses, coins généreux.
  dynamicIsland: { transparency: 78, blur: 34, refraction: 70, specular: 60, saturation: 185, brightness: 4, shadow: 45, radius: 26, motion: 80, contrast: 72 },
  crystal: { transparency: 92, blur: 14, refraction: 80, specular: 70, saturation: 160, brightness: 6, shadow: 30, radius: 24, motion: 80, contrast: 82 },
  apple: { transparency: 70, blur: 28, refraction: 60, specular: 50, saturation: 180, brightness: 0, shadow: 40, radius: 22, motion: 75, contrast: 70 },
  frosted: { transparency: 45, blur: 48, refraction: 35, specular: 30, saturation: 140, brightness: 8, shadow: 35, radius: 20, motion: 70, contrast: 62 },
  midnight: { transparency: 55, blur: 40, refraction: 45, specular: 35, saturation: 150, brightness: -28, shadow: 70, radius: 24, motion: 75, contrast: 75 },
}

export const PRESET_ORDER: PresetId[] = ['dynamicIsland', 'crystal', 'apple', 'frosted', 'midnight']
export const DEFAULT_PRESET: PresetId = 'dynamicIsland'

export const RANGES: Record<keyof GlassSettings, { min: number; max: number; step: number; unit?: string }> = {
  transparency: { min: 0, max: 100, step: 1, unit: '%' },
  blur: { min: 0, max: 60, step: 1, unit: 'px' },
  refraction: { min: 0, max: 100, step: 1, unit: '%' },
  specular: { min: 0, max: 100, step: 1, unit: '%' },
  saturation: { min: 100, max: 250, step: 5, unit: '%' },
  brightness: { min: -50, max: 50, step: 1 },
  shadow: { min: 0, max: 100, step: 1, unit: '%' },
  radius: { min: 8, max: 36, step: 1, unit: 'px' },
  motion: { min: 0, max: 100, step: 1, unit: '%' },
  contrast: { min: 0, max: 100, step: 1, unit: '%' },
}

export const SETTING_KEYS = Object.keys(RANGES) as (keyof GlassSettings)[]

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

// Remet chaque valeur dans sa plage (protège contre un stockage abîmé).
export function sanitize(input: Partial<GlassSettings> | null | undefined, base: GlassSettings = PRESETS[DEFAULT_PRESET]): GlassSettings {
  const out = { ...base }
  for (const k of SETTING_KEYS) {
    const v = input?.[k]
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = clamp(v, RANGES[k].min, RANGES[k].max)
  }
  return out
}

// Quel préréglage correspond exactement aux réglages (sinon « personnalisé »).
export function matchPreset(s: GlassSettings): PresetId | null {
  return PRESET_ORDER.find((id) => SETTING_KEYS.every((k) => PRESETS[id][k] === s[k])) ?? null
}

// Variables CSS dérivées des réglages. Fonction pure : testée unitairement.
export function cssVariables(s: GlassSettings, theme: 'light' | 'dark'): Record<string, string> {
  const dark = theme === 'dark'
  // Opacité de la teinte du verre : plus la transparence est forte, plus le verre est clair.
  const alpha = (1 - s.transparency / 100) * (dark ? 0.62 : 0.72) + (dark ? 0.05 : 0.08)
  const bright = 1 + s.brightness / 100
  const r = (n: number) => String(Math.round(n * 1000) / 1000)
  return {
    '--g-alpha': r(alpha),
    '--g-alpha-strong': r(Math.min(0.94, alpha + 0.22)),
    '--g-blur': `${s.blur}px`,
    '--g-sat': `${s.saturation}%`,
    '--g-bright': r(bright),
    '--g-spec': r(s.specular / 100),
    '--g-refr': r(s.refraction / 100),
    '--g-shadow': r(s.shadow / 100),
    '--radius': `${s.radius}px`,
    '--radius-sm': `${Math.round(s.radius * 0.6)}px`,
    '--motion': r(s.motion / 100),
    '--t-contrast': r(0.55 + (s.contrast / 100) * 0.45),
    // Teinte : verre incolore (blanc) en clair, graphite en sombre, plus noir si luminosité négative.
    '--g-tint': dark || s.brightness < -15 ? (s.brightness < -15 ? '12, 14, 22' : '28, 30, 40') : '255, 255, 255',
  }
}
