import { useRef } from 'react'
import { Foto } from '../gorsel/Foto'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'

type Parca = { m: string; not?: string }
const KONUSMA: { kim: string; sen?: boolean; parcalar: Parca[] }[] = [
  { kim: 'Mülakatçı', parcalar: [{ m: 'Ekipte anlaşamadığın birini anlat. Ne yaptın?' }] },
  {
    kim: 'Sen', sen: true, parcalar: [
      { m: 'Staj yaptığım yerde bir arkadaşla teslim tarihi konusunda ters düştük.' },
      { m: 'Biraz tartıştık ama sonra bir şekilde çözüldü.', not: 'Çözümü sen anlatmalısın. “Bir şekilde” yerine attığın adımı söyle.' },
    ],
  },
  { kim: 'Mülakatçı', parcalar: [{ m: 'Peki o çözümde senin payın neydi?' }] },
  {
    kim: 'Sen', sen: true, parcalar: [
      { m: 'İşi iki parçaya böldüm, önce müşterinin beklediği kısmı teslim ettik.', not: 'İyi. Somut bir adım ve sonucu var.' },
    ],
  },
]
const PARCALAR = KONUSMA.flatMap(k => k.parcalar)
const TOPLAM = PARCALAR.reduce((n, p) => n + p.m.split(' ').length, 0)
/** Parçanın ilk kelimesinin bütün konuşmadaki sırası */
const BAS = new Map(PARCALAR.map((p, i) => [p, PARCALAR.slice(0, i).reduce((n, x) => n + x.m.split(' ').length, 0)]))

function Kelime({ p, i, children }: { p: MotionValue<number>; i: number; children: string }) {
  const a = (i / TOPLAM) * 0.92
  const opacity = useTransform(p, [a, a + 0.035], [0.32, 1])
  return <motion.span style={{ opacity }}>{children} </motion.span>
}

function Not({ p, i, iyi, children }: { p: MotionValue<number>; i: number; iyi: boolean; children: string }) {
  const a = (i / TOPLAM) * 0.92
  const opacity = useTransform(p, [a, a + 0.05], [0, 1])
  const x = useTransform(p, [a, a + 0.05], [-14, 0])
  return <motion.p className="prova__not" data-iyi={iyi} style={{ opacity, x }}>{children}</motion.p>
}

export function Prova() {
  const ref = useRef<HTMLDivElement>(null)
  const sakin = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.6'] })

  return (
    <section className="prova dark" data-koyu-bolum>
      <div className="prova__arka"><div className="prova__foto"><Foto ad="prova" /></div></div>
      <div className="kap prova__ic">
        <div className="prova__sol">
          <h2 className="baslik bolum-basligi">Önce yapay zekâyla prova et.</h2>
          <p>CV'ni ve başvurduğun ilanı yükle. Sorular sana göre gelsin, bitince nerede zayıf kaldığını cümle cümle gör.</p>
          <Link to="/mulakat-sim" className="btn-ana">Provaya başla</Link>
        </div>
        <div ref={ref} className="prova__konusma">
          {KONUSMA.map((k, ki) => (
            <div key={ki} className="prova__soz" data-sen={k.sen}>
              <span className="prova__kim">{k.kim}</span>
              {k.parcalar.map((par, pi) => {
                const kelimeler = par.m.split(' ')
                const bas = BAS.get(par) ?? 0
                return (
                  <div key={pi}>
                    <p className={par.not ? 'prova__cumle prova__cumle--isaretli' : 'prova__cumle'}>
                      {sakin ? par.m : kelimeler.map((w, wi) => <Kelime key={wi} p={p} i={bas + wi}>{w}</Kelime>)}
                    </p>
                    {par.not && (sakin
                      ? <p className="prova__not" data-iyi={par.not.startsWith('İyi')}>{par.not}</p>
                      : <Not p={p} i={bas + kelimeler.length} iyi={par.not.startsWith('İyi')}>{par.not}</Not>)}
                  </div>
                )
              })}
            </div>
          ))}
          <p className="prova__ornek">Örnek bir provadan. Değerlendirme notları görüşme bitince gelir.</p>
        </div>
      </div>
    </section>
  )
}
