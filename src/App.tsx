import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { I18nProvider } from './i18n'
import { GlassProvider } from './glass/GlassContext'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import { ContextMenuProvider } from './components/ContextMenu'
import { ThesisGuardProvider } from './components/ThesisGuard'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { SymbolPage } from './pages/SymbolPage'
import { WatchlistPage } from './pages/WatchlistPage'
import { Charts } from './pages/Charts'
import { NotFound } from './pages/NotFound'
import { premiumModeActive } from './config'

// Pages secondaires chargées à la demande : l'accueil s'affiche plus vite.
const page = <T extends string>(loader: () => Promise<Record<T, () => ReactNode>>, name: T) =>
  lazy(() => loader().then((m) => ({ default: m[name] })))
const Markets = page(() => import('./pages/Markets'), 'Markets')
const News = page(() => import('./pages/News'), 'News')
const Calendar = page(() => import('./pages/Calendar'), 'Calendar')
const Portfolio = page(() => import('./pages/Portfolio'), 'Portfolio')
const Alerts = page(() => import('./pages/Alerts'), 'Alerts')
const Settings = page(() => import('./pages/Settings'), 'Settings')
const Pricing = page(() => import('./pages/Pricing'), 'Pricing')
const Login = page(() => import('./pages/Auth'), 'Login')
const Signup = page(() => import('./pages/Auth'), 'Signup')
const ForgotPassword = page(() => import('./pages/Auth'), 'ForgotPassword')
const ResetPassword = page(() => import('./pages/Auth'), 'ResetPassword')
const LegalPage = lazy(() => import('./pages/legal/LegalPage').then((m) => ({ default: m.LegalPage })))

const s = (el: ReactNode) => <Suspense fallback={null}>{el}</Suspense>

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'markets', element: s(<Markets />) },
      { path: 'watchlist', element: <WatchlistPage /> },
      { path: 'charts', element: <Charts /> },
      { path: 's/:symbol', element: <SymbolPage /> },
      { path: 'news', element: s(<News />) },
      { path: 'calendar', element: s(<Calendar />) },
      { path: 'portfolio', element: s(<Portfolio />) },
      { path: 'alerts', element: s(<Alerts />) },
      { path: 'settings', element: s(<Settings />) },
      { path: 'account', element: <Navigate to="/settings" replace /> },
      { path: 'pricing', element: premiumModeActive() ? s(<Pricing />) : <Navigate to="/" replace /> },
      { path: 'login', element: s(<Login />) },
      { path: 'signup', element: s(<Signup />) },
      { path: 'forgot-password', element: s(<ForgotPassword />) },
      { path: 'reset-password', element: s(<ResetPassword />) },
      { path: 'legal/terms', element: s(<LegalPage kind="terms" />) },
      { path: 'legal/privacy', element: s(<LegalPage kind="privacy" />) },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return (
    <I18nProvider>
      <GlassProvider>
        <ThemeProvider>
          <AuthProvider>
            <DataProvider>
              <ThesisGuardProvider>
                <ContextMenuProvider>
                  <RouterProvider router={router} />
                </ContextMenuProvider>
              </ThesisGuardProvider>
            </DataProvider>
          </AuthProvider>
        </ThemeProvider>
      </GlassProvider>
    </I18nProvider>
  )
}
