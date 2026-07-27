import { Bell, ChevronRight } from 'lucide-react'
import { ProgressRing } from '@/components/charts/ProgressRing'
import { CommitmentItem } from '@/components/CommitmentItem'
import { formatCurrency, getDaysUntil, getStatusFromDays, getNextDueDate, MONTH_NAMES } from '@/lib/utils'

export function TodayView({ commitments, onTogglePaid, onViewAll }) {
  const now = new Date()
  const monthName = MONTH_NAMES[now.getMonth()]
  const year = now.getFullYear()

  const month = now.getMonth()
  const thisMonth = commitments.filter(c => {
    if (c.recurrence === 'mensal') return true
    if (!c.dueDate) return false
    const d = new Date(c.dueDate + 'T00:00:00')
    if (c.recurrence === 'anual') return d.getFullYear() === year && d.getMonth() === month
    return d.getMonth() === month && d.getFullYear() === year
  })

  const totalMonth = thisMonth.reduce((s, c) => s + (c.value || 0), 0)
  const totalPaid = thisMonth.filter(c => c.paid).reduce((s, c) => s + (c.value || 0), 0)
  const totalPending = totalMonth - totalPaid
  const pct = totalMonth > 0 ? Math.round((totalPaid / totalMonth) * 100) : 0

  const withDays = commitments
    .filter(c => !c.paid)
    .map(c => ({ ...c, days: getDaysUntil(getNextDueDate(c)) }))
    .filter(c => c.days !== null)
    .sort((a, b) => a.days - b.days)

  const today     = withDays.filter(c => c.days === 0)
  const tomorrow  = withDays.filter(c => c.days === 1)
  const thisWeek  = withDays.filter(c => c.days > 1 && c.days <= 7)
  const nextDue   = withDays[0]

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Hoje</h1>
          <p className="text-sm text-slate-500">{monthName} {year}</p>
        </div>
        <button className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
          <Bell size={17} />
        </button>
      </div>

      {/* Card resumo */}
      <div className="bg-slate-800/60 border border-slate-700/40 rounded-3xl p-5 flex items-center gap-5">
        <ProgressRing pct={pct} size={120} strokeWidth={12} color="#6366f1" trackColor="#1e293b">
          <span className="text-2xl font-black text-white">{pct}%</span>
        </ProgressRing>
        <div className="flex flex-col gap-3 flex-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Resumo do mês</p>
          <div>
            <p className="text-xs text-slate-500">Pagos</p>
            <p className="text-lg font-bold text-emerald-400 tabular-nums">{formatCurrency(totalPaid)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pendentes</p>
            <p className="text-lg font-bold text-orange-400 tabular-nums">{formatCurrency(totalPending)}</p>
          </div>
          <p className="text-xs text-slate-600">Total previsto: {formatCurrency(totalMonth)}</p>
        </div>
      </div>

      {/* Próximo vencimento */}
      {nextDue && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Próximo vencimento</p>
            <button onClick={onViewAll} className="flex items-center gap-0.5 text-xs text-indigo-400 font-medium">
              Ver todos <ChevronRight size={13} />
            </button>
          </div>
          <CommitmentItem commitment={nextDue} days={nextDue.days} onTogglePaid={onTogglePaid} />
        </div>
      )}

      {/* Hoje */}
      {today.length > 0 && (
        <Section title={`Hoje`} count={today.length}>
          {today.map(c => <CommitmentItem key={c.id} commitment={c} days={c.days} onTogglePaid={onTogglePaid} />)}
        </Section>
      )}

      {/* Amanhã */}
      {tomorrow.length > 0 && (
        <Section title="Amanhã" count={tomorrow.length}>
          {tomorrow.map(c => <CommitmentItem key={c.id} commitment={c} days={c.days} onTogglePaid={onTogglePaid} />)}
        </Section>
      )}

      {/* Esta semana */}
      {thisWeek.length > 0 && (
        <Section title="Esta semana" count={thisWeek.length}>
          {thisWeek.map(c => <CommitmentItem key={c.id} commitment={c} days={c.days} onTogglePaid={onTogglePaid} />)}
        </Section>
      )}

      {commitments.length === 0 && (
        <div className="flex flex-col items-center py-16 gap-3 text-slate-600">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-3xl">📋</div>
          <p className="text-slate-400 font-medium">Nenhum compromisso</p>
          <p className="text-sm">Toque em + para começar</p>
        </div>
      )}
    </div>
  )
}

function Section({ title, count, children }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
        {title} <span className="text-slate-600">· {count} compromisso{count !== 1 ? 's' : ''}</span>
      </p>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  )
}
