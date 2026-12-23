import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Foto } from '../gorsel/Foto'

export function Kapanis() {
  const ref = useRef<HTMLElement>(null)
  const sakin = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const scale = useTransform(p, [0, 1], [1.2, 1])
  return (
    <section ref={ref} className="kapanis dark" data-koyu-bolum>
      <motion.div className="kapanis__foto" style={sakin ? undefined : { scale }}><Foto ad="sandalye" /></motion.div>
      <div className="kap kapanis__ic">
        <h2 className="baslik">O sandalye senin.</h2>
        <p>İlk soruyu görmek için hesap açman gerekmiyor.</p>
        <div className="giris__dugmeler">
          <Link to="/sorular" className="btn-ana">Hemen başla</Link>
          <Link to="/giris" className="btn-ikincil">Ücretsiz kayıt ol</Link>
        </div>
      </div>
    </section>
  )
}
