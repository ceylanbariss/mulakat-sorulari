import { useLayoutEffect, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppStore } from '../../store/useAppStore'
import { useAuthStore } from '../../store/useAuthStore'
import { useMulakatStore } from '../../store/useMulakatStore'
import { StepIndicator } from './StepIndicator'
import { Step1Upload } from './Step1Upload'
import { Step2TypeSelect } from './Step2TypeSelect'
import { Step3Chat } from './Step3Chat'
import { HistoryPanel } from './HistoryPanel'
import { OdaTuvali } from '../oda/OdaTuvali'

const ODA = { soru: 'Bize biraz kendinden bahseder misin?', cevap: '', dosyalar: [] }

export function MulakatSimPage() {
  const theme = useAppStore((s) => s.theme)
  const d = theme === 'dark'
  const user = useAuthStore((s) => s.user)
  const authLoading = useAuthStore((s) => s.loading)
  const { step, goToStep } = useMulakatStore()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [step])

  const historyRef = useRef<HTMLDivElement>(null)
  const [scrollToHistory, setScrollToHistory] = useState(false)
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0)
  const [historyAutoExpand, setHistoryAutoExpand] = useState(false)

  useEffect(() => {
    if (scrollToHistory && step === 1) {
      const timer = setTimeout(() => {
        historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        setScrollToHistory(false)
      }, 350)
      return () => clearTimeout(timer)
    }
  }, [scrollToHistory, step])

  function handleFinished(saved?: boolean) {
    goToStep(1)
    if (saved) {
      setHistoryRefreshKey((k) => k + 1)
      setHistoryAutoExpand(true)
      setScrollToHistory(true)
    }
  }


  // ── Auth yükleniyor ──
  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', paddingTop: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid rgba(28,133,120,0.2)', borderTopColor: '#1C8578', animation: 'spin 0.8s linear infinite' }} />
      </div>
    )
  }

  // ── Giriş yapılmamış ──
  if (!user) {
    return (
      <div className="kap sayfa">
        <div className="iki-yan">
          <div className="iki-yan__oda"><OdaTuvali icerik={ODA} ilerleme={0.4} className="oda__tuval" /></div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            
          >
            <h1 className="baslik" style={{ fontSize: 'clamp(38px, 5vw, 68px)' }}>
              Provaya başlamak için giriş yap
            </h1>
            <p style={{ fontSize: 18, color: 'var(--muted)', maxWidth: '26em', margin: '22px 0 32px', lineHeight: 1.55 }}>
              CV'ni yükle, başvurduğun ilanı ekle. Sorular sana göre hazırlansın, sonuçların hesabında kalsın.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link
                to="/giris"
                className="btn-ana"
              >
                Giriş yap
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    )
  }

  // ── Ana içerik ──
  const stepTitles = ['CV & İş İlanı', 'Mülakat Türü', 'AI ile Mülakat']
  const stepDescs = [
    "CV'nizi yükleyin ve başvurduğunuz pozisyonu açıklayın",
    'Mülakat türünü seçin, AI soruları hazırlasın',
    'Gerçek zamanlı soru-cevap seansınız',
  ]

  return (
    /* Sayfa scroll'una izin verir; kart viewport'a kilitli kalır */
    <div style={{ minHeight: '100vh', paddingTop: '96px', paddingBottom: '40px', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <div style={{ maxWidth: '1400px', width: '100%', margin: '0 auto', padding: '0 24px' }}>

        {/* ── Tek büyük kart: viewport yüksekliğine kilitli ── */}
        <div
          className="flex flex-col lg:flex-row items-stretch"
          style={{
            ...(step === 3
              ? { height: 'calc(100vh - 120px)' }
              : { minHeight: 'min(calc(100vh - 100px), 900px)' }),
            position: 'relative',
          }}>
          {/* ── Sol: form içeriği ── */}
          <div className="w-full lg:w-3/5" style={{ minWidth: 0, minHeight: 0, padding: step === 3 ? '12px 0' : '16px 0', position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', justifyContent: step === 3 ? 'flex-start' : 'center', overflow: step === 3 ? 'hidden' : 'visible' }}>
            {/* Başlık — step 3'te gizli */}
            {step !== 3 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="px-4 sm:px-8"
                style={{ marginBottom: '12px', textAlign: 'center' }}
              >
                <h1 style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.8rem)', fontWeight: 680, color: 'var(--text)', letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: '6px' }}>
                  AI Mülakat Simülasyonu
                </h1>
                <p style={{ fontSize: '15px', color: 'var(--muted)' }}>
                  {stepDescs[step - 1]}
                </p>
              </motion.div>
            )}

            {/* Adım göstergesi — step 3'te gizli */}
            {step !== 3 && <StepIndicator currentStep={step} d={d} />}

            {/* Adım içeriği */}
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={step === 3 ? 'p-0' : 'py-4 sm:p-6'}
              style={{ marginTop: step === 3 ? 0 : '6px', ...(step === 3 ? { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' } : {}) }}
            >
              {step !== 3 && (
                <h2 style={{ fontSize: '16px', fontWeight: 680, color: d ? 'white' : '#102B2A', marginBottom: '16px', letterSpacing: '-0.01em' }}>
                  {stepTitles[step - 1]}
                </h2>
              )}

              {step === 1 && (
                <Step1Upload d={d} onNext={() => goToStep(2)} />
              )}
              {step === 2 && (
                <Step2TypeSelect d={d} onStart={() => goToStep(3)} />
              )}
              {step === 3 && (
                <Step3Chat d={d} userId={user.uid} onFinished={handleFinished} />
              )}
            </motion.div>
          </div>

          {/* ── Sağ: mülakat odası, soru sorulan an ── */}
          <div className="hidden lg:block lg:w-2/5" style={{ flexShrink: 0, position: 'relative', borderRadius: 10, overflow: 'hidden', background: 'var(--petrol)' }}>
            <OdaTuvali icerik={ODA} ilerleme={0.4} className="oda__tuval" />
          </div>

        </div>

        {/* ── Geçmiş — kart dışında, sayfanın alt kısmı ── */}
        {step === 1 && (
          <div ref={historyRef} style={{ marginTop: '32px' }}>
            <HistoryPanel
              userId={user.uid}
              d={d}
              refreshKey={historyRefreshKey}
              autoExpand={historyAutoExpand}
            />
          </div>
        )}

      </div>
    </div>
  )
}
