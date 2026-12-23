import { Link } from 'react-router-dom'

const calis = [
  { label: 'Sorular', to: '/sorular' },
  { label: 'AI Mülakat', to: '/mulakat-sim' },
  { label: 'CV Oluştur', to: '/cv-olustur' },
  { label: 'Kariyer Testi', to: '/it-kariyer-testi' },
  { label: 'İstatistikler', to: '/istatistikler' },
]
const site = [
  { label: 'Haberler', to: '/haberler' },
  { label: 'Hakkımızda', to: '/hakkimizda' },
  { label: 'Giriş yap', to: '/giris' },
]
const sosyal = [
  { label: 'Instagram', href: 'https://www.instagram.com/mulakatsorulari.com.tr?igsh=Nm5qenlnNzU4Z2Fy' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/mulakatsorulari-com-tr/' },
  { label: 'Telegram', href: 'https://t.me/boost/mulakatsorulari' },
]

export function Footer() {
  return (
    <footer className="alt">
      <div className="kap">
        <div className="alt__ust">
          <div>
            <img src="/logo.png" alt="Mülakat Soruları amblemi" width={132} height={132} loading="lazy" />
            <p style={{ marginTop: 20, maxWidth: '22em', fontSize: 17, lineHeight: 1.5 }}>İş mülakatlarına soru çözerek, yazarak ve prova yaparak hazırlan.</p>
          </div>
          <div><h2>Çalış</h2><ul>{calis.map(l => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul></div>
          <div><h2>Site</h2><ul>{site.map(l => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul></div>
          <div>
            <h2>Bize ulaş</h2>
            <ul>
              <li><a href="mailto:iletisim@mulakatsorulari.com">E-posta gönder</a></li>
              {sosyal.map(l => <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}
            </ul>
          </div>
        </div>
        <div className="alt__son">
          <span>© {new Date().getFullYear()} Mülakat Soruları</span>
          <div><Link to="/gizlilik-politikasi">Gizlilik Politikası</Link><Link to="/kullanim-sartlari">Kullanım Şartları</Link></div>
        </div>
      </div>
    </footer>
  )
}
