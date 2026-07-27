import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatCurrency, MONTH_NAMES } from '@/lib/utils'
import { cn } from '@/lib/utils'

export function AnualView({ commitments }) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())

  const months = MONTH_NAMES.map((name, m) => {
    const items = commitments.filter(c => {
      if (c.recurrence === 'mensal') return true
      if (!c.dueDate) return false
      const d = new Date(c.dueDate + 'T00:00:00')
      if (c.recurrence === 'anual') return d.getFullYear() === year && d.getMonth() === m
      return d.getMonth() === m && d.getFullYear() === year
    })
    const total    = items.reduce((s, c) => s + (c.value || 0), 0)
    const paid     = items.filter(c => c.paid).reduce((s, c) => s + (c.value || 0), 0)
    const pct      = total > 0 ? Math.round((paid / total) * 100) : 0
    const isPast   = m < now.getMonth() || year < now.getFullYear()
    const isCurrent= m === now.getMonth() && year === now.getFullYear()
    return { name, m, total, paid, pct, count: items.length, isPast, isCurrent }
  })

  const yearTotal = months.reduce((s, m) => s + m.total, 0)
  const yearPaid  = months.reduce((s, m) => s + m.paid, 0)

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Visão Anual</h1>
        <div className="flex items-center gap-1">
          <button onClick={() => setYear(y => y - 1)} className="p-1.5 rounded-lg text-slate-400 hover:text-white"><ChevronLeft size={18} /></button>
          <span className="text-sm font-semibold text-white w-12 text-center">{year}</span>
          <button onClick={() => setYear(y => y + 1)} className="p-1.5 rounded-lg text-slate-400 hover:text-white"><ChevronRight size={18} /></button>
        </div>
      </div>

      {/* Resumo do ano */}
      <div className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500 mb-1">Total previsto {year}</p>
          <p className="text-2xl font-black text-white tabular-nums">{formatCurrency(yearTotal)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 mb-1">Pago</p>
          <p className="text-xl font-bold text-emerald-400 tabular-nums">{formatCurrency(yearPaid)}</p>
        </div>
      </div>

      {/* Grid 12 meses */}
      <div className="grid grid-cols-2 gap-2.5">
        {months.map(m => (
          <div
            key={m.m}
            className={cn(
              'bg-slate-800/60 border rounded-2xl p-3.5 flex flex-col gap-2 transition-all',
              m.isCurrent ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-slate-700/40'
            )}
          >
            <div className="flex items-center justify-between">
              <span className={cn('text-xs font-bold', m.isCurrent ? 'text-indigo-400' : m.isPast ? 'text-slate-500' : 'text-slate-300')}>
                {m.name.slice(0, 3).toUpperCase()}
              </span>
              {m.count > 0 && (
                <span className="text-[10px] text-slate-600">{m.count} item{m.count !== 1 ? 's' : ''}</span>
              )}
            </div>

            {m.total > 0 ? (
              <>
                <p className="text-sm font-bold text-white tabular-nums leading-none">{formatCurrency(m.total)}</p>
                <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all duration-500', m.pct === 100 ? 'bg-emerald-500' : m.isPast && m.pct < 100 ? 'bg-red-500' : 'bg-indigo-500')}
                    style={{ width: `${m.pct}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500">
                  {m.pct === 100 ? '✓ Quitado' : `${m.pct}% pago`}
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-600">Sem compromissos</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
