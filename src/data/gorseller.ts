/** Kategori kimliği → fotoğraf. Panelden yeni kategori eklenirse adına göre, olmazsa sandalye fotoğrafı gelir. */
const GORSELLER: Record<string, string> = { yazilim: 'bilisim', kamu: 'kamu', banka: 'banka', ik: 'ik' }

export function kategoriGorseli(id: string, ad = ''): string {
  if (GORSELLER[id]) return GORSELLER[id]
  return /yapay|zeka|\bai\b/i.test(`${id} ${ad}`) ? 'yapay-zeka' : 'sandalye'
}
