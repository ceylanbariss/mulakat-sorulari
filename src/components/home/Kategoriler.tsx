import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Foto } from '../gorsel/Foto'
import { kategoriGorseli } from '../../data/gorseller'
import { getQuestionsByCategory } from '../../data/questions'
import type { CategoryDoc } from '../../hooks/useCategories'

const say = (n: number) => n.toLocaleString('tr-TR')

function Panel({ k, i, son }: { k: CategoryDoc; i: number; son: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const sakin = useReducedMotion()
  const { scrollYProgress: gelis } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const { scrollYProgress: gidis } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const fotoS = useTransform(gelis, [0, 1], [1.18, 1])
  const olcek = useTransform(gidis, [0, 1], [1, son ? 1 : 0.94])
  const ornekler = getQuestionsByCategory(k.id).slice(0, 2)

  return (
    <div ref={ref} className="kat__yuva" style={{ top: `calc(84px + ${i * 12}px)` }}>
      <motion.div style={sakin ? undefined : { scale: olcek, transformOrigin: '50% 0%' }}>
        <Link to={`/sorular/${k.id}`} className="kat dark">
          <motion.div className="kat__foto" style={sakin ? undefined : { scale: fotoS }}>
            <Foto ad={kategoriGorseli(k.id, k.label)} sizes="(min-width: 1320px) 1224px, 100vw" />
          </motion.div>
          <div className="kat__ic">
            <h3 className="baslik">{k.label}</h3>
            <p>{k.description}</p>
            {ornekler.length > 0 && <ul>{ornekler.map(s => <li key={s.id}>{s.question}</li>)}</ul>}
            <span className="btn-ana">{(k.count ?? 0) > 0 ? `${say(k.count ?? 0)} soruya başla` : 'Sorulara başla'}</span>
          </div>
        </Link>
      </motion.div>
    </div>
  )
}

export function Kategoriler({ kategoriler, toplam }: { kategoriler: CategoryDoc[]; toplam: number }) {
  return (
    <section className="katlar">
      <div className="kap">
        <div className="bolum-basi">
          <h2 className="baslik">Hangi alanda hazırlanıyorsun?</h2>
          <p>{toplam > 500 ? `${kategoriler.length} kategoride ${say(toplam)} soru seni bekliyor.` : 'Başvurduğun alanı seç, sorulara başla.'}</p>
        </div>
        {kategoriler.map((k, i) => <Panel key={k.id} k={k} i={i} son={i === kategoriler.length - 1} />)}
      </div>
    </section>
  )
}
