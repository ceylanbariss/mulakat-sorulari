import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useMulakatStore } from '../../store/useMulakatStore'
import { INTERVIEW_TYPE_LABELS } from '../../config/mulakatConfig'

interface Props {
  open: boolean
  onClose: () => void
  onSave: () => Promise<void>
  d: boolean
  saving: boolean
}

export function FinishModal({ open, onClose, onSave, d, saving }: Props) {
  const { interviewType, questionCount, messages } = useMulakatStore()

  const cardBg = d ? '#143B39' : '#ffffff'
  const cardBorder = d ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)'

  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'none',
            WebkitBackdropFilter: 'none',
            zIndex: 200,
          }}
        />
        <Dialog.Content
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: cardBg,
            border: cardBorder,
            borderRadius: '10px',
            padding: '40px',
            width: '90vw',
            maxWidth: '440px',
            boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
            zIndex: 201,
            textAlign: 'center',
          }}
        >
          <Dialog.Close asChild>
            <button
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: 'none',
                background: d ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: d ? 'rgba(160,184,179,0.92)' : 'rgba(95,120,117,0.92)',
              }}
            >
              <X size={16} />
            </button>
          </Dialog.Close>

          <Dialog.Title
            style={{ fontSize: '22px', fontWeight: 680, color: d ? 'white' : '#102B2A', marginBottom: '8px', letterSpacing: '-0.02em' }}
          >
            Mülakat Tamamlandı!
          </Dialog.Title>
          <p style={{ fontSize: '16px', color: d ? 'rgba(160,184,179,0.92)' : 'rgba(63,92,89,0.92)', lineHeight: 1.65, marginBottom: '28px' }}>
            <strong style={{ color: d ? 'rgba(220,229,227,0.9)' : '#102B2A' }}>{INTERVIEW_TYPE_LABELS[interviewType ?? '']}</strong> mülakatını
            tamamladınız. {questionCount} soru yanıtladınız.
          </p>

          <div
            style={{
              background: d ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '28px',
              display: 'flex',
              justifyContent: 'space-around',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '24px', fontWeight: 680, color: '#1C8578' }}>{questionCount}</p>
              <p style={{ fontSize: '13px', color: d ? 'rgba(95,120,117,0.92)' : 'rgba(95,120,117,0.92)', fontWeight: 500 }}>Soru</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '24px', fontWeight: 680, color: '#4C8F3F' }}>{messages.length}</p>
              <p style={{ fontSize: '13px', color: d ? 'rgba(95,120,117,0.92)' : 'rgba(95,120,117,0.92)', fontWeight: 500 }}>Mesaj</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              onClick={onSave}
              disabled={saving}
              className="btn-ana"
              style={{
                padding: '14px',
                borderRadius: '8px',
                fontSize: '17px',
                fontWeight: 700,
                border: 'none',
                cursor: saving ? 'wait' : 'pointer',
                opacity: saving ? 0.7 : 1,
                boxShadow: 'none',
              }}
            >
              {saving ? 'Kaydediliyor…' : 'Geçmişe Kaydet'}
            </button>
            <button
              onClick={onClose}
              disabled={saving}
              style={{
                padding: '14px',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: 600,
                border: d ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
                background: 'transparent',
                color: d ? 'rgba(160,184,179,0.92)' : 'rgba(63,92,89,0.92)',
                cursor: saving ? 'not-allowed' : 'pointer',
              }}
            >
              Kaydetmeden Çık
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
