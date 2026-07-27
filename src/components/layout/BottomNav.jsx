import { Home, CalendarDays, BarChart3, CalendarRange, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const TABS = [
  { key: 'hoje',    label: 'Hoje',    icon: Home },
  { key: 'agenda',  label: 'Agenda',  icon: CalendarDays },
  { key: 'resumo',  label: 'Resumo',  icon: BarChart3 },
  { key: 'anual',   label: 'Anual',   icon: CalendarRange },
  { key: 'config',  label: 'Config.', icon: Settings },
]

export function BottomNav({ active, onChange, overdueCount = 0 }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 safe-area-inset-bottom">
      <div className="max-w-lg mx-auto flex items-center justify-around px-2 h-16">
        {TABS.map(t => {
          const isActive = active === t.key
          const Icon = t.icon
          return (
            <button
              key={t.key}
              onClick={() => onChange(t.key)}
              className="flex flex-col items-center gap-0.5 px-3 py-1 relative"
            >
              <div className={cn(
                'w-10 h-10 flex items-center justify-center rounded-2xl transition-all duration-200',
                isActive ? 'bg-indigo-600 shadow-lg shadow-indigo-900/50' : ''
              )}>
                <Icon size={18} className={isActive ? 'text-white' : 'text-slate-500'} strokeWidth={isActive ? 2.5 : 1.8} />
                {t.key === 'hoje' && overdueCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                    {overdueCount > 9 ? '9+' : overdueCount}
                  </span>
                )}
              </div>
              <span className={cn('text-[10px] font-medium leading-none', isActive ? 'text-indigo-400' : 'text-slate-600')}>
                {t.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
