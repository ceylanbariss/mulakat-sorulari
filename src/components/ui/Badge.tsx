import { cn } from '../../lib/utils'

type BadgeVariant = 'yazilim' | 'kamu' | 'banka' | 'ik' | 'kolay' | 'orta' | 'zor' | 'default'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const variants: Record<BadgeVariant, string> = {
  yazilim: 'bg-[#DCE5E3] text-[#102B2A]',
  kamu: 'bg-[#DCE5E3] text-[#102B2A]',
  banka: 'bg-[#DCE5E3] text-[#102B2A]',
  ik: 'bg-[#DCE5E3] text-[#102B2A]',
  kolay: 'bg-[#CFE7C4] text-[#102B2A] capitalize',
  orta: 'bg-[#FCE1A6] text-[#102B2A] capitalize',
  zor: 'bg-[#F8D6CC] text-[#102B2A] capitalize',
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
