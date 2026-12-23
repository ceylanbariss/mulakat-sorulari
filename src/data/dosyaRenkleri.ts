/** Karton dosya renkleri. Hepsinin üstünde koyu mürekkep okunur. */
const RENKLER: Record<string, string> = {
  yazilim: '#8DBBE8',
  kamu: '#EE8264',
  banka: '#8CC79A',
  ik: '#F2AFC0',
}

export function dosyaRengi(id: string): string {
  return RENKLER[id] ?? '#F5B32E'
}
