import { useState } from 'react'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { DonutChart } from '@/components/charts/DonutChart'
import { formatCurrency, getNextDueDate, getDaysUntil, getStatusFromDays, CATEGORIES, MONTH_NAMES } from '@/lib/utils'

const TABS = ['Mês', 'Ano']

export function ResumoView({ commitments }) {
  const now = new Date()
  const [tab, setTab] = useState('Mês')
  const [month, setMonth] = useState(now.getMonth())
  const [year, setYear] = useState(now.getFullYear())

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1) } else setMonth(m => m - 1) }
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1) } else setMonth(m => m + 1) }

  const thisMonth = commitments.filter(c => {
    if (c.recurrence === 'mensal') return true
    if (!c.dueDate) return false
    const d = new Date(c.dueDate + 'T00:00:00')
    if (c.recurrence === 'anual') return d.getFullYear() === year && d.getMonth() === month
    return d.getMonth() === month && d.getFullYear() === year
  })

  const paid      = thisMonth.filter(c => c.paid)
  const pending   = thisMonth.filter(c => !c.paid)
  const totalPaid = paid.reduce((s, c) => s + (c.value || 0), 0)
  const totalPend = pending.reduce((s, c) => s + (c.value || 0), 0)
  const total     = totalPaid + totalPend
  const pct       = total > 0 ? Math.round((totalPaid / total) * 100) : 0

  const overdue   = commitments.filter(c => getStatusFromDays(getDaysUntil(getNextDueDate(c)), c.paid) === 'overdue').length

  // Agrupa por categoria
  const byCategory = CATEGORIES.map(cat => ({
    label: cat.label,
    color: cat.color,
    value: thisMonth.filter(c => c.category === cat.value).reduce((s, c) => s + (c.value || 0), 0),
  })).filter(d => d.value > 0)

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Resumo</h1>
        <Calendar size={18} className="text-slate-500" />
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-800/60 rounded-xl p-1 gap-1">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${tab === t ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Navegação mês */}
      <div className="flex items-center justify-between">
        <button onClick={prevMonth} className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"><ChevronLeft size={18} /></button>
        <span className="text-sm font-semibold text-white">{MONTH_NAMES[month]} {year}</span>
        <button onClick={nextMonth} className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"><ChevronRight size={18} /></button>
      </div>

      {/* Cards pagos/pendentes */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4">
          <p className="text-xs text-emerald-500/70 font-medium mb-1">Pagos</p>
          <p className="text-xl font-black text-emerald-400 tabular-nums leading-tight">{formatCurrency(totalPaid)}</p>
        </div>
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4">
          <p className="text-xs text-orange-500/70 font-medium mb-1">Pendentes</p>
          <p className="text-xl font-black text-orange-400 tabular-nums leading-tight">{formatCurrency(totalPend)}</p>
        </div>
      </div>

      {/* Barra total */}
      <div className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">Total previsto</p>
          <p className="text-xs font-semibold text-white">{pct}%</p>
        </div>
        <p className="text-2xl font-black text-white tabular-nums">{formatCurrency(total)}</p>
        <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden flex">
          <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
          <div className="h-full bg-orange-500 rounded-full transition-all duration-500" style={{ width: `${100 - pct}%` }} />
        </div>
      </div>

      {/* Gráfico por categoria */}
      {byCategory.length > 0 && (
        <div className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-4 flex flex-col gap-4">
          <p className="text-sm font-semibold text-white">Por categoria</p>
          <DonutChart data={byCategory} total={total} />
        </div>
      )}

      {/* Contadores */}
      <div className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-4 flex flex-col gap-3">
        <p className="text-sm font-semibold text-white">Compromissos</p>
        <div className="grid grid-cols-4 gap-2">
          <Stat value={thisMonth.length}  label="Total"     color="text-white" />
          <Stat value={paid.length}       label="Pagos"     color="text-emerald-400" />
          <Stat value={pending.length}    label="Pendentes" color="text-slate-400" />
          <Stat value={overdue}           label="Vencidos"  color="text-red-400" />
        </div>
      </div>
    </div>
  )
}

function Stat({ value, label, color }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className={`text-2xl font-black tabular-nums ${color}`}>{value}</span>
      <span className="text-[10px] text-slate-500 text-center leading-tight">{label}</span>
    </div>
  )
}
