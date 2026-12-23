import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ThemeToggle } from '../ui/ThemeToggle'
import { cn } from '../../lib/utils'
import { useAuthStore } from '../../store/useAuthStore'
import { logout } from '../../lib/auth'

const navLinks = [
  { to: '/sorular', label: 'Sorular' },
  { to: '/mulakat-sim', label: 'AI Mülakat' },
  { to: '/cv-olustur', label: 'CV Oluştur' },
  { to: '/it-kariyer-testi', label: 'Kariyer Testi' },
  { to: '/istatistikler', label: 'İstatistikler' },
  { to: '/haberler', label: 'Haberler' },
  { to: '/hakkimizda', label: 'Hakkımızda' },
]

export function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [koyu, setKoyu] = useState(true)
  const [gizli, setGizli] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user } = useAuthStore()

  const handleLogout = async () => {
    await logout()
    navigate('/giris', { replace: true })
  }

  // Aşağı inerken çekilir, yukarı dönünce gelir. Koyu bölümün üstündeyken açık renk yazı kullanır.
  useEffect(() => {
    let onceki = window.scrollY
    const bak = () => {
      const y = window.scrollY
      const bolum = document.querySelector('[data-koyu-bolum]')
      setKoyu(!!bolum && bolum.getBoundingClientRect().bottom > 72)
      setScrolled(y > 12)
      if (Math.abs(y - onceki) > 6) { setGizli(y > onceki && y > 160); onceki = y }
    }
    bak()
    const t = setTimeout(bak, 300) // sayfa geçişi bitince yeni bölümü oku
    window.addEventListener('scroll', bak, { passive: true })
    return () => { clearTimeout(t); window.removeEventListener('scroll', bak) }
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const kapat = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', kapat)
    return () => { document.documentElement.style.overflow = ''; window.removeEventListener('keydown', kapat) }
  }, [menuOpen])

  const ad = user?.displayName ?? user?.email

  return (
    <header className={cn('menu', koyu ? 'menu--koyu' : scrolled && 'menu--dolu', gizli && 'menu--gizli')}>
      <div className="kap menu__ic">
        <Link to="/" className="menu__logo"><img src="/logo.png" alt="" width={46} height={46} /> Mülakat Soruları</Link>

        <nav className="menu__liste" aria-label="Ana menü">
          {navLinks.map(({ to, label }) => (
            <Link key={to} to={to} aria-current={pathname.startsWith(to) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>

        <div className="menu__sag">
          <ThemeToggle />
          {user
            ? <button className="menu__dugme menu__hesap" onClick={handleLogout} title={ad ?? undefined}>Çıkış yap</button>
            : <Link className="menu__dugme menu__hesap" to="/giris">Giriş yap</Link>}
          <button className="menu__dugme menu__ac" onClick={() => setMenuOpen(true)} aria-label="Menüyü aç" aria-expanded={menuOpen}><Menu size={24} /></button>
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {menuOpen && (
            <motion.div className="menu__perde" role="dialog" aria-modal="true" aria-label="Menü"
              initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }}
              transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}>
              <div className="kap menu__ic" style={{ flexShrink: 0 }}>
                <Link to="/" className="menu__logo" onClick={() => setMenuOpen(false)}><img src="/logo.png" alt="" width={46} height={46} /> Mülakat Soruları</Link>
                <button autoFocus className="menu__dugme" onClick={() => setMenuOpen(false)} aria-label="Menüyü kapat"><X size={24} /></button>
              </div>
              <nav className="kap" aria-label="Mobil menü">
                {navLinks.map(({ to, label }) => (
                  <Link key={to} to={to} onClick={() => setMenuOpen(false)} aria-current={pathname.startsWith(to) ? 'page' : undefined}>{label}</Link>
                ))}
              </nav>
              <div className="kap" style={{ marginTop: 'auto', paddingBottom: 32 }}>
                {user ? (
                  <>
                    <p style={{ marginBottom: 12, color: '#CFE0DC' }}>{ad}</p>
                    <button className="btn-ikincil" style={{ width: '100%' }} onClick={() => { setMenuOpen(false); handleLogout() }}>Çıkış yap</button>
                  </>
                ) : (
                  <Link to="/giris" className="btn-ana" style={{ width: '100%' }} onClick={() => setMenuOpen(false)}>Giriş yap</Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </header>
  )
}
