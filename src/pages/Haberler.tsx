import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { useAppStore } from '../store/useAppStore'
import { getHaberler, haberlerCol, updateDocument, getAll, where } from '../lib/firestore'
import { HaberKarti } from '../components/haberler/HaberKarti'
import type { HaberDoc } from '../lib/firestore'
import { Timestamp } from 'firebase/firestore'

type KategoriFilter = 'tumu' | 'mulakat-ipucu' | 'sektor-haberi' | 'platform-guncelleme' | 'basari-hikayesi'
type Siralama = 'yeni' | 'populer'

const KATEGORI_LIST: { key: KategoriFilter; label: string }[] = [
  { key: 'tumu', label: 'Tümü' },
  { key: 'mulakat-ipucu', label: 'Mülakat İpucu' },
  { key: 'sektor-haberi', label: 'Sektör Haberi' },
  { key: 'platform-guncelleme', label: 'Platform Güncellemesi' },
  { key: 'basari-hikayesi', label: 'Başarı Hikayesi' },
]

const PAGE_SIZE = 10

async function checkAndActivateScheduled() {
  try {
    const now = Timestamp.now()
    const items = await getAll<HaberDoc>(haberlerCol(), where('durum', '==', 'zamanlanmis'))
    for (const item of items) {
      const ts = item.yayinTarihi as Timestamp | null
      if (ts && ts.toMillis() <= now.toMillis()) {
        await updateDocument(haberlerCol(), item._id, { durum: 'yayinda' })
      }
    }
  } catch {
    // ignore
  }
}

export function Haberler() {
  const theme = useAppStore(s => s.theme)
  const d = theme === 'dark'

  const [haberler, setHaberler] = useState<HaberDoc[]>([])
  const [kategori, setKategori] = useState<KategoriFilter>('tumu')
  const [siralama, setSiralama] = useState<Siralama>('yeni')
  const [loading, setLoading] = useState(true)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  const cardBg = d ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.9)'
  const cardBorder = d ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.08)'
  const textColor = d ? '#EDF2F1' : '#102B2A'
  const mutedColor = d ? '#93AAA6' : '#5F7875'

  useEffect(() => {
    checkAndActivateScheduled()
  }, [])

  useEffect(() => {
    setOffset(0)
    setHaberler([])
    load(0, true)
  }, [kategori, siralama])

  async function load(fromOffset: number, replace: boolean) {
    if (fromOffset === 0) setLoading(true)
    else setLoadingMore(true)
    try {
      const kat = kategori === 'tumu' ? undefined : kategori
      const items = await getHaberler(kat, PAGE_SIZE + 1, fromOffset, siralama)
      const hasMoreItems = items.length > PAGE_SIZE
      const sliced = items.slice(0, PAGE_SIZE)
      if (replace) setHaberler(sliced)
      else setHaberler(prev => [...prev, ...sliced])
      setHasMore(hasMoreItems)
      setOffset(fromOffset + sliced.length)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', paddingTop: 'clamp(120px, 16vh, 168px)', paddingBottom: 120 }}>
      <Helmet>
        <title>Haberler & Duyurular | Mülakat Soruları</title>
        <meta name="description" content="Yazılım mülakat ipuçları, sektör haberleri, platform güncellemeleri ve başarı hikâyeleri. Kariyerine değer katan içerikler mulakatsorulari.com.tr'de." />
        <meta property="og:title" content="Haberler & Duyurular | Mülakat Soruları" />
        <meta property="og:description" content="Yazılım mülakat ipuçları, sektör haberleri, platform güncellemeleri ve başarı hikâyeleri." />
        <meta property="og:url" content="https://mulakatsorulari.com.tr/haberler" />
        <link rel="canonical" href="https://mulakatsorulari.com.tr/haberler" />
      </Helmet>
      <div style={{ maxWidth: 820, margin: '0 auto', padding: '0 20px' }}>
        {/* Sayfa başlığı */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32 }}>
          <h1 className="baslik" style={{ fontSize: 'clamp(42px, 7vw, 104px)' }}>Haberler</h1>
          <p style={{ color: mutedColor, fontSize: 19, margin: '16px 0 0' }}>Mülakat tüyoları, sektörden gelişmeler ve sitedeki yenilikler.</p>
        </motion.div>

        {/* Filtre + sıralama */}
        <div style={{ marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Kategori chip'leri */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {KATEGORI_LIST.map(({ key, label }) => (
              <button key={key} className="secenek" aria-pressed={kategori === key} onClick={() => setKategori(key)}>
                {label}
              </button>
            ))}
          </div>

          {/* Sıralama */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ color: mutedColor, fontSize: 14, fontWeight: 600 }}>Sırala:</span>
            {([['yeni', 'En Yeni'], ['populer', 'En Çok Okunan']] as [Siralama, string][]).map(([key, label]) => (
              <button key={key} aria-pressed={siralama === key} onClick={() => setSiralama(key)} style={{ padding: '8px 4px', background: 'none', border: 0, cursor: 'pointer', fontSize: 16, fontWeight: siralama === key ? 620 : 480, color: siralama === key ? textColor : mutedColor, textDecoration: siralama === key ? 'underline' : 'none', textUnderlineOffset: 5 }}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Feed */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '64px 0', color: mutedColor }}>
            <div style={{ width: 32, height: 32, border: '3px solid rgba(28,133,120,0.2)', borderTopColor: '#1C8578', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
            Haberler yükleniyor...
          </div>
        ) : haberler.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 0', background: cardBg, border: cardBorder, borderRadius: 10 }}>
            <p style={{ color: mutedColor, fontSize: 17 }}>Bu kategoride henüz haber yok.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {haberler.map((haber, i) => (
              <motion.div
                key={haber._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i < 5 ? i * 0.06 : 0, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <HaberKarti haber={haber} />
              </motion.div>
            ))}

            {/* Daha Fazla Yükle */}
            {hasMore && (
              <div style={{ textAlign: 'center', paddingTop: 16 }}>
                <button
                  onClick={() => load(offset, false)}
                  disabled={loadingMore}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 7,
                    padding: '11px 28px', borderRadius: 6, border: `1px solid ${d ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                    cursor: loadingMore ? 'wait' : 'pointer',
                    background: d ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
                    color: d ? '#93AAA6' : '#3F5C59', fontSize: 15, fontWeight: 600,
                    transition: 'all 0.15s',
                  }}
                >
                  {loadingMore ? 'Yükleniyor...' : <><ChevronDown size={15} /> Daha Fazla Yükle</>}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
