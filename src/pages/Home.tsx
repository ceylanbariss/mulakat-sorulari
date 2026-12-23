import { Helmet } from 'react-helmet-async'
import { OdaGirisi } from '../components/home/OdaGirisi'
import { DosyaYigini } from '../components/home/DosyaYigini'
import { UcMod } from '../components/home/UcMod'
import { Prova } from '../components/home/Prova'
import { Hazirlik } from '../components/home/Hazirlik'
import { OneCikanHaberler } from '../components/home/OneCikanHaberler'
import { Kapanis } from '../components/home/Kapanis'
import { CATEGORIES } from '../data/categories'
import { useCategories, type CategoryDoc } from '../hooks/useCategories'
import { useAkiciKaydirma } from '../hooks/useAkiciKaydirma'

// Firestore cevap verene kadar sayfa boş kalmasın; sayılar gelince yazılır
const ILK: CategoryDoc[] = CATEGORIES.map(c => ({ ...c, _id: c.id, count: 0 }))

export function Home() {
  useAkiciKaydirma()
  const { categories, loading } = useCategories()
  const kategoriler = loading || !categories.length ? ILK : categories
  const toplam = kategoriler.reduce((n, k) => n + (k.count ?? 0), 0)

  return (
    <div>
      <Helmet>
        <title>Mülakat Soruları | Yazılım Mülakatına Hazırlan</title>
        <meta name="description" content="Flash Card, Quiz ve Yazılı Cevap modlarıyla yazılım mülakat sorularını çalış. JavaScript, React, CSS, Genel Yazılım kategorilerinde 3000+ uzman soru." />
        <meta property="og:title" content="Mülakat Soruları | Yazılım Mülakatına Hazırlan" />
        <meta property="og:description" content="Flash Card, Quiz ve Yazılı Cevap modlarıyla yazılım mülakat sorularını çalış. 3000+ uzman soru, 5 kategori." />
        <meta property="og:url" content="https://mulakatsorulari.com.tr/" />
        <link rel="canonical" href="https://mulakatsorulari.com.tr/" />
      </Helmet>
      <OdaGirisi kategoriler={kategoriler} toplam={toplam} />
      <DosyaYigini kategoriler={kategoriler} />
      <UcMod />
      <Prova />
      <Hazirlik />
      <OneCikanHaberler />
      <Kapanis />
    </div>
  )
}
