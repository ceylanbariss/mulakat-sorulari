import { Link } from 'react-router-dom'

const ISLER = [
  { to: '/cv-olustur', ad: 'CV hazırla', not: 'Sıfırdan yaz ya da ilana göre düzenlet. ATS uyumunu yazarken gör.' },
  { to: '/it-kariyer-testi', ad: 'Alanını bul', not: 'Kariyer testiyle hangi IT alanının sana yakın olduğunu öğren.' },
  { to: '/istatistikler', ad: 'Eksiğini gör', not: 'Çözdüğün sorulardan zayıf konuların ve haftalık hedefin çıksın.' },
]

export function Hazirlik() {
  return (
    <section className="hazirlik">
      <div className="kap">
        <h2 className="baslik bolum-basligi">Odaya girmeden önce</h2>
        <ul>
          {ISLER.map(i => (
            <li key={i.to}>
              <Link to={i.to}>
                <strong className="baslik">{i.ad}</strong>
                <span>{i.not}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
