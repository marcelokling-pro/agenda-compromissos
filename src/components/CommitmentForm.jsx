import { useState, useEffect } from 'react'
import { Button } from './ui/Button'
import { CATEGORIES, RECURRENCE } from '@/lib/utils'

const empty = { name: '', value: '', dueDay: '', dueDate: '', recurrence: 'mensal', category: 'outros', notes: '', notify: true }

const inputCls = 'h-10 px-3 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors'
const labelCls = 'text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide'

export function CommitmentForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || empty)

  useEffect(() => { setForm(initial || empty) }, [initial])

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    onSave({
      ...form,
      value: parseFloat(String(form.value).replace(',', '.')) || 0,
      dueDay: form.recurrence === 'mensal' ? parseInt(form.dueDay) || 1 : null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Nome */}
      <div className="flex flex-col gap-1.5">
        <label className={labelCls}>Nome *</label>
        <input className={inputCls} placeholder="Ex: Aluguel, Plano de saúde…" value={form.name} onChange={e => set('name', e.target.value)} autoFocus required />
      </div>

      {/* Valor + Recorrência */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className={labelCls}>Valor (R$)</label>
          <input className={inputCls} placeholder="0,00" value={form.value} onChange={e => set('value', e.target.value)} inputMode="decimal" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={labelCls}>Recorrência</label>
          <select className={inputCls} value={form.recurrence} onChange={e => set('recurrence', e.target.value)}>
            {RECURRENCE.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>
      </div>

      {/* Vencimento */}
      {form.recurrence === 'mensal' && (
        <div className="flex flex-col gap-1.5">
          <label className={labelCls}>Dia do vencimento</label>
          <input className={inputCls} type="number" min={1} max={31} placeholder="Ex: 10" value={form.dueDay} onChange={e => set('dueDay', e.target.value)} />
        </div>
      )}
      {(form.recurrence === 'anual' || form.recurrence === 'unica') && (
        <div className="flex flex-col gap-1.5">
          <label className={labelCls}>Data de vencimento</label>
          <input className={inputCls} type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
        </div>
      )}

      {/* Categoria */}
      <div className="flex flex-col gap-2">
        <label className={labelCls}>Categoria</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              type="button"
              onClick={() => set('category', cat.value)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium border transition-all"
              style={form.category === cat.value
                ? { backgroundColor: cat.color, color: '#fff', borderColor: cat.color }
                : { backgroundColor: cat.color + '15', color: cat.color, borderColor: cat.color + '30' }
              }
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Observação */}
      <div className="flex flex-col gap-1.5">
        <label className={labelCls}>Observação</label>
        <textarea
          className={inputCls + ' h-auto py-2 resize-none'}
          rows={2}
          placeholder="Opcional…"
          value={form.notes}
          onChange={e => set('notes', e.target.value)}
        />
      </div>

      {/* Notificações */}
      <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
        <span className="text-sm text-slate-700 dark:text-slate-300">Notificações (email + SMS)</span>
        <div
          className={`w-11 h-6 rounded-full transition-colors shrink-0 ${form.notify ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}
          onClick={() => set('notify', !form.notify)}
        >
          <div className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${form.notify ? 'translate-x-5' : 'translate-x-0.5'}`} />
        </div>
      </label>

      {/* Ações */}
      <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <Button type="button" variant="secondary" className="flex-1" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" className="flex-1">{initial ? 'Salvar' : 'Adicionar'}</Button>
      </div>
    </form>
  )
}
