import { cn } from '../../lib/utils'

type BadgeVariant = 'yazilim' | 'kamu' | 'banka' | 'ik' | 'kolay' | 'orta' | 'zor' | 'default'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const variants: Record<BadgeVariant, string> = {
  yazilim: 'bg-[#DEE5F1] text-[#0B1226]',
  kamu: 'bg-[#DEE5F1] text-[#0B1226]',
  banka: 'bg-[#DEE5F1] text-[#0B1226]',
  ik: 'bg-[#DEE5F1] text-[#0B1226]',
  kolay: 'bg-[#CFE7C4] text-[#0B1226] capitalize',
  orta: 'bg-[#FCE1A6] text-[#0B1226] capitalize',
  zor: 'bg-[#F8D6CC] text-[#0B1226] capitalize',
  default: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-md text-sm font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
