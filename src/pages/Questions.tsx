import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useCategories } from '../hooks/useCategories'
import { kategoriGorseli } from '../data/gorseller'
import { Foto } from '../components/gorsel/Foto'
import { SayfaBasi } from '../components/gorsel/SayfaBasi'

export function Questions() {
  const { categories, loading } = useCategories()

  return (
    <div className="ic-sayfa">
      <Helmet>
        <title>Mülakat Soruları | Kategori Seç ve Çalışmaya Başla</title>
        <meta name="description" content="JavaScript, React, CSS ve Genel Yazılım kategorilerinde 3000+ mülakat sorusu. Flash Card, Quiz ve Yazılı Cevap modlarıyla pratik yap." />
        <meta property="og:title" content="Mülakat Soruları | Kategori Seç ve Çalışmaya Başla" />
        <meta property="og:description" content="JavaScript, React, CSS ve Genel Yazılım kategorilerinde 3000+ mülakat sorusu." />
        <meta property="og:url" content="https://mulakatsorulari.com.tr/sorular" />
        <link rel="canonical" href="https://mulakatsorulari.com.tr/sorular" />
      </Helmet>
      <SayfaBasi gorsel="oturma" baslik="Mülakat soruları" aciklama="Başvurduğun alanı aç, çalışma biçimini seç, başla." />
      <div className="kap ic-govde">
        <div className="kartlar" aria-busy={loading}>
          {loading
            ? [0, 1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 300 }} />)
            : categories.map(k => (
              <Link key={k.id} to={`/sorular/${k.id}`} className="kart dark">
                <Foto ad={kategoriGorseli(k.id, k.label)} sizes="(min-width: 760px) 600px, 100vw" />
                <strong className="baslik">{k.label}</strong>
                <p>{k.description}</p>
                <span>{(k.count ?? 0).toLocaleString('tr-TR')} soru</span>
              </Link>
            ))}
        </div>
      </div>
    </div>
  )
}
