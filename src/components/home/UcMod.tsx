import { useState } from 'react'
import { allQuestions } from '../../data/questions'

const MODLAR = [
  { id: 'kart', ad: 'Flash Card', not: 'Hızlı tekrar için. Soruyu gör, kartı çevir.' },
  { id: 'quiz', ad: 'Quiz', not: 'Dört şık, tek doğru. Yanlışların kaydedilir.' },
  { id: 'yazili', ad: 'Yazılı Cevap', not: 'Kendi cümlenle yaz, örnek cevapla yan yana koy.' },
] as const

const SORU = allQuestions.find(q => q.id === 'y2')!

function Kart() {
  const [acik, setAcik] = useState(false)
  return (
    <button type="button" className="dene__kart" data-acik={acik} onClick={() => setAcik(a => !a)} aria-label={acik ? 'Soruya dön' : 'Kartı çevir'}>
      <span className="dene__yuz" aria-hidden={acik}><b>{SORU.question}</b><i>Kartı çevir</i></span>
      <span className="dene__yuz dene__yuz--arka" aria-hidden={!acik}><em>{SORU.answer}</em><i>Soruya dön</i></span>
    </button>
  )
}

function Quiz() {
  const [secim, setSecim] = useState<string | null>(null)
  return (
    <div className="dene__kagit">
      <b>{SORU.question}</b>
      <div className="dene__siklar">
        {SORU.options!.map(o => (
          <button key={o.label} type="button" onClick={() => setSecim(o.label)}
            data-durum={secim ? (o.correct ? 'dogru' : secim === o.label ? 'yanlis' : 'pasif') : undefined}>
            <span>{o.label}</span>{o.text}
          </button>
        ))}
      </div>
      <p role="status">{secim ? (SORU.options!.find(o => o.label === secim)!.correct ? 'Doğru bildin.' : 'Yanlış. Doğru şık yeşil olan.') : 'Bir şık seç.'}</p>
    </div>
  )
}

function Yazili() {
  const [metin, setMetin] = useState('')
  const [bitti, setBitti] = useState(false)
  return (
    <div className="dene__kagit">
      <b>{SORU.question}</b>
      <textarea value={metin} onChange={e => setMetin(e.target.value)} placeholder="Cevabını buraya yaz" aria-label="Cevabın" rows={bitti ? 3 : 5} />
      {bitti
        ? <div className="dene__ornek"><strong>Örnek cevap</strong><span>{SORU.answer}</span></div>
        : <button type="button" className="btn-ana" disabled={!metin.trim()} onClick={() => setBitti(true)}>Karşılaştır</button>}
    </div>
  )
}

export function UcMod() {
  const [mod, setMod] = useState<(typeof MODLAR)[number]['id']>('kart')
  return (
    <section id="nasil-calisir" className="dene">
      <div className="kap dene__ic">
        <div>
          <h2 className="baslik bolum-basligi">Aynı soruya üç yoldan çalış.</h2>
          <div className="dene__modlar" role="tablist" aria-label="Çalışma biçimi">
            {MODLAR.map(m => (
              <button key={m.id} type="button" role="tab" id={`mod-${m.id}`} aria-controls="mod-alani" aria-selected={mod === m.id} onClick={() => setMod(m.id)}>
                <strong>{m.ad}</strong>
                <span>{m.not}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="dene__alan" id="mod-alani" role="tabpanel" aria-labelledby={`mod-${mod}`}>
          {mod === 'kart' && <Kart />}
          {mod === 'quiz' && <Quiz />}
          {mod === 'yazili' && <Yazili />}
        </div>
      </div>
    </section>
  )
}
