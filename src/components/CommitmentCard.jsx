import { MoreVertical, Copy, Pencil, Trash2, CheckCircle2, Circle } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { StatusBadge, CategoryBadge } from './ui/Badge'
import { formatCurrency, formatDate, getDaysUntil, getStatusFromDays, CATEGORIES } from '@/lib/utils'
import { cn } from '@/lib/utils'

function useClickOutside(ref, handler) {
  useEffect(() => {
    const fn = (e) => { if (!ref.current?.contains(e.target)) handler() }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [ref, handler])
}

function ContextMenu({ onEdit, onDuplicate, onDelete, onClose }) {
  const ref = useRef()
  useClickOutside(ref, onClose)
  return (
    <div ref={ref} className="absolute right-0 top-9 z-20 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl py-1 w-44">
      <button onClick={onEdit} className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors">
        <Pencil size={13} className="text-slate-400" /> Editar
      </button>
      <button onClick={onDuplicate} className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors">
        <Copy size={13} className="text-slate-400" /> Duplicar
      </button>
      <div className="border-t border-slate-100 dark:border-slate-700 my-1" />
      <button onClick={onDelete} className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
        <Trash2 size={13} /> Excluir
      </button>
    </div>
  )
}

export function CommitmentCard({ commitment, onEdit, onDuplicate, onDelete, onTogglePaid }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const cat = CATEGORIES.find(c => c.value === commitment.category)

  const dueDate = commitment.recurrence === 'mensal'
    ? (() => {
        const today = new Date()
        const d = new Date(today.getFullYear(), today.getMonth(), commitment.dueDay)
        if (d < today) d.setMonth(d.getMonth() + 1)
        return d.toISOString().split('T')[0]
      })()
    : commitment.dueDate

  const days = getDaysUntil(dueDate)
  const status = getStatusFromDays(days, commitment.paid)

  const daysLabel = commitment.paid ? null
    : days === 0 ? 'Vence hoje'
    : days === 1 ? 'Amanhã'
    : days > 0 ? `${days}d`
    : `${Math.abs(days)}d atrás`

  const borderColor = !commitment.paid && status === 'overdue' ? 'border-red-500/30'
    : !commitment.paid && status === 'warning' ? 'border-amber-500/30'
    : 'border-slate-200 dark:border-slate-700/60'

  return (
    <div className={cn(
      'bg-white dark:bg-slate-800/60 rounded-2xl border px-4 py-3.5 flex flex-col gap-3 transition-all duration-200',
      'hover:shadow-md dark:hover:shadow-slate-900/60 hover:-translate-y-px',
      commitment.paid && 'opacity-50',
      borderColor,
    )}>
      {/* Linha 1: nome + menu */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <button
            onClick={() => onTogglePaid(commitment.id)}
            className="mt-0.5 shrink-0 transition-colors"
          >
            {commitment.paid
              ? <CheckCircle2 size={18} className="text-emerald-500" />
              : <Circle size={18} className="text-slate-400 hover:text-indigo-400 transition-colors" />}
          </button>
          <div className="min-w-0">
            <p className={cn('text-sm font-semibold text-slate-900 dark:text-white leading-snug', commitment.paid && 'line-through text-slate-400 dark:text-slate-500')}>
              {commitment.name}
            </p>
            {commitment.notes && (
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate">{commitment.notes}</p>
            )}
          </div>
        </div>
        <div className="relative shrink-0">
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <MoreVertical size={15} />
          </button>
          {menuOpen && (
            <ContextMenu
              onEdit={() => { setMenuOpen(false); onEdit(commitment) }}
              onDuplicate={() => { setMenuOpen(false); onDuplicate(commitment.id) }}
              onDelete={() => { setMenuOpen(false); onDelete(commitment.id) }}
              onClose={() => setMenuOpen(false)}
            />
          )}
        </div>
      </div>

      {/* Linha 2: categoria + valor */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {cat && <CategoryBadge category={cat.label} color={cat.color} />}
          <span className="text-xs text-slate-400 dark:text-slate-500 capitalize">{commitment.recurrence}</span>
        </div>
        <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
          {formatCurrency(commitment.value)}
        </span>
      </div>

      {/* Linha 3: status + vencimento */}
      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-700/60">
        <StatusBadge status={status} />
        <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
          <span>{commitment.recurrence === 'mensal' ? `Dia ${commitment.dueDay}` : formatDate(dueDate)}</span>
          {daysLabel && (
            <span className={cn('font-semibold',
              status === 'overdue' && 'text-red-400',
              status === 'warning' && 'text-amber-400',
            )}>
              · {daysLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
