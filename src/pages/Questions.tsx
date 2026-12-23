import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useCategories } from '../hooks/useCategories'
import { dosyaRengi } from '../data/dosyaRenkleri'

export function Questions() {
  const { categories, loading } = useCategories()

  return (
    <div className="sayfa">
      <Helmet>
        <title>Mülakat Soruları | Kategori Seç ve Çalışmaya Başla</title>
        <meta name="description" content="JavaScript, React, CSS ve Genel Yazılım kategorilerinde 3000+ mülakat sorusu. Flash Card, Quiz ve Yazılı Cevap modlarıyla pratik yap." />
        <meta property="og:title" content="Mülakat Soruları | Kategori Seç ve Çalışmaya Başla" />
        <meta property="og:description" content="JavaScript, React, CSS ve Genel Yazılım kategorilerinde 3000+ mülakat sorusu." />
        <meta property="og:url" content="https://mulakatsorulari.com.tr/sorular" />
        <link rel="canonical" href="https://mulakatsorulari.com.tr/sorular" />
      </Helmet>
      <div className="kap">
        <h1 className="baslik" style={{ fontSize: 'clamp(46px, 8vw, 120px)' }}>Mülakat soruları</h1>
        <p style={{ margin: '20px 0 44px', maxWidth: '30em', fontSize: 19, lineHeight: 1.5, color: 'var(--muted)' }}>
          Başvurduğun alanın dosyasını aç, çalışma biçimini seç, başla.
        </p>
        <div className="dosyalar" aria-busy={loading}>
          {loading
            ? [0, 1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 150, marginTop: 30 }} />)
            : categories.map(k => (
              <Link key={k.id} to={`/sorular/${k.id}`} className="dosya" data-sekme={`${(k.count ?? 0).toLocaleString('tr-TR')} soru`} style={{ '--dosya': dosyaRengi(k.id) } as CSSProperties}>
                <strong className="baslik">{k.label}</strong>
                <p>{k.description}</p>
              </Link>
            ))}
        </div>
      </div>
    </div>
  )
}
