import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2, AlertTriangle, TrendingUp, TrendingDown, Lightbulb,
  Save, X, RotateCcw, FileEdit, Tag, ChevronRight, Cpu, Users, Zap,
} from 'lucide-react'
import { useMulakatStore } from '../../store/useMulakatStore'
import { useCvStore } from '../../store/useCvStore'

interface AtsDetay {
  beceriPuani: number
  deneyimPuani: number
  egitimPuani: number
  eslesenTeknikBeceriler: string[]
  eslesenYumusakBeceriler: string[]
  stratejikBeklenenKelimeler: string[]
}

interface CvAnaliz {
  pozisyonUyumPuani: number
  eksikAnahtarKelimeler: string[]
  gelistirilmesiGerekenBolumler: Array<{ bolum: string; oneri: string }>
  gucluUyumlar: string[]
  atsDetay?: AtsDetay
}

interface IngilizceYetkinligi {
  puan: number
  dilbilgisi: number
  kelimeBilgisi: number
  akicilik: number
  yorum: string
}

interface AnalysisData {
  genelPuan: number
  ozet: string
  gucluYonler: Array<{ baslik: string; aciklama: string }>
  gelisimAlanlari: Array<{ baslik: string; aciklama: string; oncelik: 'yüksek' | 'orta' | 'düşük' }>
  kendiniIfadeEtme: { puan: number; yorum: string }
  teknikYetkinlik: { puan: number; yorum: string }
  ingilizceYetkinligi?: IngilizceYetkinligi
  eleyebilecekNoktalar: string[]
  avantajliNoktalar: string[]
  tavsiye: string
  cvAnaliz?: CvAnaliz
}

interface Props {
  analysis: AnalysisData
  d: boolean
  saving?: boolean
  onSave?: () => void
  onExit: () => void
}

function CircularScore({ score, d }: { score: number; d: boolean }) {
  const r = 54
  const circumference = 2 * Math.PI * r
  const offset = circumference - (score / 100) * circumference

  const color =
    score >= 75 ? 'var(--iyi)' :
    score >= 50 ? 'var(--orta)' :
    'var(--kotu)'

  return (
    <div style={{ position: 'relative', width: 140, height: 140, flexShrink: 0 }}>
      <svg width={140} height={140} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={70} cy={70} r={r} fill="none" stroke={d ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)'} strokeWidth={10} />
        <circle
          cx={70} cy={70} r={r} fill="none"
          stroke={color} strokeWidth={10}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: 34, fontWeight: 680, color, lineHeight: 1 }}>{score}</span>
        <span style={{ fontSize: 14, color: d ? 'var(--muted)' : 'var(--muted)', marginTop: 2 }}>/ 100</span>
      </div>
    </div>
  )
}

function MiniBar({ label, score, yorum, d }: { label: string; score: number; yorum: string; d: boolean }) {
  const color = score >= 7.5 ? 'var(--iyi)' : score >= 5 ? 'var(--orta)' : 'var(--kotu)'
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: d ? 'rgba(226,232,240,0.85)' : '#26324F' }}>{label}</span>
        <span style={{ fontSize: 15, fontWeight: 700, color }}>{score} <span style={{ fontSize: 13, fontWeight: 400, color: d ? 'var(--muted)' : 'var(--muted)' }}>/ 10</span></span>
      </div>
      <div style={{ height: 6, borderRadius: 99, background: d ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${score * 10}%`, background: color, borderRadius: 99, transition: 'width 1s ease' }} />
      </div>
      <p style={{ fontSize: 14, color: d ? 'var(--muted)' : 'var(--muted)', marginTop: 4, lineHeight: 1.5 }}>{yorum}</p>
    </div>
  )
}

const PRIORITY_STYLES: Record<string, { bg: string; border: string; label: string; color: string }> = {
  'yüksek': { bg: 'rgba(200,69,47,0.08)', border: 'rgba(200,69,47,0.25)', label: 'Yüksek', color: 'var(--kotu)' },
  'orta': { bg: 'rgba(208,138,14,0.08)', border: 'rgba(208,138,14,0.25)', label: 'Orta', color: 'var(--orta)' },
  'düşük': { bg: 'rgba(76,143,63,0.08)', border: 'rgba(76,143,63,0.2)', label: 'Düşük', color: 'var(--iyi)' },
}

function AtsScorePanel({ cvAnaliz, d, text, muted }: {
  cvAnaliz: CvAnaliz
  d: boolean
  text: string
  muted: string
}) {
  const [animate, setAnimate] = useState(false)
  const [count, setCount] = useState(0)
  const rafRef = useRef<number | null>(null)

  const score = cvAnaliz.pozisyonUyumPuani
  const color = score >= 75 ? 'var(--iyi)' : score >= 50 ? 'var(--orta)' : 'var(--kotu)'
  const glowColor = score >= 75 ? 'rgba(76,143,63,0.4)' : score >= 50 ? 'rgba(208,138,14,0.4)' : 'rgba(200,69,47,0.4)'

  const r = 62
  const circ = 2 * Math.PI * r
  const offset = animate ? circ - (score / 100) * circ : circ

  const ats = cvAnaliz.atsDetay
  const subBars = [
    { label: 'Beceri', value: ats?.beceriPuani ?? 0 },
    { label: 'Deneyim', value: ats?.deneyimPuani ?? 0 },
    { label: 'Eğitim', value: ats?.egitimPuani ?? 0 },
  ]

  useEffect(() => {
    const t = setTimeout(() => setAnimate(true), 100)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!animate) return
    const duration = 1500
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.round(eased * score))
      if (p < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [animate, score])

  const borderStyle = d ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.08)'
  const sectionDivider = d ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'

  return (
    <div style={{
      borderRadius: 16,
      background: d ? 'rgba(7,12,29,0.7)' : 'rgba(255,255,255,0.95)',
      border: borderStyle,
      overflow: 'hidden',
      backdropFilter: 'none',
    }}>
      {/* Panel header */}
      <div style={{
        padding: '13px 20px',
        background: d ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.02)',
        borderBottom: `1px solid ${sectionDivider}`,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 7, height: 7, borderRadius: '50%',
          background: color,
          boxShadow: `0 0 10px ${glowColor}, 0 0 20px ${glowColor}`,
        }} />
        <span style={{
          fontSize: 12, fontWeight: 680, letterSpacing: 'normal',
          color: muted, textTransform: 'none',
        }}>
          ATS Raporu
        </span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            padding: '3px 10px', borderRadius: 99,
            background: score >= 75
              ? 'rgba(76,143,63,0.12)'
              : score >= 50 ? 'rgba(208,138,14,0.12)' : 'rgba(200,69,47,0.12)',
            border: `1px solid color-mix(in srgb, ${color} 25%, transparent)`,
            fontSize: 12, fontWeight: 700, color,
          }}>
            {score >= 75 ? 'Yüksek Uyum' : score >= 50 ? 'Orta Uyum' : 'Düşük Uyum'}
          </div>
        </div>
      </div>

      {/* Score + sub-bars */}
      <div style={{
        padding: '28px 24px 24px',
        display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap',
        borderBottom: `1px solid ${sectionDivider}`,
      }}>
        {/* Circular score */}
        <div style={{ position: 'relative', width: 154, height: 154, flexShrink: 0 }}>
          <svg width={154} height={154} style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
            <defs>
              <filter id="ats-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Track ring */}
            <circle cx={77} cy={77} r={r} fill="none"
              stroke={d ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'}
              strokeWidth={11} />
            {/* Progress ring */}
            <circle cx={77} cy={77} r={r} fill="none"
              stroke={color} strokeWidth={11}
              strokeDasharray={circ}
              strokeDashoffset={offset}
              strokeLinecap="round"
              filter="url(#ats-glow)"
              style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.22,1,0.36,1)' }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{
              fontSize: 44, fontWeight: 680, color, lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
              filter: animate ? `drop-shadow(0 0 12px ${glowColor})` : 'none',
              transition: 'filter 0.5s ease',
            }}>{count}</span>
            <span style={{ fontSize: 13, color: muted, marginTop: 4, fontWeight: 600, textAlign: 'center', lineHeight: 1.4 }}>
              Genel Uyum<br />Skoru
            </span>
          </div>
        </div>

        {/* Sub-score bars */}
        <div style={{ flex: 1, minWidth: 160 }}>
          {subBars.map((bar, i) => {
            const bc = bar.value >= 75 ? 'var(--iyi)' : bar.value >= 50 ? 'var(--orta)' : 'var(--kotu)'
            return (
              <div key={bar.label} style={{ marginBottom: i < 2 ? 16 : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 15, fontWeight: 600, color: text }}>{bar.label}</span>
                  <span style={{
                    fontSize: 15, fontWeight: 680, color: bc,
                    fontVariantNumeric: 'tabular-nums',
                  }}>{bar.value}</span>
                </div>
                <div style={{
                  height: 7, borderRadius: 99,
                  background: d ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)',
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: animate ? `${bar.value}%` : '0%',
                    background: bc,
                    borderRadius: 99,
                    boxShadow: animate ? `0 0 8px color-mix(in srgb, ${bc} 40%, transparent)` : 'none',
                    transition: `width 1.3s cubic-bezier(0.22,1,0.36,1) ${0.25 + i * 0.12}s, box-shadow 0.5s ease ${0.5 + i * 0.12}s`,
                  }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Keyword sections */}
      {ats && (
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Teknik beceriler */}
          {ats.eslesenTeknikBeceriler.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Cpu size={13} color="#8FB0FF" />
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--vurgu)', letterSpacing: 'normal' }}>
                  Teknik Beceri Eşleşmeleri
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {ats.eslesenTeknikBeceriler.map((kw, i) => (
                  <span
                    key={i}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      padding: '5px 11px', borderRadius: 99,
                      background: 'rgba(76,143,63,0.08)',
                      border: '1px solid rgba(76,143,63,0.22)',
                      color: 'var(--iyi)', fontSize: 14, fontWeight: 600,
                      opacity: animate ? 1 : 0,
                      transform: animate ? 'translateY(0)' : 'translateY(6px)',
                      transition: `opacity 0.35s ease ${0.6 + i * 0.05}s, transform 0.35s ease ${0.6 + i * 0.05}s`,
                    }}
                  >
                    <CheckCircle2 size={11} color="#93C97A" />
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Yumuşak beceriler */}
          {ats.eslesenYumusakBeceriler.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Users size={13} color="#8FB0FF" />
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--vurgu)', letterSpacing: 'normal' }}>
                  Yumuşak Beceri Eşleşmeleri
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {ats.eslesenYumusakBeceriler.map((kw, i) => (
                  <span
                    key={i}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      padding: '5px 11px', borderRadius: 99,
                      background: 'rgba(143,176,255,0.08)',
                      border: '1px solid rgba(143,176,255,0.22)',
                      color: 'var(--vurgu)', fontSize: 14, fontWeight: 600,
                      opacity: animate ? 1 : 0,
                      transform: animate ? 'translateY(0)' : 'translateY(6px)',
                      transition: `opacity 0.35s ease ${0.8 + i * 0.05}s, transform 0.35s ease ${0.8 + i * 0.05}s`,
                    }}
                  >
                    <CheckCircle2 size={11} color="#8FB0FF" />
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Stratejik beklenen kelimeler */}
          {ats.stratejikBeklenenKelimeler.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Zap size={13} color="#EE9A5B" />
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--orta)', letterSpacing: 'normal' }}>
                  Stratejik Olarak Beklenen Kelimeler
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {ats.stratejikBeklenenKelimeler.map((kw, i) => (
                  <span
                    key={i}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      padding: '5px 11px', borderRadius: 99,
                      background: 'rgba(217,112,43,0.08)',
                      border: '1px solid rgba(217,112,43,0.25)',
                      color: 'var(--orta)', fontSize: 14, fontWeight: 600,
                      opacity: animate ? 1 : 0,
                      transform: animate ? 'translateY(0)' : 'translateY(6px)',
                      transition: `opacity 0.35s ease ${1.0 + i * 0.06}s, transform 0.35s ease ${1.0 + i * 0.06}s`,
                    }}
                  >
                    <span style={{ fontSize: 15, lineHeight: 1, fontWeight: 680 }}>+</span>
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function AnalysisReport({ analysis, d, saving = false, onSave, onExit }: Props) {
  const [activeTab, setActiveTab] = useState<'ozet' | 'detay' | 'cv'>('ozet')
  const navigate = useNavigate()
  const { cvText, cvFileName, jobDescription } = useMulakatStore()
  const { setOriginalCV, setJobDescription } = useCvStore()

  const card = d ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.9)'
  const border = d ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.08)'
  const text = d ? 'rgba(226,232,240,0.9)' : '#0B1226'
  const muted = d ? 'var(--muted)' : 'var(--muted)'

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'var(--bg)',
      overflowY: 'auto',
      padding: '24px 16px 40px',
    }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 680, color: text, margin: 0 }}>Mülakat Analizi</h2>
            <p style={{ fontSize: 15, color: muted, marginTop: 4 }}>AI destekli performans değerlendirmesi</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {onSave && (
              <button
                onClick={onSave}
                disabled={saving}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '9px 18px', borderRadius: 12, border: 'none',
                  background: '#3B6BF6',
                  color: '#fff', fontSize: 15, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer',
                  opacity: saving ? 0.7 : 1,
                }}
              >
                <Save size={14} />
                {saving ? 'Kaydediliyor…' : 'Kaydet'}
              </button>
            )}
            {onSave && (
              <button
                onClick={onExit}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '9px 16px', borderRadius: 12,
                  border: d ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.1)',
                  background: 'transparent', color: muted, fontSize: 15, fontWeight: 600, cursor: 'pointer',
                }}
              >
                <RotateCcw size={14} /> Yeni Mülakat
              </button>
            )}
            <button
              onClick={onExit}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 38, height: 38, borderRadius: 10,
                border: d ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.09)',
                background: 'transparent', color: muted, cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Score + Summary */}
        <div style={{
          background: card, border, borderRadius: 16,
          padding: '24px', marginBottom: 16,
          display: 'flex', gap: 24, alignItems: 'center',
          flexWrap: 'wrap',
        }}>
          <CircularScore score={analysis.genelPuan} d={d} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <p style={{ fontSize: 16, color: text, lineHeight: 1.7, margin: 0 }}>{analysis.ozet}</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          {(['ozet', 'detay', 'cv'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '7px 18px', borderRadius: 10, fontSize: 15, fontWeight: 600,
                border: activeTab === tab ? 'none' : border,
                background: activeTab === tab
                  ? tab === 'cv'
                    ? '#3B6BF6'
                    : '#3B6BF6'
                  : 'transparent',
                color: activeTab === tab ? '#fff' : muted,
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 5,
              }}
            >
              {tab === 'cv' && <FileEdit size={13} />}
              {tab === 'ozet' ? 'Güçlü & Gelişim' : tab === 'detay' ? 'Detaylı Analiz' : 'CV Önerileri'}
            </button>
          ))}
        </div>

        {activeTab === 'ozet' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Güçlü Yönler */}
            <div style={{ background: card, border, borderRadius: 16, padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <TrendingUp size={16} color="#93C97A" />
                <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--iyi)' }}>Güçlü Yönler</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {analysis.gucluYonler.map((item, i) => (
                  <div key={i} style={{
                    padding: '12px 14px', borderRadius: 12,
                    background: 'rgba(76,143,63,0.07)', border: '1px solid rgba(76,143,63,0.18)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <CheckCircle2 size={13} color="#93C97A" />
                      <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--iyi)' }}>{item.baslik}</span>
                    </div>
                    <p style={{ fontSize: 15, color: muted, margin: 0, lineHeight: 1.6 }}>{item.aciklama}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Gelişim Alanları */}
            <div style={{ background: card, border, borderRadius: 16, padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <TrendingDown size={16} color="#EE9A5B" />
                <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--orta)' }}>Gelişim Alanları</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {analysis.gelisimAlanlari.map((item, i) => {
                  const style = PRIORITY_STYLES[item.oncelik] ?? PRIORITY_STYLES['orta']
                  return (
                    <div key={i} style={{
                      padding: '12px 14px', borderRadius: 12,
                      background: style.bg, border: `1px solid ${style.border}`,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 15, fontWeight: 700, color: style.color }}>{item.baslik}</span>
                        <span style={{
                          fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
                          background: style.bg, border: `1px solid ${style.border}`, color: style.color,
                        }}>{style.label}</span>
                      </div>
                      <p style={{ fontSize: 15, color: muted, margin: 0, lineHeight: 1.6 }}>{item.aciklama}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Tavsiye */}
            <div style={{
              padding: '16px 18px', borderRadius: 16,
              background: 'rgba(59,107,246,0.08)', border: '1px solid rgba(59,107,246,0.25)',
              display: 'flex', gap: 12, alignItems: 'flex-start',
            }}>
              <Lightbulb size={18} color="#8FB0FF" style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--vurgu)', margin: '0 0 4px' }}>En Kritik Tavsiye</p>
                <p style={{ fontSize: 16, color: text, margin: 0, lineHeight: 1.65 }}>{analysis.tavsiye}</p>
              </div>
            </div>

          </div>
        )}

        {activeTab === 'cv' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {!analysis.cvAnaliz ? (
              <div style={{
                padding: '32px', borderRadius: 16, textAlign: 'center',
                background: card, border,
                color: muted, fontSize: 16,
              }}>
                CV analizi bu oturumda mevcut değil.
              </div>
            ) : (
              <>
                {/* Animated ATS Panel */}
                <AtsScorePanel
                  key="ats-panel"
                  cvAnaliz={analysis.cvAnaliz}
                  d={d}
                  text={text}
                  muted={muted}
                />

                {/* Eksik Anahtar Kelimeler */}
                {analysis.cvAnaliz.eksikAnahtarKelimeler.length > 0 && (
                  <div style={{ background: card, border, borderRadius: 16, padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                      <Tag size={15} color="#EE8A6E" />
                      <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--kotu)' }}>Eksik Anahtar Kelimeler</span>
                    </div>
                    <p style={{ fontSize: 14, color: muted, marginBottom: 12, lineHeight: 1.5 }}>
                      İş ilanında geçen ancak CV'nde bulunmayan kelimeler. Bunları uygun bölümlere eklemen ATS puanını artırır.
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {analysis.cvAnaliz.eksikAnahtarKelimeler.map((kw, i) => (
                        <span key={i} style={{
                          padding: '5px 12px', borderRadius: 99,
                          background: 'rgba(200,69,47,0.1)', border: '1px solid rgba(200,69,47,0.3)',
                          color: 'var(--kotu)', fontSize: 14, fontWeight: 600,
                        }}>
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Geliştirme Önerileri */}
                {analysis.cvAnaliz.gelistirilmesiGerekenBolumler.length > 0 && (
                  <div style={{ background: card, border, borderRadius: 16, padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                      <TrendingUp size={15} color="#EE9A5B" />
                      <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--orta)' }}>Somut Düzenleme Önerileri</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {analysis.cvAnaliz.gelistirilmesiGerekenBolumler.map((item, i) => (
                        <div key={i} style={{
                          padding: '12px 14px', borderRadius: 12,
                          background: 'rgba(208,138,14,0.07)', border: '1px solid rgba(208,138,14,0.25)',
                          display: 'flex', gap: 10, alignItems: 'flex-start',
                        }}>
                          <ChevronRight size={14} color="#E6BC63" style={{ flexShrink: 0, marginTop: 2 }} />
                          <div>
                            <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--orta)', margin: '0 0 3px' }}>{item.bolum}</p>
                            <p style={{ fontSize: 15, color: muted, margin: 0, lineHeight: 1.6 }}>{item.oneri}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Güçlü Uyumlar */}
                {analysis.cvAnaliz.gucluUyumlar.length > 0 && (
                  <div style={{
                    background: 'rgba(76,143,63,0.06)', border: '1px solid rgba(76,143,63,0.18)',
                    borderRadius: 16, padding: 18,
                  }}>
                    <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--iyi)', margin: '0 0 10px' }}>Güçlü Uyumlar</p>
                    <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
                      {analysis.cvAnaliz.gucluUyumlar.map((item, i) => (
                        <li key={i} style={{ fontSize: 15, color: muted, lineHeight: 1.7 }}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* CTA */}
                <div style={{
                  padding: '20px', borderRadius: 16,
                  background: 'rgba(59,107,246,0.12)',
                  border: '1px solid rgba(59,107,246,0.3)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                      background: '#3B6BF6',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <FileEdit size={18} color="#fff" />
                    </div>
                    <div>
                      <p style={{ fontSize: 17, fontWeight: 700, color: text, margin: '0 0 4px' }}>CV'ni İlana Göre Hemen Düzenle</p>
                      <p style={{ fontSize: 15, color: muted, margin: 0, lineHeight: 1.55 }}>
                        Yukarıdaki öneriler ışığında CV'ni optimize et. CV'n ve ilan metni otomatik olarak aktarılacak.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setOriginalCV(cvText, cvFileName)
                      setJobDescription(jobDescription)
                      navigate('/cv-olustur')
                    }}
                    style={{
                      width: '100%', padding: '13px', borderRadius: 12, border: 'none',
                      background: '#3B6BF6',
                      color: '#fff', fontSize: 16, fontWeight: 700, cursor: 'pointer',
                      boxShadow: 'none',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    }}
                  >
                    <FileEdit size={15} /> CV Düzenleme Aracına Git
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'detay' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Yetkinlik Puanları */}
            <div style={{ background: card, border, borderRadius: 16, padding: 20 }}>
              <p style={{ fontSize: 16, fontWeight: 700, color: text, margin: '0 0 16px' }}>Yetkinlik Puanları</p>
              <MiniBar label="Kendini İfade Etme" score={analysis.kendiniIfadeEtme.puan} yorum={analysis.kendiniIfadeEtme.yorum} d={d} />
              <MiniBar label="Teknik Yetkinlik" score={analysis.teknikYetkinlik.puan} yorum={analysis.teknikYetkinlik.yorum} d={d} />
            </div>

            {/* İngilizce Yetkinlik */}
            {analysis.ingilizceYetkinligi && (
              <div style={{ background: card, border: '1px solid rgba(59,107,246,0.25)', borderRadius: 16, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                  <span style={{ fontSize: 20 }}>🇬🇧</span>
                  <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--vurgu)', margin: 0 }}>İngilizce Yetkinlik</p>
                  <span style={{
                    marginLeft: 'auto',
                    fontSize: 22, fontWeight: 680,
                    color: analysis.ingilizceYetkinligi.puan >= 7.5 ? 'var(--iyi)' : analysis.ingilizceYetkinligi.puan >= 5 ? 'var(--orta)' : 'var(--kotu)',
                  }}>
                    {analysis.ingilizceYetkinligi.puan}
                    <span style={{ fontSize: 14, fontWeight: 400, color: muted }}> / 10</span>
                  </span>
                </div>
                <MiniBar label="Dilbilgisi & Sözdizimi" score={analysis.ingilizceYetkinligi.dilbilgisi} yorum="" d={d} />
                <MiniBar label="Kelime Bilgisi" score={analysis.ingilizceYetkinligi.kelimeBilgisi} yorum="" d={d} />
                <MiniBar label="Akıcılık" score={analysis.ingilizceYetkinligi.akicilik} yorum="" d={d} />
                {analysis.ingilizceYetkinligi.yorum && (
                  <p style={{ fontSize: 15, color: muted, marginTop: 10, lineHeight: 1.6, margin: '10px 0 0' }}>
                    {analysis.ingilizceYetkinligi.yorum}
                  </p>
                )}
              </div>
            )}

            {/* Avantajlı Noktalar */}
            {analysis.avantajliNoktalar.length > 0 && (
              <div style={{
                background: 'rgba(76,143,63,0.06)', border: '1px solid rgba(76,143,63,0.18)',
                borderRadius: 16, padding: 18,
              }}>
                <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--iyi)', margin: '0 0 10px' }}>Avantajlı Noktalar</p>
                <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
                  {analysis.avantajliNoktalar.map((item, i) => (
                    <li key={i} style={{ fontSize: 15, color: muted, lineHeight: 1.7 }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Eleyebilecek Noktalar */}
            {analysis.eleyebilecekNoktalar.length > 0 && (
              <div style={{
                background: 'rgba(200,69,47,0.07)', border: '1px solid rgba(200,69,47,0.22)',
                borderRadius: 16, padding: 18,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <AlertTriangle size={14} color="#EE8A6E" />
                  <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--kotu)', margin: 0 }}>Dikkat Edilmesi Gereken Noktalar</p>
                </div>
                <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
                  {analysis.eleyebilecekNoktalar.map((item, i) => (
                    <li key={i} style={{ fontSize: 15, color: muted, lineHeight: 1.7 }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  )
}
