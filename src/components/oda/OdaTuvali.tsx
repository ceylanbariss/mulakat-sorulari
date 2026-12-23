import { useEffect, useRef, useState } from 'react'
import type { MotionValue } from 'framer-motion'
import type { Oda, OdaIcerik } from './sahne'

interface Props {
  icerik: OdaIcerik
  /** Kaydırma ilerlemesi ya da sabit bir an */
  ilerleme: MotionValue<number> | number
  className?: string
}

/** Mülakat odası. three.js ayrı paket olarak, sayfa açıldıktan sonra yüklenir. */
export function OdaTuvali({ icerik, ilerleme, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [hazir, setHazir] = useState(false)
  const anahtar = JSON.stringify(icerik)

  useEffect(() => {
    const tuval = ref.current
    if (!tuval) return
    let iptal = false
    let temizle = () => {}

    Promise.all([
      import('./sahne'),
      document.fonts.load('620 100px "Mona Sans Variable"', 'ığşİ a').catch(() => null),
    ]).then(([{ odaKur }]) => {
      if (iptal) return
      let oda: Oda
      try { oda = odaKur(tuval, JSON.parse(anahtar)) } catch { return } // WebGL yoksa düz zemin kalır
      oda.ayarla(typeof ilerleme === 'number' ? ilerleme : ilerleme.get())
      const birak = typeof ilerleme === 'number' ? () => {} : ilerleme.on('change', oda.ayarla)
      const boyut = new ResizeObserver(oda.boyutla)
      boyut.observe(tuval)
      const gorunur = new IntersectionObserver(([g]) => oda.calistir(g.isIntersecting))
      gorunur.observe(tuval)
      const fare = (e: PointerEvent) => {
        if (e.pointerType === 'mouse') oda.bak((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * -2)
      }
      const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!sakin) window.addEventListener('pointermove', fare, { passive: true })
      setHazir(true)
      temizle = () => {
        birak(); boyut.disconnect(); gorunur.disconnect()
        window.removeEventListener('pointermove', fare)
        oda.kapat()
      }
    }).catch(() => {})

    return () => { iptal = true; temizle() }
  }, [anahtar, ilerleme])

  return <canvas key={anahtar} ref={ref} aria-hidden="true" className={className} style={{ opacity: hazir ? 1 : 0, transition: 'opacity .8s ease' }} />
}
