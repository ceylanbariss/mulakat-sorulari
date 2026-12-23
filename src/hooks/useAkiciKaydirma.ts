import { useEffect } from 'react'
import Lenis from 'lenis'

/** Fare tekerleğiyle kaydırmayı yumuşatır. Dokunmatikte ve azaltılmış harekette tarayıcının kendi kaydırması kalır. */
export function useAkiciKaydirma() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches) return
    const lenis = new Lenis({ lerp: 0.11, autoRaf: true, anchors: true, allowNestedScroll: true })
    return () => lenis.destroy()
  }, [])
}
