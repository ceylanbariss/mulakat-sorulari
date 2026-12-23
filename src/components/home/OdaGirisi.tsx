import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { OdaTuvali } from '../oda/OdaTuvali'
import { dosyaRengi } from '../../data/dosyaRenkleri'
import type { CategoryDoc } from '../../hooks/useCategories'

const SORU = 'Stack ve Queue arasındaki fark nedir?'
const CEVAP = "Stack'te en son eklenen ilk çıkar (LIFO). Queue'da ilk giren ilk çıkar (FIFO)."

function Altyazi({ p, a, b, children, yan }: { p: MotionValue<number>; a: number; b: number; children: React.ReactNode; yan?: boolean }) {
  const opacity = useTransform(p, [a, a + 0.04, b - 0.04, b], [0, 1, 1, 0])
  const y = useTransform(p, [a, b], [36, -36])
  return <motion.p className={`oda__altyazi baslik ${yan ? 'oda__altyazi--yan' : ''}`} style={{ opacity, y }}>{children}</motion.p>
}

export function OdaGirisi({ kategoriler, toplam }: { kategoriler: CategoryDoc[]; toplam: number }) {
  const ref = useRef<HTMLElement>(null)
  const sakin = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const baslikO = useTransform(p, [0, 0.1, 0.17], [1, 1, 0])
  const baslikY = useTransform(p, [0, 0.17], [0, -90])
  const baslikG = useTransform(p, v => (v > 0.17 ? 'hidden' : 'visible'))
  const icerik = { soru: SORU, cevap: CEVAP, dosyalar: kategoriler.map(k => ({ ad: k.label, renk: dosyaRengi(k.id) })) }

  return (
    <section ref={ref} className={`oda ${sakin ? 'oda--sabit' : ''}`} data-koyu-bolum>
      <div className="oda__sahne">
        <OdaTuvali icerik={icerik} ilerleme={sakin ? 0 : p} className="oda__tuval" />
        <motion.div className="kap oda__giris" style={sakin ? undefined : { opacity: baslikO, y: baslikY, visibility: baslikG }}>
          <h1 className="baslik">Mülakat odasına hazır gir.</h1>
          <p>Gerçek mülakat sorularını çalış, yapay zekâyla prova yap, eksiklerini odaya girmeden gör.</p>
          <div className="oda__dugmeler">
            <Link to="/sorular" className="btn-ana">Soruları aç</Link>
            <Link to="/mulakat-sim" className="btn-ikincil">Prova yap</Link>
          </div>
        </motion.div>
        {!sakin && (
          <div className="kap oda__yazilar">
            <Altyazi p={p} a={0.2} b={0.42}>Karşında üç kişi var. Söze onlar başlayacak.</Altyazi>
            <Altyazi p={p} a={0.47} b={0.62} yan>Soruyu oku. Cevabını önce kendin ver.</Altyazi>
            <Altyazi p={p} a={0.65} b={0.8} yan>Sonra kartı çevir, karşılaştır.</Altyazi>
            <Altyazi p={p} a={0.88} b={1.08}>{toplam > 500 ? `${toplam.toLocaleString('tr-TR')} soru, ${kategoriler.length} dosya.` : `Masada ${kategoriler.length} dosya var.`}</Altyazi>
          </div>
        )}
      </div>
    </section>
  )
}
