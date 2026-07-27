import { cn } from '@/lib/utils'

const variants = {
  paid:    'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20',
  overdue: 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20',
  warning: 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20',
  ok:      'bg-slate-500/10 text-slate-400 ring-1 ring-slate-500/20',
}

const labels = { paid: 'Pago', overdue: 'Vencido', warning: 'Vence em breve', ok: 'Em dia' }

export function StatusBadge({ status, className }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', variants[status], className)}>
      {labels[status]}
    </span>
  )
}

export function CategoryBadge({ category, color, className }) {
  return (
    <span
      className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', className)}
      style={{ backgroundColor: color + '20', color, outline: `1px solid ${color}30` }}
    >
      {category}
    </span>
  )
}
