import { Link } from 'react-router-dom'
import type { CSSProperties } from 'react'
import { dosyaRengi } from '../../data/dosyaRenkleri'
import { getQuestionsByCategory } from '../../data/questions'
import type { CategoryDoc } from '../../hooks/useCategories'

/** Kaydırdıkça üst üste binen dosyalar. Sekmeler açıkta kalır. */
export function DosyaYigini({ kategoriler }: { kategoriler: CategoryDoc[] }) {
  return (
    <section className="yigin" aria-label="Soru dosyaları" style={{ '--adet': kategoriler.length } as CSSProperties}>
      <div className="kap">
        {kategoriler.map((k, i) => {
          const ornekler = getQuestionsByCategory(k.id).slice(0, 3)
          return (
            <article key={k.id} className="yigin__dosya" style={{ '--i': i, '--dosya': dosyaRengi(k.id) } as CSSProperties}>
              <div className="yigin__sekme">{k.label}</div>
              <div className="yigin__govde">
                <div className="yigin__sol">
                  <h2 className="baslik">{k.label}</h2>
                  <p>{k.description}</p>
                  <Link to={`/sorular/${k.id}`} className="yigin__ac">
                    {(k.count ?? 0) > 0 ? `${(k.count ?? 0).toLocaleString('tr-TR')} soruyu aç` : 'Dosyayı aç'}
                  </Link>
                </div>
                {ornekler.length > 0 && (
                  <ul className="yigin__ornek">
                    {ornekler.map(s => <li key={s.id}>{s.question}</li>)}
                  </ul>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
