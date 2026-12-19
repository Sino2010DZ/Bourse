import { useGlass } from '../glass/GlassContext'

// Le « bureau » visible à travers le verre. Un site web ne peut pas montrer le
// vrai fond d'écran de l'ordinateur : l'utilisateur peut donc choisir le sien
// (Paramètres → Apparence → Utiliser mon fond d'écran).
export function Wallpaper() {
  const { wallpaper, customImage } = useGlass()
  const wp = wallpaper === 'custom' && !customImage ? 'aurora' : wallpaper
  return (
    <div className="wallpaper" data-wp={wp} aria-hidden="true">
      {wp === 'custom' && customImage && <img src={customImage} alt="" />}
      <span className="veil" />
    </div>
  )
}
