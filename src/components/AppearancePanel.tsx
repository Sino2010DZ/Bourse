import { useRef, useState, type CSSProperties } from 'react'
import { useI18n, type MessageKey } from '../i18n'
import { useGlass, WALLPAPERS } from '../glass/GlassContext'
import { DEFAULT_PRESET, PRESETS, PRESET_ORDER, RANGES, SETTING_KEYS, type PresetId } from '../glass/settings'
import { Icon } from './Icon'
import { IS_MAC_SHELL } from '../glass/shell'

// Réduit l'image choisie (au plus 2400 px) pour pouvoir la garder sur l'appareil.
async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.84)
}

// Aperçu miniature de chaque préréglage : une plaque de verre sur un dégradé.
function swatchStyle(id: PresetId): CSSProperties {
  const p = PRESETS[id]
  const dark = id === 'midnight'
  const alpha = (1 - p.transparency / 100) * 0.7 + 0.08
  return {
    background: dark ? `rgba(12,14,22,${alpha + 0.2})` : `rgba(255,255,255,${alpha})`,
    backdropFilter: `blur(${Math.round(p.blur / 4)}px) saturate(${p.saturation}%)`,
    WebkitBackdropFilter: `blur(${Math.round(p.blur / 4)}px) saturate(${p.saturation}%)`,
    borderRadius: Math.round(p.radius / 2),
  }
}

export function AppearancePanel() {
  const { t } = useI18n()
  const { settings, preset, set, applyPreset, wallpaper, setWallpaper, customImage, setCustomImage } = useGlass()
  const fileRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState(false)

  const onFile = async (file?: File) => {
    if (!file) return
    setError(false)
    try {
      if (!setCustomImage(await compressImage(file))) setError(true)
    } catch {
      setError(true)
    }
  }

  return (
    <section className="card glass settings" aria-labelledby="appearance-title">
      <div>
        <h2 id="appearance-title">{t('appearance.title')}</h2>
        <p className="muted small" style={{ marginTop: 4 }}>{t('appearance.subtitle')}</p>
      </div>

      <div>
        <span className="label">{t('appearance.presets')} {!preset && <span className="badge">{t('appearance.custom')}</span>}</span>
        <div className="preset-grid">
          {PRESET_ORDER.map((id) => (
            <button key={id} type="button" className="preset" aria-pressed={preset === id} onClick={() => applyPreset(id)}>
              <span className="preset-swatch" style={id === 'midnight' ? { background: 'linear-gradient(135deg,#1b2a6b,#3b1d6e 55%,#0b4f48)' } : undefined}>
                <span style={swatchStyle(id)} />
              </span>
              <strong>{t(`appearance.presetNames.${id}` as MessageKey)}</strong>
              <small>{t(`appearance.presetDesc.${id}` as MessageKey)}</small>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {SETTING_KEYS.map((key) => {
          const r = RANGES[key]
          const value = settings[key]
          const fill = `${((value - r.min) / (r.max - r.min)) * 100}%`
          const id = `glass-${key}`
          return (
            <div key={key} className="slider-row">
              <label htmlFor={id} style={{ fontWeight: 600 }}>{t(`appearance.sliders.${key}` as MessageKey)}</label>
              <input id={id} type="range" min={r.min} max={r.max} step={r.step} value={value}
                style={{ '--fill': fill } as CSSProperties}
                onChange={(e) => set(key, Number(e.target.value))} />
              <output htmlFor={id}>{value}{r.unit ?? ''}</output>
            </div>
          )
        })}
      </div>

      {IS_MAC_SHELL ? (
        <p className="notice ok"><Icon name="check" size={16} /> {t('appearance.nativeWallpaper')}</p>
      ) : (
      <div>
        <span className="label">{t('appearance.wallpaper')}</span>
        <p className="muted small" style={{ marginBottom: 10 }}>{t('appearance.wallpaperHint')}</p>
        <div className="wp-grid">
          {WALLPAPERS.map((w) => (
            <button key={w} type="button" className="wp-thumb" data-wp={w} aria-pressed={wallpaper === w}
              style={w === 'custom' && customImage ? { backgroundImage: `url(${customImage})` } : undefined}
              onClick={() => (w === 'custom' && !customImage ? fileRef.current?.click() : setWallpaper(w))}>
              {w === 'custom' && !customImage && <Icon name="upload" size={20} />}
              <span>{t(`appearance.wallpapers.${w}` as MessageKey)}</span>
            </button>
          ))}
        </div>
        <div className="actions" style={{ marginTop: 12 }}>
          <button type="button" className="btn btn-sm" onClick={() => fileRef.current?.click()}><Icon name="upload" size={16} /> {t('appearance.upload')}</button>
          {customImage && <button type="button" className="btn btn-sm" onClick={() => setCustomImage(null)}>{t('appearance.removeImage')}</button>}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = '' }} />
        </div>
        {error && <p className="notice warn" role="alert" style={{ marginTop: 10 }}>{t('appearance.tooLarge')}</p>}
      </div>
      )}

      {preset !== DEFAULT_PRESET && (
        <button type="button" className="link-btn" onClick={() => applyPreset(DEFAULT_PRESET)} style={{ alignSelf: 'flex-start' }}>
          <Icon name="refresh" size={14} /> {t('appearance.reset')}
        </button>
      )}
    </section>
  )
}
