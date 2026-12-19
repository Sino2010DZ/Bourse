import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { LangButton, ThemeButton } from './Toggles'
import { CookieBanner } from './CookieBanner'
import { InstallBanner } from './InstallBanner'
import { ErrorBoundary } from './ErrorBoundary'
import { OfflineBanner } from './OfflineBanner'
import { CapsuleNav, type NavItem } from './CapsuleNav'
import { SymbolSearch } from './SymbolSearch'
import { Wallpaper } from './Wallpaper'
import { LensFilter } from './LensFilter'
import { StatusPills } from './StatusPills'
import { NotificationsButton } from './NotificationsButton'
import { symbolPath } from './Watchlist'
import { openConsentSettings } from '../lib/consent'
import { readJson, writeJson } from '../lib/storage'
import { startPointerLight } from '../glass/pointerLight'
import { APP_NAME, premiumModeActive } from '../config'

const starts = (p: string) => (path: string) => path === p || path.startsWith(`${p}/`)

export function useNavItems() {
  const { t } = useI18n()
  return useMemo(() => {
    const items: (NavItem & { mobile?: boolean })[] = [
      { to: '/', icon: 'home', label: t('nav.home'), match: (p) => p === '/', mobile: true },
      { to: '/markets', icon: 'globe', label: t('nav.markets'), match: starts('/markets'), mobile: true },
      { to: '/watchlist', icon: 'list', label: t('nav.watchlist'), match: starts('/watchlist'), mobile: true },
      { to: '/portfolio', icon: 'portfolio', label: t('nav.portfolio'), match: starts('/portfolio'), mobile: true },
      { to: '/charts', icon: 'chart', label: t('nav.charts'), match: (p) => starts('/charts')(p) || p.startsWith('/s/') },
      { to: '/news', icon: 'news', label: t('nav.news'), match: starts('/news') },
      { to: '/alerts', icon: 'alerts', label: t('nav.alerts'), match: starts('/alerts') },
      { to: '/calendar', icon: 'calendar', label: t('nav.calendar'), match: starts('/calendar') },
      { to: '/settings', icon: 'settings', label: t('nav.settings'), match: (p) => starts('/settings')(p) || starts('/account')(p) },
    ]
    if (premiumModeActive()) items.push({ to: '/pricing', icon: 'pricing', label: t('nav.pricing'), match: starts('/pricing') })
    return items
  }, [t])
}

export function Layout() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const items = useNavItems()
  const [collapsed, setCollapsed] = useState(() => readJson<boolean>('tg.sidebar.collapsed', false))
  const [moreOpen, setMoreOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchWrap = useRef<HTMLDivElement>(null)

  useEffect(() => startPointerLight(), [])
  useEffect(() => { writeJson('tg.sidebar.collapsed', collapsed) }, [collapsed])
  useEffect(() => { setMoreOpen(false); setSearchOpen(false) }, [pathname])

  // ⌘K / Ctrl+K : recherche universelle
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        const input = searchWrap.current?.querySelector('input')
        if (input && input.offsetParent) input.focus()
        else setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const mobileItems = items.filter((i) => i.mobile)
  const moreItems = items.filter((i) => !i.mobile)
  const moreActive = moreItems.some((i) => i.match(pathname))
  const go = (tv: string) => navigate(symbolPath(tv), { viewTransition: true })

  return (
    <div className="app" data-sidebar={collapsed ? 'collapsed' : 'expanded'}>
      <Wallpaper />
      <LensFilter />

      <aside className="sidebar glass glass-lens">
        <div className="sidebar-head">
          <Link to="/" viewTransition aria-label={APP_NAME}><Logo size={30} /></Link>
          <button className="icon-btn" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? t('nav.expand') : t('nav.collapse')} title={collapsed ? t('nav.expand') : t('nav.collapse')}>
            <Icon name="sidebar" size={18} />
          </button>
        </div>
        <CapsuleNav items={items} linkClass="side-link" label="Navigation" />
        <div className="sidebar-foot"><LangButton /><ThemeButton /></div>
      </aside>

      <header className="topbar glass glass-lens">
        <Link to="/" viewTransition className="logo-link" aria-label={APP_NAME}><Logo size={28} /></Link>
        <div className="topbar-search" ref={searchWrap}>
          <SymbolSearch onSelect={(s) => go(s.tv)} shortcut={t('top.shortcut')} />
        </div>
        <div className="topbar-tools">
          <StatusPills />
          <button className="icon-btn mobile-only" onClick={() => setSearchOpen(true)} aria-label={t('top.search')}><Icon name="search" /></button>
          <NotificationsButton />
          <span className="mobile-only"><LangButton /></span>
          <span className="mobile-only"><ThemeButton /></span>
          <Link to="/settings" viewTransition className="icon-btn desktop-only" aria-label={t('top.profile')} title={t('top.profile')}><Icon name="account" /></Link>
        </div>
      </header>

      <main className="main">
        <div className="disclaimer glass" role="note"><span className="dot" aria-hidden="true" /><span>{t('disclaimer')}</span></div>
        <OfflineBanner />
        <InstallBanner />
        <ErrorBoundary resetKey={pathname}><Outlet /></ErrorBoundary>
        <footer className="footer">
          <p className="footer-warn">{t('disclaimer')}</p>
          <p>{t('footer.data')} {t('watchlist.delayed')}.</p>
          <p className="footer-links">
            <Link to="/legal/terms">{t('legal.terms')}</Link>
            <Link to="/legal/privacy">{t('legal.privacy')}</Link>
            <button className="link-btn" onClick={openConsentSettings}>{t('account.cookieSettings')}</button>
          </p>
          <p>© {new Date().getFullYear()} {APP_NAME}</p>
        </footer>
      </main>

      <div className="tabbar glass glass-lens">
        <CapsuleNav items={mobileItems} linkClass="tab-link" iconSize={22} label="Navigation"
          extra={
            <button className={`tab-link ${moreActive ? 'active' : ''}`} data-active={moreActive} onClick={() => setMoreOpen(true)} aria-haspopup="dialog">
              <Icon name="more" size={22} /> <span>{t('nav.more')}</span>
            </button>
          } />
      </div>

      {moreOpen && (
        <>
          <div className="sheet-backdrop" onClick={() => setMoreOpen(false)} />
          <div className="sheet glass glass-strong" role="dialog" aria-label={t('nav.more')}>
            <div className="sheet-grid">
              {moreItems.map((n) => (
                <Link key={n.to} to={n.to} viewTransition className={n.match(pathname) ? 'active' : ''}>
                  <Icon name={n.icon} size={24} /> {n.to === '/calendar' ? t('nav.calendarShort') : n.label}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}

      {searchOpen && (
        <>
          <div className="sheet-backdrop" onClick={() => setSearchOpen(false)} />
          <div className="sheet sheet-top glass glass-strong" role="dialog" aria-label={t('top.search')}>
            <SymbolSearch autoFocus onSelect={(s) => go(s.tv)} />
          </div>
        </>
      )}

      <CookieBanner />
    </div>
  )
}
