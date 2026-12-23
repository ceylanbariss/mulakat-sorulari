import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SayfaBasi } from '../../components/gorsel/SayfaBasi'
import { X, Compass } from 'lucide-react'
import { IKON_MAP } from './ikon-map'
import { IT_ALANLARI, type ITAlani } from './it-kariyer-data'
import { useAppStore } from '../../store/useAppStore'
import './it-kariyer-testi.css'

function AlanModal({ alan, onClose, onStart }: { alan: ITAlani; onClose: () => void; onStart: () => void }) {
  const theme = useAppStore(s => s.theme)
  const d = theme === 'dark'
  const RENK = d ? 'var(--vurgu)' : '#2F58D6'
  const IconComp = IKON_MAP[alan.ikon]

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.55)',
        backdropFilter: 'none', WebkitBackdropFilter: 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        className="kt-card"
        style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem', borderRadius: '16px', position: 'relative' }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '1.25rem', right: '1.25rem',
            width: '32px', height: '32px', borderRadius: '50%',
            border: d ? '1px solid rgba(255,255,255,0.15)' : '1px solid rgba(0,0,0,0.1)',
            background: d ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: d ? '#9AA8C0' : '#5B6880',
          }}
        >
          <X size={16} />
        </button>

        {/* Two-column body */}
        <div className="kt-modal-body">
          {/* Left */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '1rem' }}>
              <div style={{
                width: '52px', height: '52px', borderRadius: '12px',
                background: `color-mix(in srgb, ${RENK} 13%, transparent)`, flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {IconComp && <IconComp size={26} color={RENK} strokeWidth={1.8} />}
              </div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: d ? '#EDF1F8' : '#0B1226', lineHeight: 1.2, margin: 0 }}>
                {alan.ad}
              </h2>
            </div>

            <p style={{ fontSize: '16px', color: d ? '#9AA8C0' : '#46536C', lineHeight: 1.65, marginBottom: '1rem' }}>
              {alan.aciklamaDetay}
            </p>

            <div style={{
              background: d ? 'rgba(59,107,246,0.12)' : 'rgba(59,107,246,0.06)',
              border: `1px solid ${d ? 'rgba(59,107,246,0.25)' : 'rgba(59,107,246,0.15)'}`,
              borderRadius: '12px', padding: '12px 14px',
              fontSize: '15px', color: d ? 'var(--vurgu)' : 'var(--vurgu)',
              lineHeight: 1.65, marginBottom: '1.25rem',
              display: 'flex', gap: '8px', alignItems: 'flex-start',
            }}>
              <span style={{ flexShrink: 0 }}></span>
              <span>{alan.idealKisi}</span>
            </div>

            <p style={{ fontSize: '15px', fontWeight: 600, color: d ? '#DEE5F1' : '#26324F', marginBottom: '10px' }}>
              Kimler İçin Uygun?
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {alan.kimlerIcin.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '18px', height: '18px', borderRadius: '10px',
                    background: `color-mix(in srgb, ${RENK} 9%, transparent)`, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path d="M1 3.5L3.8 6.5L9 1" stroke={RENK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <span style={{ fontSize: '15px', color: d ? '#C9D3E4' : '#26324F' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right */}
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ fontSize: '15px', fontWeight: 600, color: d ? '#DEE5F1' : '#26324F', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>⚙️</span> Kullanılan Teknolojiler
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {alan.teknolojiler.map((tag, i) => (
                  <span key={i} style={{
                    padding: '3px 10px', borderRadius: '10px', fontSize: '14px', fontWeight: 500,
                    background: d ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)',
                    border: d ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.08)',
                    color: d ? '#C9D3E4' : '#46536C',
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p style={{ fontSize: '15px', fontWeight: 600, color: d ? '#DEE5F1' : '#26324F', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>📊</span> Kariyer Örnekleri
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                {alan.unvanlar.map((unvan, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: RENK, flexShrink: 0 }} />
                    <span style={{ fontSize: '15px', color: d ? '#C9D3E4' : '#46536C' }}>{unvan}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Neler Ölçüyoruz */}
        <div style={{
          background: d ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.025)',
          border: d ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(0,0,0,0.07)',
          borderRadius: '12px', padding: '14px 16px', marginBottom: '1.5rem',
        }}>
          <p style={{ fontSize: '15px', fontWeight: 600, color: d ? '#DEE5F1' : '#26324F', marginBottom: '7px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>📈</span> Bu Testte Neler Ölçüyoruz?
          </p>
          <p style={{ fontSize: '15px', color: d ? '#9AA8C0' : '#46536C', lineHeight: 1.65, margin: 0 }}>
            {alan.neOlcuyoruz}
          </p>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              padding: '11px 18px', borderRadius: '12px', fontSize: '16px', fontWeight: 600,
              border: d ? '1px solid rgba(255,255,255,0.15)' : '1px solid rgba(0,0,0,0.15)',
              background: 'transparent', cursor: 'pointer',
              color: d ? '#9AA8C0' : '#46536C',
              display: 'flex', alignItems: 'center', gap: '7px',
            }}
          >
            <Compass size={15} /> Diğer Alanlara Göz At
          </button>
          <button
            onClick={onStart}
            style={{
              padding: '11px 22px', borderRadius: '12px', fontSize: '16px', fontWeight: 700,
              background: '#3B6BF6',
              color: 'white', border: 'none', cursor: 'pointer',
              boxShadow: 'none',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}
          >
            Teste Başla
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ITKariyerTesti() {
  const navigate = useNavigate()
  const theme = useAppStore(s => s.theme)
  const d = theme === 'dark'
  const [modalAlan, setModalAlan] = useState<ITAlani | null>(null)

  const infoCards = [
    {
      title: 'Ne Kazanacaksın?',
      text: 'Sana en uygun 1-3 IT alanını, güçlü yönlerin ve gelişim alanlarınla birlikte öğreneceksin.',
    },
    {
      title: 'Nasıl Cevaplamalısın?',
      text: 'Doğru ya da yanlış cevap yoktur. Seni en iyi yansıtan seçeneği işaretlemen yeterlidir.',
    },
    {
      title: 'Gizlilik',
      text: 'Cevapların sadece anlık analiz için kullanılır, hiçbir şekilde saklanmaz veya paylaşılmaz.',
    },
  ]

  return (
    <div className="ic-sayfa">
      <SayfaBasi gorsel="bilisim" baslik="Hangi IT alanı sana göre?" aciklama="20 soru, yaklaşık 5 dakika. Cevapların kaydedilmez.">
        <button className="btn-ana" onClick={() => navigate('/it-kariyer-testi/quiz')}>Teste başla</button>
      </SayfaBasi>
      {modalAlan && (
        <AlanModal
          alan={modalAlan}
          onClose={() => setModalAlan(null)}
          onStart={() => navigate('/it-kariyer-testi/quiz')}
        />
      )}

      <div style={{ maxWidth: 1320, width: '100%', margin: '0 auto' }} className="kap ic-govde">

        {/* Info cards */}
        <div className="kt-grid-3" style={{ marginBottom: '1.25rem' }}>
          {infoCards.map((card, i) => {
            return (
              <div key={i} className="kt-card" style={{ padding: '20px' }}>
                                <p style={{ fontSize: '16px', fontWeight: 700, color: d ? '#EDF1F8' : '#0B1226', marginBottom: '6px' }}>
                  {card.title}
                </p>
                <p style={{ fontSize: '15px', color: d ? '#9AA8C0' : '#5B6880', lineHeight: 1.65, margin: 0 }}>
                  {card.text}
                </p>
              </div>
            )
          })}
        </div>

        {/* Area cards grid */}
        <div className="kt-grid-4" style={{ marginBottom: '2.5rem' }}>
          {IT_ALANLARI.map(alan => {
            const IconComp = IKON_MAP[alan.ikon]
            return (
              <div key={alan.id} className="kt-area-card">
                <div style={{
                  marginBottom: '14px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {IconComp && <IconComp size={28} strokeWidth={1.8} />}
                </div>
                <p style={{ fontSize: '16px', fontWeight: 700, color: d ? '#EDF1F8' : '#0B1226', marginBottom: '4px', lineHeight: 1.3 }}>
                  {alan.ad}
                </p>
                <p style={{ fontSize: '15px', color: d ? '#9AA8C0' : '#5B6880', lineHeight: 1.55, margin: 0 }}>
                  {alan.aciklama}
                </p>
                <button className="kt-info-btn" onClick={() => setModalAlan(alan)}>
                  i
                </button>
              </div>
            )
          })}
        </div>

        <div>
          <button className="btn-ana" onClick={() => navigate('/it-kariyer-testi/quiz')}>Teste başla</button>
        </div>

      </div>
    </div>
  )
}
