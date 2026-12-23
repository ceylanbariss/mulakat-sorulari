import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { optimizeCloudinaryUrl } from '../../lib/cloudinary'
import { getAll, haberlerCol, where } from '../../lib/firestore'
import type { HaberDoc } from '../../lib/firestore'

const KATEGORI_LABEL: Record<string, string> = {
  'mulakat-ipucu': 'Mülakat İpucu',
  'sektor-haberi': 'Sektör Haberi',
  'platform-guncelleme': 'Platform',
  'basari-hikayesi': 'Başarı Hikayesi',
}

function formatDate(ts: unknown): string {
  if (!ts) return ''
  const ms = (ts as { toMillis?: () => number })?.toMillis?.()
  if (!ms) return ''
  const diff = Date.now() - ms
  if (diff < 86_400_000) return 'Bugün'
  if (diff < 604_800_000) return `${Math.floor(diff / 86_400_000)} gün önce`
  return new Date(ms).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function OneCikanHaberler() {
  const [haberler, setHaberler] = useState<HaberDoc[]>([])

  useEffect(() => {
    getAll<HaberDoc>(haberlerCol(), where('oneCikar', '==', true), where('durum', '==', 'yayinda'))
      .then(items => {
        const sorted = (items as HaberDoc[]).sort((a, b) => {
          const ta = (a.olusturmaTarihi as { toMillis?: () => number })?.toMillis?.() ?? 0
          const tb = (b.olusturmaTarihi as { toMillis?: () => number })?.toMillis?.() ?? 0
          return tb - ta
        })
        setHaberler(sorted.slice(0, 3))
      })
      .catch(() => {})
  }, [])

  if (haberler.length === 0) return null

  return (
    <section className="gundem">
      <div className="kap">
        <div className="gundem__ust">
          <h2 className="baslik bolum-basligi">Haberler</h2>
          <Link to="/haberler">Tüm haberler</Link>
        </div>
        <div className="gundem__liste">
          {haberler.map(haber => {
            const kapak = haber.medya?.find(m => m.tip === 'gorsel' || m.tip === 'gif')
            const ozet = haber.ozet || (haber.tip === 'post' ? stripHtml(haber.icerik).slice(0, 120) + '...' : '')
            return (
              <Link key={haber._id} to={`/haberler/${haber.slug}`} className="gundem__haber">
                {kapak && <img src={optimizeCloudinaryUrl(kapak.url, 800)} alt="" loading="lazy" />}
                <h3>{haber.baslik}</h3>
                {ozet && <p>{ozet}</p>}
                <span>{KATEGORI_LABEL[haber.kategori] ?? haber.kategori}, {formatDate(haber.olusturmaTarihi)}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
