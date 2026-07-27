import { useState } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { CommitmentItem } from '@/components/CommitmentItem'
import { getDaysUntil, getNextDueDate, DAY_NAMES_SHORT, MONTH_NAMES, cn } from '@/lib/utils'

function getWeekDays(baseDate) {
  const d = new Date(baseDate)
  const day = d.getDay()
  const monday = new Date(d)
  monday.setDate(d.getDate() - day)
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    return date
  })
}

export function AgendaView({ commitments, onTogglePaid }) {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [weekBase, setWeekBase] = useState(new Date())
  const weekDays = getWeekDays(weekBase)
  const today = new Date(); today.setHours(0, 0, 0, 0)

  const prevWeek = () => { const d = new Date(weekBase); d.setDate(d.getDate() - 7); setWeekBase(d) }
  const nextWeek = () => { const d = new Date(weekBase); d.setDate(d.getDate() + 7); setWeekBase(d) }

  const hasDueOnDate = (date) => {
    const ds = date.toISOString().split('T')[0]
    return commitments.some(c => getNextDueDate(c) === ds && !c.paid)
  }

  const enriched = commitments
    .map(c => ({ ...c, dueDate: getNextDueDate(c), days: getDaysUntil(getNextDueDate(c)) }))
    .filter(c => c.dueDate)
    .sort((a, b) => a.days - b.days)

  const todayItems = enriched.filter(c => c.days === 0)
  const tomorrowItems = enriched.filter(c => c.days === 1)
  const upcomingItems = enriched.filter(c => c.days > 1 && c.days <= 30)

  const monthStr = `${MONTH_NAMES[weekDays[3].getMonth()]} ${weekDays[3].getFullYear()}`

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Agenda</h1>
        <div className="flex items-center gap-2">
          <button className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400">
            <Search size={15} />
          </button>
        </div>
      </div>

      {/* Calendário semanal */}
      <div className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <button onClick={prevWeek} className="p-1 text-slate-400 hover:text-white transition-colors"><ChevronLeft size={18} /></button>
          <span className="text-sm font-semibold text-white">{monthStr}</span>
          <button onClick={nextWeek} className="p-1 text-slate-400 hover:text-white transition-colors"><ChevronRight size={18} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {DAY_NAMES_SHORT.map(d => (
            <div key={d} className="text-center text-[10px] font-semibold text-slate-600 py-1">{d}</div>
          ))}
          {weekDays.map((date, i) => {
            const isToday = date.getTime() === today.getTime()
            const isSelected = date.toDateString() === selectedDate.toDateString()
            const hasDue = hasDueOnDate(date)
            return (
              <button
                key={i}
                onClick={() => setSelectedDate(date)}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-1.5 rounded-xl transition-all',
                  isSelected ? 'bg-indigo-600' : isToday ? 'bg-slate-700' : 'hover:bg-slate-700/50'
                )}
              >
                <span className={cn('text-sm font-semibold', isSelected ? 'text-white' : isToday ? 'text-indigo-400' : 'text-slate-300')}>
                  {date.getDate()}
                </span>
                <span className={cn('w-1 h-1 rounded-full', hasDue ? (isSelected ? 'bg-white/60' : 'bg-indigo-400') : 'bg-transparent')} />
              </button>
            )
          })}
        </div>
      </div>

      {/* Grupos */}
      {todayItems.length > 0 && (
        <Group label={`HOJE · ${today.getDate().toString().padStart(2,'0')}/${(today.getMonth()+1).toString().padStart(2,'0')}`}>
          {todayItems.map(c => <CommitmentItem key={c.id} commitment={c} days={c.days} onTogglePaid={onTogglePaid} />)}
        </Group>
      )}

      {tomorrowItems.length > 0 && (
        <Group label="AMANHÃ">
          {tomorrowItems.map(c => <CommitmentItem key={c.id} commitment={c} days={c.days} onTogglePaid={onTogglePaid} />)}
        </Group>
      )}

      {upcomingItems.length > 0 && (
        <Group label="PRÓXIMOS DIAS">
          {upcomingItems.map(c => (
            <CommitmentItem key={c.id} commitment={c} days={c.days} onTogglePaid={onTogglePaid} />
          ))}
        </Group>
      )}

      {enriched.length === 0 && (
        <div className="flex flex-col items-center py-16 gap-3 text-slate-600">
          <div className="text-3xl">📅</div>
          <p className="text-slate-400 font-medium">Nenhum vencimento próximo</p>
        </div>
      )}
    </div>
  )
}

function Group({ label, children }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">{label}</p>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  )
}
