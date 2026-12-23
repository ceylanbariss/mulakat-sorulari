import type { ReactNode } from 'react'
import { Foto } from './Foto'

interface Props {
  gorsel: string
  baslik: string
  aciklama?: string
  ust?: ReactNode
  children?: ReactNode
}

/** Bütün iç sayfaların ortak başlığı: solda düz lacivert üstünde yazı, sağda fotoğraf. */
export function SayfaBasi({ gorsel, baslik, aciklama, ust, children }: Props) {
  return (
    <header className="sayfa-basi dark" data-koyu-bolum>
      <Foto ad={gorsel} className={/^(oda|oturma|masa)$/.test(gorsel) ? 'sayfa-basi__foto sayfa-basi__foto--orta' : 'sayfa-basi__foto'} sizes="(min-width: 860px) 70vw, 100vw" oncelikli />
      <div className="kap sayfa-basi__ic">
        {ust}
        <h1 className="baslik">{baslik}</h1>
        {aciklama && <p>{aciklama}</p>}
        {children}
      </div>
    </header>
  )
}
