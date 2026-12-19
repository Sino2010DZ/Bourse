// Le site est-il affiché dans l'application Mac native (dossier mac/) ?
// Dans ce cas, la fenêtre est un vrai verre macOS : le fond d'écran du bureau
// est visible à travers tout le site, qui devient lui-même transparent.
const KEY = 'tg.shell'

export function detectMacShell(): boolean {
  try {
    if (/TradevantageMac\//.test(navigator.userAgent)) return true
    const param = new URLSearchParams(location.search).get('shell')
    if (param === 'mac') sessionStorage.setItem(KEY, 'mac')
    if (param === 'web') sessionStorage.removeItem(KEY)
    return sessionStorage.getItem(KEY) === 'mac'
  } catch {
    return false
  }
}

export const IS_MAC_SHELL = detectMacShell()
