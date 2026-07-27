import { CheckCircle2, Circle } from 'lucide-react'
import { cn, formatCurrency, CATEGORIES, getDaysLabel } from '@/lib/utils'

function DaysBadge({ days, paid }) {
  if (paid) return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-400">Pago</span>
  if (days === null) return null
  if (days < 0) return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-500/20 text-red-400">Vencido</span>
  if (days === 0) return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-400">Hoje</span>
  if (days === 1) return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-400">Amanhã</span>
  if (days <= 5) return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-400">{days} dias</span>
  return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-700 text-slate-400">{days} dias</span>
}

export function CommitmentItem({ commitment, days, onTogglePaid, className }) {
  const cat = CATEGORIES.find(c => c.value === commitment.category) || CATEGORIES[CATEGORIES.length - 1]
  const Icon = cat.icon

  return (
    <div className={cn(
      'flex items-center gap-3 bg-slate-800/60 rounded-2xl px-4 py-3.5 border border-slate-700/40',
      'active:scale-[0.99] transition-all duration-150',
      commitment.paid && 'opacity-50',
      className
    )}>
      {/* Ícone categoria */}
      <div className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center" style={{ backgroundColor: cat.color + '25' }}>
        <Icon size={18} style={{ color: cat.color }} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className={cn('text-sm font-semibold text-white leading-snug truncate', commitment.paid && 'line-through text-slate-500')}>
          {commitment.name}
        </p>
        <p className="text-xs text-slate-500 mt-0.5">
          {days !== null && !commitment.paid
            ? days === 0 ? 'Vence hoje'
            : days === 1 ? 'Vence amanhã'
            : days < 0 ? `Venceu há ${Math.abs(days)} dia${Math.abs(days) > 1 ? 's' : ''}`
            : `Vence em ${days} dias`
            : commitment.paid ? 'Quitado' : cat.label
          }
        </p>
      </div>

      {/* Valor + badge */}
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-sm font-bold text-white tabular-nums">{formatCurrency(commitment.value)}</span>
        <DaysBadge days={days} paid={commitment.paid} />
      </div>

      {/* Checkbox */}
      <button onClick={() => onTogglePaid(commitment.id)} className="shrink-0 ml-1">
        {commitment.paid
          ? <CheckCircle2 size={20} className="text-emerald-500" />
          : <Circle size={20} className="text-slate-600 hover:text-indigo-400 transition-colors" />
        }
      </button>
    </div>
  )
}
