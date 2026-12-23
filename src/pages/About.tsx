import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

const MODULLER = [
  { to: '/sorular', ad: 'Soru bankası', not: 'IT/Bilişim, Yapay Zeka, Kamu, Banka ve İK alanlarında, sektörde çalışanlarla derlenen sorular.' },
  { to: '/mulakat-sim', ad: 'AI mülakat', not: "CV'ni ve iş ilanını yükle, yapay zekâyla mülakat yap, ayrıntılı performans raporunu al." },
  { to: '/cv-olustur', ad: 'CV oluşturucu', not: 'Sıfırdan CV hazırla ya da ilana göre düzenlet. ATS uyumunu anlık takip et.' },
  { to: '/it-kariyer-testi', ad: 'IT kariyer testi', not: 'Yirmi soruda hangi IT alanının sana uyduğunu öğren.' },
  { to: '/istatistikler', ad: 'Performans koçu', not: 'Geçmiş çalışmalarına bak, zayıf konularını gör, haftalık hedef al.' },
  { to: '/haberler', ad: 'Haberler', not: 'Mülakat tüyoları, sektörden gelişmeler ve sitedeki yenilikler.' },
]

export function About() {
  return (
    <div className="sayfa" style={{ paddingBottom: 0 }}>
      <Helmet>
        <title>Hakkımızda | Mülakat Soruları</title>
        <link rel="canonical" href="https://mulakatsorulari.com.tr/hakkimizda" />
      </Helmet>
      <div className="kap">
        <h1 className="baslik" style={{ fontSize: 'clamp(44px, 7.6vw, 116px)', maxWidth: '9.5em' }}>Kimse mülakata yalnız hazırlanmasın diye.</h1>
        <div className="hakkinda__metin">
          <p>Mülakat süreçleri çoğu zaman adayı yalnız bırakır. Kaynaklar dağınık, sorular belirsiz, geri bildirim yetersizdir. Biz bu dengesizliği kırmak için yola çıktık.</p>
          <p>Güncel bir soru havuzu, yapay zekâyla yapılan provalar ve sana özel bir performans analizi sunuyoruz. Amacımız tek: seni o mülakata gerçekten hazır götürmek.</p>
        </div>
      </div>
      <section className="hazirlik">
        <div className="kap">
          <h2 className="baslik bolum-basligi">Sitede neler var</h2>
          <ul>
            {MODULLER.map(m => (
              <li key={m.to}><Link to={m.to}><strong className="baslik">{m.ad}</strong><span>{m.not}</span></Link></li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
