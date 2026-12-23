import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Lightbulb, RotateCcw, Save, PauseCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { type Question } from '../../data/questions'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { useAuthStore } from '../../store/useAuthStore'
import { addDocument, trainingSessionsCol } from '../../lib/firestore'

interface Props {
  questions: Question[]
  kategori: string
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

type SelfScore = 'correct' | 'partial' | 'wrong'

const SELF_SCORE_STYLE: Record<SelfScore, { label: string; color: string; bg: string; hoverBg: string; border: string }> = {
  wrong:   { label: '✗ Yanlış', color: '#EE8A6E', bg: 'rgba(200,69,47,0.08)',   hoverBg: 'rgba(200,69,47,0.2)',   border: 'rgba(200,69,47,0.35)' },
  partial: { label: '~ Kısmi',  color: '#F5B32E', bg: 'rgba(208,138,14,0.08)',  hoverBg: 'rgba(208,138,14,0.2)',  border: 'rgba(208,138,14,0.35)' },
  correct: { label: '✓ Tam',    color: '#93C97A', bg: 'rgba(76,143,63,0.08)', hoverBg: 'rgba(76,143,63,0.22)', border: 'rgba(76,143,63,0.35)' },
}

function SelfScoreButton({ score, onClick }: { score: SelfScore; onClick: () => void }) {
  const [hovered, setHovered] = useState(false)
  const cfg = SELF_SCORE_STYLE[score]
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flex: 1,
        height: '52px',
        borderRadius: '8px',
        fontWeight: 600,
        fontSize: '16px',
        border: `1px solid ${cfg.border}`,
        background: hovered ? cfg.hoverBg : cfg.bg,
        color: cfg.color,
        cursor: 'pointer',
        transition: 'background 0.18s',
      }}
    >
      {cfg.label}
    </motion.button>
  )
}

export function WrittenMode({ questions, kategori }: Props) {
  const navigate = useNavigate()
  const [deck] = useState(() => shuffle(questions))
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [showAnswer, setShowAnswer] = useState(false)
  const [showHints, setShowHints] = useState(false)
  const [results, setResults] = useState<SelfScore[]>([])
  const [done, setDone] = useState(false)
  const [focused, setFocused] = useState(false)
  const [earlyFinish, setEarlyFinish] = useState(false)
  const [confirmAction, setConfirmAction] = useState<'save' | 'pause' | null>(null)
  const [resumeData, setResumeData] = useState<{ deckIds: string[]; index: number; results: SelfScore[] } | null>(null)

  useEffect(() => {
    const u = useAuthStore.getState().user
    if (!u) return
    const key = `mulakat_session_${u.uid}_${kategori}_written`
    try {
      const raw = localStorage.getItem(key)
      if (raw) {
        const saved = JSON.parse(raw)
        if (saved?.deckIds?.length && saved.index > 0) setResumeData(saved)
      }
    } catch { /* ignore */ }
  }, [kategori])

  const handleResume = () => {
    if (!resumeData) return
    const idMap = new Map(questions.map(q => [q.id, q]))
    const restored = resumeData.deckIds.map(id => idMap.get(id)).filter((q): q is Question => q !== undefined)
    if (restored.length) { setIndex(resumeData.index); setResults(resumeData.results) }
    setResumeData(null)
  }

  const handleNewSession = () => {
    const u = useAuthStore.getState().user
    if (u) localStorage.removeItem(`mulakat_session_${u.uid}_${kategori}_written`)
    setResumeData(null)
  }

  const handleFinishAndSave = () => {
    setConfirmAction(null)
    if (results.length === 0) return
    const u = useAuthStore.getState().user
    if (u) {
      const correctCount = results.filter(r => r === 'correct').length
      const partialCount = results.filter(r => r === 'partial').length
      const wrongCount = results.filter(r => r === 'wrong').length
      addDocument(trainingSessionsCol(), {
        userId: u.uid, mode: 'written', category: kategori,
        totalQuestions: results.length, correctCount, partialCount, wrongCount,
        score: Math.round((correctCount / results.length) * 100),
      }).catch(() => {})
      localStorage.removeItem(`mulakat_session_${u.uid}_${kategori}_written`)
    }
    setEarlyFinish(true)
    setDone(true)
  }

  const handlePauseLater = () => {
    setConfirmAction(null)
    const u = useAuthStore.getState().user
    if (u) {
      localStorage.setItem(
        `mulakat_session_${u.uid}_${kategori}_written`,
        JSON.stringify({ deckIds: deck.map(q => q.id), index, results, savedAt: Date.now() })
      )
    }
    navigate(`/sorular/${kategori}`)
  }

  const current = deck[index]
  const progress = Math.round(((index) / deck.length) * 100)

  const handleReveal = () => setShowAnswer(true)

  const handleScore = (score: SelfScore) => {
    const newResults = [...results, score]
    setResults(newResults)
    if (index + 1 >= deck.length) {
      const user = useAuthStore.getState().user
      if (user) {
        const correctCount = newResults.filter(r => r === 'correct').length
        const partialCount = newResults.filter(r => r === 'partial').length
        const wrongCount = newResults.filter(r => r === 'wrong').length
        addDocument(trainingSessionsCol(), {
          userId: user.uid,
          mode: 'written',
          category: kategori,
          totalQuestions: deck.length,
          correctCount,
          partialCount,
          wrongCount,
          score: Math.round((correctCount / deck.length) * 100),
        }).catch(() => {})
      }
      setDone(true)
    } else {
      setIndex((i) => i + 1)
      setAnswer('')
      setShowAnswer(false)
      setShowHints(false)
    }
  }

  const restart = () => {
    setIndex(0)
    setAnswer('')
    setShowAnswer(false)
    setShowHints(false)
    setResults([])
    setDone(false)
  }

  // ── Bitti ──
  if (done) {
    const correct = results.filter((r) => r === 'correct').length
    const partial = results.filter((r) => r === 'partial').length
    const wrong   = results.filter((r) => r === 'wrong').length
    return (
      <div className="dark" style={{ minHeight: '100vh', background: 'var(--petrol)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as const }}
          style={{ width: '100%', maxWidth: '480px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '48px 40px' }}
        >
          {/* Emoji + başlık */}
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <motion.div
              animate={{ rotate: [0, -10, 10, 0] }}
              transition={{ delay: 0.3, duration: 0.6 }}
              style={{ fontSize: '64px', lineHeight: 1, marginBottom: '20px' }}
            >
              ✍️
            </motion.div>
            <h1 style={{ fontSize: '28px', fontWeight: 680, color: 'white', letterSpacing: '-0.02em' }}>
              {earlyFinish ? 'Erken Tamamlandı!' : 'Tüm Sorular Tamamlandı!'}
            </h1>
            {earlyFinish && (
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.8)', marginTop: '8px' }}>
                {results.length}/{deck.length} soruyu tamamladın
              </p>
            )}
          </div>

          {/* 3 stat kutusu */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '28px' }}>
            {([
              { key: 'correct', value: correct, label: 'Tam',    color: '#93C97A', bg: 'rgba(76,143,63,0.1)',  border: 'rgba(76,143,63,0.25)' },
              { key: 'partial', value: partial, label: 'Kısmi',  color: '#F5B32E', bg: 'rgba(208,138,14,0.1)', border: 'rgba(208,138,14,0.25)' },
              { key: 'wrong',   value: wrong,   label: 'Yanlış', color: '#EE8A6E', bg: 'rgba(200,69,47,0.1)',  border: 'rgba(200,69,47,0.25)' },
            ] as const).map((item, i) => (
              <motion.div
                key={item.key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                style={{ borderRadius: '8px', padding: '16px 12px', textAlign: 'center', background: item.bg, border: `1px solid ${item.border}` }}
              >
                <p style={{ fontSize: '32px', fontWeight: 680, color: item.color, lineHeight: 1, marginBottom: '6px' }}>{item.value}</p>
                <p style={{ fontSize: '13px', color: item.color, fontWeight: 600, opacity: 0.85 }}>{item.label}</p>
              </motion.div>
            ))}
          </div>

          {/* 8px progress bar */}
          <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden', display: 'flex', marginBottom: '32px' }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${(correct / deck.length) * 100}%` }} transition={{ delay: 0.3, duration: 0.8 }} style={{ background: '#4C8F3F', height: '100%' }} />
            <motion.div initial={{ width: 0 }} animate={{ width: `${(partial  / deck.length) * 100}%` }} transition={{ delay: 0.5, duration: 0.8 }} style={{ background: '#D08A0E', height: '100%' }} />
            <motion.div initial={{ width: 0 }} animate={{ width: `${(wrong   / deck.length) * 100}%` }} transition={{ delay: 0.7, duration: 0.8 }} style={{ background: '#C8452F', height: '100%' }} />
          </div>

          {/* Butonlar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <motion.button
              whileHover={{ filter: 'brightness(1.1)' }}
              whileTap={{ scale: 0.98 }}
              onClick={restart}
              style={{ height: '52px', borderRadius: '8px', background: '#F5B32E', color: '#102B2A', fontWeight: 700, fontSize: '17px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: 'none' }}
            >
              <RotateCcw size={16} /> Tekrar Başla
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/sorular/${kategori}`)}
              style={{ height: '52px', borderRadius: '8px', background: 'transparent', color: 'rgba(255,255,255,0.6)', fontWeight: 600, fontSize: '16px', border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <ArrowLeft size={16} /> Kategoriye Dön
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/istatistikler')}
              style={{ height: '52px', borderRadius: '8px', background: 'transparent', color: 'rgba(255,255,255,0.8)', fontWeight: 600, fontSize: '16px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              İstatistiklerime Git
            </motion.button>
          </div>
        </motion.div>
      </div>
    )
  }

  // ── Ana ekran ──
  return (
    <div className="dark" style={{ minHeight: '100vh', background: 'var(--petrol)', display: 'flex', flexDirection: 'column' }}>

      {/* ── Üst bar ── */}
      <div className="sticky top-0 z-10 glass">
        <div style={{ maxWidth: '760px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 0' }}>
            <Button variant="ghost" size="sm" onClick={() => navigate(`/sorular/${kategori}`)}>
              <ArrowLeft size={16} /> Çık
            </Button>
            <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
              <motion.div
                style={{ height: '100%', borderRadius: '3px', background: '#F5B32E' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
            <span style={{ fontSize: '16px', fontWeight: 700, color: 'white', minWidth: '3.5rem', textAlign: 'right' }}>
              {index + 1}<span style={{ color: 'rgba(255,255,255,0.65)', fontWeight: 400 }}>/{deck.length}</span>
            </span>
          </div>
        </div>
      </div>

      {/* ── İçerik ── */}
      <div style={{ padding: '48px 24px', flex: 1 }}>
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] as const }}
            >
              {/* Soru kartı */}
              <div style={{
                background: '#FBFCFB',
                color: '#102B2A',
                borderRadius: '10px',
                padding: 'clamp(24px, 4vw, 40px)',
                marginBottom: '20px',
              }}>
                {/* Badges */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                  <Badge variant={current.category as 'yazilim' | 'kamu' | 'banka' | 'ik'}>{current.subcategory || current.category}</Badge>
                  <Badge variant={current.difficulty as 'kolay' | 'orta' | 'zor'}>{current.difficulty}</Badge>
                </div>

                {/* Soru */}
                <p style={{ fontSize: 'clamp(23px, 3.2vw, 34px)', fontWeight: 620, fontStretch: '108%', letterSpacing: '-0.025em', lineHeight: 1.18, marginBottom: '20px' }}>
                  {current.question}
                </p>

                {/* İpucu butonu — soru altında sola hizalı */}
                {current.hints && current.hints.length > 0 && !showHints && (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setShowHints(true)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '999px', border: '1.5px solid #102B2A', background: 'transparent', color: '#102B2A', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    <Lightbulb size={13} /> İpucu
                  </motion.button>
                )}

                {/* Hints gösterilince */}
                {showHints && current.hints && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}
                  >
                    {current.hints.map((h) => (
                      <span key={h} style={{ padding: '4px 12px', borderRadius: '999px', border: 0, background: '#FCE1A6', color: '#102B2A', fontSize: '14px', fontWeight: 500 }}>
                        {h}
                      </span>
                    ))}
                  </motion.div>
                )}
              </div>

              {/* Textarea */}
              <div style={{ marginBottom: '16px' }}>
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  disabled={showAnswer}
                  placeholder="Cevabını buraya yaz"
                  rows={6}
                  style={{
                    width: '100%',
                    padding: '16px',
                    borderRadius: '8px',
                    border: `1px solid ${focused ? 'rgba(28,133,120,0.6)' : 'rgba(255,255,255,0.12)'}`,
                    background: showAnswer ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.05)',
                    color: 'white',
                    fontSize: '17px',
                    outline: 'none',
                    resize: 'none',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                    boxShadow: focused ? '0 0 0 3px rgba(28,133,120,0.15)' : 'none',
                    fontFamily: 'inherit',
                    lineHeight: 1.65,
                    minHeight: '180px',
                    opacity: showAnswer ? 0.55 : 1,
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Cevabımı Gör butonu */}
              {!showAnswer && (
                <motion.button
                  whileHover={{ filter: 'brightness(1.1)', boxShadow: 'none' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleReveal}
                  style={{
                    width: '100%',
                    height: '52px',
                    borderRadius: '8px',
                    background: '#F5B32E',
                    color: '#102B2A',
                    fontWeight: 600,
                    fontSize: '16px',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: 'none',
                    transition: 'box-shadow 0.2s',
                  }}
                >
                  Karşılaştır
                </motion.button>
              )}

              {/* Model Cevap + Değerlendirme */}
              <AnimatePresence>
                {showAnswer && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Model cevap */}
                    <div style={{
                      background: '#F5B32E',
                      color: '#102B2A',
                      borderRadius: '10px',
                      padding: '20px 24px',
                      marginBottom: '20px',
                    }}>
                      <p style={{ fontSize: '13px', fontWeight: 700, letterSpacing: 'normal', textTransform: 'none', marginBottom: '10px' }}>
                        Örnek cevap
                      </p>
                      <p style={{ fontSize: '17px', fontWeight: 500, lineHeight: 1.55 }}>
                        {current.answer}
                      </p>
                    </div>

                    {/* Değerlendirme */}
                    <p style={{ fontSize: '15px', fontWeight: 500, color: 'rgba(255,255,255,0.78)', marginBottom: '12px', textAlign: 'center' }}>
                      Kendi cevabını nasıl buldun?
                    </p>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      {(['wrong', 'partial', 'correct'] as SelfScore[]).map((s) => (
                        <SelfScoreButton key={s} score={s} onClick={() => handleScore(s)} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>

          {/* Erken çıkış butonları */}
          {results.length > 0 && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '28px', justifyContent: 'center' }}>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setConfirmAction('save')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.35)', background: 'transparent', color: 'rgba(255,255,255,0.8)', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
              >
                <Save size={12} /> Bitir & Kaydet
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setConfirmAction('pause')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.35)', background: 'transparent', color: 'rgba(255,255,255,0.8)', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
              >
                <PauseCircle size={12} /> Sonra Devam Et
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {/* Onayla dialog */}
      {confirmAction && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '24px' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ background: '#102B2A', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '32px', maxWidth: '360px', width: '100%', textAlign: 'center' }}
          >
            <p style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '8px' }}>
              {confirmAction === 'save' ? 'Bitir & Kaydet' : 'Sonra Devam Et'}
            </p>
            <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.78)', marginBottom: '28px', lineHeight: 1.6 }}>
              {confirmAction === 'save'
                ? `${results.length}/${deck.length} soru tamamlandı. İlerleme kaydedilecek ve oturum sona erecek.`
                : 'İlerleme yerel olarak kaydedilecek. Geri döndüğünde kaldığın yerden devam edebilirsin.'}
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setConfirmAction(null)}
                style={{ flex: 1, height: '44px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.35)', background: 'transparent', color: 'rgba(255,255,255,0.6)', fontWeight: 600, fontSize: '16px', cursor: 'pointer' }}
              >
                İptal
              </button>
              <button
                onClick={confirmAction === 'save' ? handleFinishAndSave : handlePauseLater}
                style={{ flex: 1, height: '44px', borderRadius: '6px', border: 'none', background: '#F5B32E', color: '#102B2A', fontWeight: 700, fontSize: '16px', cursor: 'pointer' }}
              >
                Onayla
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Devam et dialog */}
      {resumeData && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '24px' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ background: '#102B2A', border: '1px solid rgba(28,133,120,0.3)', borderRadius: '10px', padding: '32px', maxWidth: '360px', width: '100%', textAlign: 'center' }}
          >
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>⏸</div>
            <p style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '8px' }}>Yarım Kalan Oturum</p>
            <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.78)', marginBottom: '28px', lineHeight: 1.6 }}>
              {resumeData.index}/{resumeData.deckIds.length} soruyu tamamlamıştın. Kaldığın yerden devam etmek ister misin?
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={handleNewSession}
                style={{ flex: 1, height: '44px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.35)', background: 'transparent', color: 'rgba(255,255,255,0.6)', fontWeight: 600, fontSize: '16px', cursor: 'pointer' }}
              >
                Yeni Başla
              </button>
              <button
                onClick={handleResume}
                style={{ flex: 1, height: '44px', borderRadius: '6px', border: 'none', background: '#F5B32E', color: '#102B2A', fontWeight: 700, fontSize: '16px', cursor: 'pointer' }}
              >
                Devam Et
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
