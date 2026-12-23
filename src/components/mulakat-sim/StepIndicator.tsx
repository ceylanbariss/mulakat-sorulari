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
                    ? (d ? '#7FD0A0' : '#23794F')
                    : isActive
                    ? '#3B6BF6'
                    : d
                    ? 'rgba(255,255,255,0.08)'
                    : 'rgba(0,0,0,0.07)',
                  color: isCompleted || isActive ? '#fff' : d ? 'var(--muted)' : 'var(--muted)',
                  boxShadow: isActive ? '0 0 0 4px rgba(59,107,246,0.2)' : 'none',
                }}
              >
                {isCompleted ? '✓' : step.num}
              </div>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive
                    ? 'var(--vurgu)'
                    : isCompleted
                    ? (d ? '#7FD0A0' : '#23794F')
                    : d ? 'var(--muted)' : 'var(--muted)',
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
                    ? (d ? '#7FD0A0' : '#23794F')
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
