import { TrendingUp, CheckCircle2, Clock, AlertCircle } from 'lucide-react'
import { formatCurrency, getDaysUntil, getStatusFromDays } from '@/lib/utils'

function StatCard({ label, value, sub, icon: Icon, accent }) {
  return (
    <div className={`rounded-2xl border p-4 flex flex-col gap-2 ${accent || 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60'}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</span>
        {Icon && <Icon size={15} className="text-slate-400 dark:text-slate-500" />}
      </div>
      <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums leading-none">{value}</span>
      {sub && <span className="text-xs text-slate-400 dark:text-slate-500">{sub}</span>}
    </div>
  )
}

function getNextDueDate(c) {
  if (c.recurrence === 'mensal') {
    const today = new Date()
    const d = new Date(today.getFullYear(), today.getMonth(), c.dueDay || 1)
    if (d < today) d.setMonth(d.getMonth() + 1)
    return d.toISOString().split('T')[0]
  }
  return c.dueDate || '9999-12-31'
}

export function Dashboard({ commitments }) {
  const now = new Date()
  const month = now.getMonth()
  const year = now.getFullYear()
  const monthName = now.toLocaleString('pt-BR', { month: 'long', year: 'numeric' })

  const thisMonth = commitments.filter(c => {
    if (c.recurrence === 'mensal') return true
    if (!c.dueDate) return false
    const d = new Date(c.dueDate + 'T00:00:00')
    if (c.recurrence === 'anual') return d.getFullYear() === year && d.getMonth() === month
    return d.getMonth() === month && d.getFullYear() === year
  })

  const paid = thisMonth.filter(c => c.paid)
  const pending = thisMonth.filter(c => !c.paid)
  const totalMonth = thisMonth.reduce((s, c) => s + (c.value || 0), 0)
  const totalPaid = paid.reduce((s, c) => s + (c.value || 0), 0)
  const totalPending = pending.reduce((s, c) => s + (c.value || 0), 0)
  const pctPaid = totalMonth > 0 ? Math.round((totalPaid / totalMonth) * 100) : 0

  const overdue = commitments.filter(c => getStatusFromDays(getDaysUntil(getNextDueDate(c)), c.paid) === 'overdue')
  const warning = commitments.filter(c => getStatusFromDays(getDaysUntil(getNextDueDate(c)), c.paid) === 'warning')

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">Resumo</p>
        <p className="text-lg font-bold text-slate-900 dark:text-white capitalize mt-0.5">{monthName}</p>
      </div>

      {/* Barra de progresso */}
      <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-slate-300 font-medium">Progresso do mês</span>
          <span className="font-bold text-slate-900 dark:text-white">{pctPaid}%</span>
        </div>
        <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${pctPaid}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500">
          <span>{formatCurrency(totalPaid)} pago</span>
          <span>{formatCurrency(totalPending)} pendente</span>
        </div>
      </div>

      {/* Cards de stats */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Total no mês" value={formatCurrency(totalMonth)} sub={`${thisMonth.length} compromisso${thisMonth.length !== 1 ? 's' : ''}`} icon={TrendingUp} />
        <StatCard label="Pagos" value={formatCurrency(totalPaid)} sub={`${paid.length} quitado${paid.length !== 1 ? 's' : ''}`} icon={CheckCircle2} />
        <StatCard label="Pendente" value={formatCurrency(totalPending)} sub={`${pending.length} restante${pending.length !== 1 ? 's' : ''}`} icon={Clock} />

        {(overdue.length > 0 || warning.length > 0) ? (
          <div className="rounded-2xl border p-4 bg-red-500/5 dark:bg-red-500/10 border-red-500/20 flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <AlertCircle size={13} className="text-red-400" />
              <span className="text-xs font-medium text-red-400 uppercase tracking-wide">Atenção</span>
            </div>
            {overdue.length > 0 && <p className="text-sm text-red-400 font-semibold">{overdue.length} vencido{overdue.length !== 1 ? 's' : ''}</p>}
            {warning.length > 0 && <p className="text-sm text-amber-400 font-semibold">{warning.length} vence em breve</p>}
          </div>
        ) : (
          <div className="rounded-2xl border p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/20 flex flex-col justify-center items-center">
            <CheckCircle2 size={22} className="text-emerald-400 mb-1" />
            <p className="text-xs text-emerald-400 font-medium text-center">Tudo em dia</p>
          </div>
        )}
      </div>
    </div>
  )
}
