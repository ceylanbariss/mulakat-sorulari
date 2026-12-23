import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useMedya } from '../../hooks/useMedya'

const SORU = 'Stack ve Queue arasındaki fark nedir?'
const CEVAP = "Stack'te en son eklenen ilk çıkar (LIFO). Queue'da ilk giren ilk çıkar (FIFO)."

function Altyazi({ p, a, b, children }: { p: MotionValue<number>; a: number; b: number; children: string }) {
  const opacity = useTransform(p, [a, a + 0.05, b - 0.05, b], [0, 1, 1, 0])
  const y = useTransform(p, [a, b], [24, -24])
  return <motion.p className="giris__altyazi baslik" style={{ opacity, y }}>{children}</motion.p>
}

/**
 * Mülakat odası: kaydırdıkça sandalyeye yaklaşılır, masaya oturulur, soru kartı gelir ve döner.
 * İki oda fotoğrafında başların yeri ve büyüklüğü geçiş anında çakışır; bu yüzden tek çekim gibi görünür.
 */
export function Giris() {
  const ref = useRef<HTMLElement>(null)
  const sakin = useReducedMotion()
  const dik = useMedya('(max-aspect-ratio: 4/5)')
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  // [ölçek, dikey kayma %] — dik ekranda dikey fotoğraflar kullanılır
  const k = dik
    ? { odaS: 1.06, odaO: '50% 87.5%', oturS: [1.112, 1.16], oturO: '50% 13.8%', bas: 0 }
    : { odaS: 1.44, odaO: '50% 68.5%', oturS: [1, 1.12], oturO: '50% 52%', bas: 15 }

  const metinO = useTransform(p, [0, 0.07, 0.15], [1, 1, 0])
  const metinY = useTransform(p, [0, 0.15], [0, -70])
  const metinG = useTransform(p, v => (v > 0.15 ? 'hidden' : 'visible'))
  const odaS = useTransform(p, [0, 0.3], [1, k.odaS])
  const odaY = useTransform(p, [0, 0.26], [`${k.bas}%`, '0%'])
  const oturO = useTransform(p, [0.27, 0.33], [0, 1])
  const oturS = useTransform(p, [0.3, 0.56], k.oturS)
  const masaO = useTransform(p, [0.5, 0.58], [0, 1])
  const masaS = useTransform(p, [0.5, 0.64, 1], [1.28, 1, 1.05])
  const donus = useTransform(p, [0.7, 0.82], [0, 180])
  const kapat = useTransform(p, [0.94, 1], [0, 1])

  return (
    <section ref={ref} className={`giris dark ${sakin ? 'giris--sabit' : ''}`} data-koyu-bolum>
      <div className="giris__sahne">
        <motion.div className="kadraj" style={sakin ? { y: `${k.bas}%` } : { scale: odaS, y: odaY, transformOrigin: k.odaO }}>
          <img src={dik ? '/gorsel/oda-dik.webp' : '/gorsel/oda.webp'} alt="" fetchPriority="high" />
        </motion.div>
        {sakin && <div className="giris__perde" />}
        {!sakin && (
          <>
            <motion.div className="kadraj" style={{ opacity: oturO, scale: oturS, transformOrigin: k.oturO }}>
              <img src={dik ? '/gorsel/oturma-dik.webp' : '/gorsel/oturma.webp'} alt="" />
            </motion.div>
            <div className="giris__perde" />
            <motion.div className="giris__masa" style={{ opacity: masaO }}>
              <motion.div className="kadraj kadraj--masa" style={{ scale: masaS }}>
                <img src="/gorsel/masa.webp" alt="" />
                <div className="kadraj__golge" />
                <div className="soru-karti">
                  <motion.div className="soru-karti__ic" style={{ rotateX: donus }}>
                    <div className="soru-karti__yuz"><b>{SORU}</b></div>
                    <div className="soru-karti__yuz soru-karti__yuz--arka"><b>{CEVAP}</b></div>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
        <motion.div className="kap giris__metin" style={sakin ? undefined : { opacity: metinO, y: metinY, visibility: metinG }}>
          <img src="/logo.png" alt="Mülakat Soruları" width={500} height={500} className="giris__logo" />
          <h1 className="baslik">Mülakatına hazır mısın?</h1>
          <p>Gerçek mülakat sorularını çalış, yapay zekâyla prova yap, eksiklerini odaya girmeden gör.</p>
          <div className="giris__dugmeler">
            <Link to="/sorular" className="btn-ana">Hemen başla</Link>
            <Link to="/mulakat-sim" className="btn-ikincil">Prova yap</Link>
          </div>
        </motion.div>

        {!sakin && (
          <>
            <Altyazi p={p} a={0.31} b={0.52}>Karşında üç kişi var. Söze onlar başlayacak.</Altyazi>
            <Altyazi p={p} a={0.57} b={0.72}>Soruyu oku, cevabını önce kendin ver.</Altyazi>
            <Altyazi p={p} a={0.78} b={0.97}>Sonra kartı çevir, karşılaştır.</Altyazi>
            <motion.div className="giris__kapat" style={{ opacity: kapat }} />
          </>
        )}
      </div>
    </section>
  )
}
