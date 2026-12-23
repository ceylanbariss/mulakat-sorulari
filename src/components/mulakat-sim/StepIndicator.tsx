interface Props {
  currentStep: 1 | 2 | 3
  d: boolean
}

const steps = [
  { num: 1, label: 'CV & İlan' },
  { num: 2, label: 'Mülakat Türü' },
  { num: 3, label: 'Mülakat' },
]

export function StepIndicator({ currentStep, d }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0', marginBottom: '20px' }}>
      {steps.map((step, i) => {
        const isCompleted = step.num < currentStep
        const isActive = step.num === currentStep

        return (
          <div key={step.num} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <div
                className="w-8 h-8 sm:w-10 sm:h-10 text-sm sm:text-base"
                style={{
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  transition: 'all 0.3s',
                  background: isCompleted
                    ? '#4C8F3F'
                    : isActive
                    ? '#1C8578'
                    : d
                    ? 'rgba(255,255,255,0.08)'
                    : 'rgba(0,0,0,0.07)',
                  color: isCompleted || isActive ? '#fff' : d ? 'rgba(160,184,179,0.92)' : 'rgba(95,120,117,0.92)',
                  boxShadow: isActive ? '0 0 0 4px rgba(28,133,120,0.2)' : 'none',
                }}
              >
                {isCompleted ? '✓' : step.num}
              </div>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive
                    ? d ? '#F2BE55' : '#1C8578'
                    : isCompleted
                    ? '#4C8F3F'
                    : d ? 'rgba(95,120,117,0.92)' : 'rgba(95,120,117,0.92)',
                  whiteSpace: 'nowrap',
                }}
              >
                {step.label}
              </span>
            </div>

            {i < steps.length - 1 && (
              <div
                style={{
                  width: '48px',
                  height: '2px',
                  marginBottom: '14px',
                  marginLeft: '6px',
                  marginRight: '6px',
                  background: isCompleted
                    ? '#4C8F3F'
                    : d ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                  transition: 'background 0.3s',
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
