import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'
import { cn } from '../../lib/utils'

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <button onClick={toggleTheme} className={cn('menu__dugme', className)} aria-label={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}>
      {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  )
}
