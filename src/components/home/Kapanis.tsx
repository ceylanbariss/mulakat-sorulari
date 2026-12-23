import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

/** Site işaretinin büyük hâli: sarı nokta, yani sen, kaydırdıkça masaya oturur. */
export function Kapanis() {
  const ref = useRef<HTMLElement>(null)
  const sakin = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const cy = useTransform(p, [0.35, 0.95], [420, 196])
  return (
    <section ref={ref} className="kapanis">
      <div className="kap kapanis__ic">
        <div>
          <h2 className="baslik">Sıra sende.</h2>
          <p>İlk soruyu görmek için hesap açman gerekmiyor.</p>
          <Link to="/sorular" className="btn-koyu">Soruları aç</Link>
        </div>
        <svg viewBox="0 0 320 250" aria-hidden="true">
          <g fill="#102B2A">
            <circle cx="60" cy="40" r="34" /><circle cx="160" cy="40" r="34" /><circle cx="260" cy="40" r="34" />
            <rect x="8" y="100" width="304" height="40" rx="6" />
          </g>
          <motion.circle cx="160" r="42" fill="#FBFCFB" cy={sakin ? 196 : cy} />
        </svg>
      </div>
    </section>
  )
}
