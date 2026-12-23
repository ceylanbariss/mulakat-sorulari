import { useSyncExternalStore } from 'react'

export function useMedya(sorgu: string): boolean {
  return useSyncExternalStore(
    bildir => {
      const m = matchMedia(sorgu)
      m.addEventListener('change', bildir)
      return () => m.removeEventListener('change', bildir)
    },
    () => matchMedia(sorgu).matches,
  )
}
