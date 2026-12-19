import { Navigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { readJson } from '../lib/storage'

export const LAST_SYMBOL_KEY = 'tg.lastSymbol'

// « Graphiques » ouvre la dernière valeur consultée (ou la première favorite).
export function Charts() {
  const { watchlist, loading } = useData()
  if (loading) return null
  const tv = readJson<string | null>(LAST_SYMBOL_KEY, null) ?? watchlist[0] ?? 'SIX:SMI'
  return <Navigate to={`/s/${encodeURIComponent(tv)}`} replace />
}
