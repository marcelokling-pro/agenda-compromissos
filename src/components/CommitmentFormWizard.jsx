import { useState, useEffect } from 'react'
import { X, FileText } from 'lucide-react'
import { Button } from './ui/Button'
import { CATEGORIES, RECURRENCE } from '@/lib/utils'

const STEPS = ['Básico', 'Recorrência', 'Detalhes', 'Notificações']

const empty = { name: '', value: '', dueDay: '', dueDate: '', recurrence: 'mensal', category: 'outros', notes: '', notify: true }

const inputCls = 'h-12 px-4 w-full rounded-2xl border border-slate-700 bg-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors'
const labelCls = 'text-xs font-semibold text-slate-400 uppercase tracking-wide'

function StepDots({ current, total }) {
  return (
    <div className="flex items-center justify-center gap-0 px-4">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className="flex items-center">
          <div className="flex flex-col items-center gap-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i < current ? 'bg-indigo-600 text-white' : i === current ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/30' : 'bg-slate-700 text-slate-500'}`}>
              {i < current ? '✓' : i + 1}
            </div>
            <span className={`text-[9px] font-medium ${i === current ? 'text-indigo-400' : 'text-slate-600'}`}>{STEPS[i]}</span>
          </div>
          {i < total - 1 && (
            <div className={`w-10 h-0.5 mb-4 mx-1 rounded-full transition-all ${i < current ? 'bg-indigo-600' : 'bg-slate-700'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

export function CommitmentFormWizard({ initial, onSave, onCancel }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(initial || empty)

  useEffect(() => { setForm(initial || empty); setStep(0) }, [initial])

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }))

  const handleSubmit = () => {
    if (!form.name.trim()) return
    onSave({
      ...form,
      value: parseFloat(String(form.value).replace(',', '.')) || 0,
      dueDay: form.recurrence === 'mensal' ? parseInt(form.dueDay) || 1 : null,
    })
  }

  const canNext = step === 0 ? form.name.trim() : true

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-4">
        <button onClick={onCancel} className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
          <X size={18} />
        </button>
        <h2 className="text-sm font-semibold text-white">{initial ? 'Editar compromisso' : 'Novo compromisso'}</h2>
        <div className="w-9" />
      </div>

      {/* Steps */}
      <div className="px-5 pb-6">
        <StepDots current={step} total={STEPS.length} />
      </div>

      {/* Conteúdo */}
      <div className="flex-1 overflow-y-auto px-5">
        {step === 0 && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="w-20 h-20 rounded-3xl bg-indigo-600/20 flex items-center justify-center">
                <FileText size={36} className="text-indigo-400" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-bold text-white">Vamos começar</h3>
                <p className="text-sm text-slate-500 mt-1">Informe o nome e o valor do compromisso.</p>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className={labelCls}>Nome</label>
                <input className={inputCls} placeholder="Ex: Aluguel, Plano de saúde…" value={form.name} onChange={e => set('name', e.target.value)} autoFocus />
              </div>
              <div className="flex flex-col gap-2">
                <label className={labelCls}>Valor (R$)</label>
                <input className={inputCls} placeholder="0,00" value={form.value} onChange={e => set('value', e.target.value)} inputMode="decimal" />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className={labelCls}>Recorrência</label>
              <div className="flex flex-col gap-2">
                {RECURRENCE.map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => set('recurrence', r.value)}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border text-left transition-all ${form.recurrence === r.value ? 'border-indigo-500 bg-indigo-500/10 text-white' : 'border-slate-700 bg-slate-800/60 text-slate-400'}`}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${form.recurrence === r.value ? 'border-indigo-500' : 'border-slate-600'}`}>
                      {form.recurrence === r.value && <div className="w-2 h-2 rounded-full bg-indigo-500" />}
                    </div>
                    <span className="text-sm font-medium">{r.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {form.recurrence === 'mensal' && (
              <div className="flex flex-col gap-2">
                <label className={labelCls}>Dia do vencimento</label>
                <input className={inputCls} type="number" min={1} max={31} placeholder="Ex: 10" value={form.dueDay} onChange={e => set('dueDay', e.target.value)} />
              </div>
            )}
            {(form.recurrence === 'anual' || form.recurrence === 'unica') && (
              <div className="flex flex-col gap-2">
                <label className={labelCls}>Data de vencimento</label>
                <input className={inputCls} type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className={labelCls}>Categoria</label>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map(cat => {
                  const Icon = cat.icon
                  const active = form.category === cat.value
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => set('category', cat.value)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${active ? 'border-2' : 'border border-slate-700/40 bg-slate-800/40'}`}
                      style={active ? { borderColor: cat.color, backgroundColor: cat.color + '15' } : {}}
                    >
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: cat.color + '25' }}>
                        <Icon size={17} style={{ color: cat.color }} />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-300 text-center leading-tight">{cat.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className={labelCls}>Observação</label>
              <textarea className={inputCls + ' h-auto py-3 resize-none'} rows={3} placeholder="Opcional…" value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-slate-400">Escolha como deseja ser notificado sobre este compromisso.</p>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Notificações ativas', sub: 'Receber alertas antes do vencimento', field: 'notify' },
              ].map(item => (
                <div key={item.field} className="flex items-center justify-between bg-slate-800/60 border border-slate-700/40 rounded-2xl px-4 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-white">{item.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.sub}</p>
                  </div>
                  <div
                    onClick={() => set(item.field, !form[item.field])}
                    className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${form[item.field] ? 'bg-indigo-600' : 'bg-slate-700'}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${form[item.field] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </div>
                </div>
              ))}
              {form.notify && (
                <div className="bg-slate-800/40 border border-slate-700/40 rounded-2xl p-4 flex flex-col gap-2">
                  {['5 dias antes', '1 dia antes', 'No dia do vencimento'].map(t => (
                    <div key={t} className="flex items-center gap-2 text-sm text-slate-400">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                      {t}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 pb-10 pt-4 flex flex-col gap-2 border-t border-slate-800">
        <Button
          onClick={step < STEPS.length - 1 ? () => setStep(s => s + 1) : handleSubmit}
          disabled={!canNext}
          className="w-full h-13 text-base font-bold rounded-2xl"
        >
          {step < STEPS.length - 1 ? 'Próximo' : initial ? 'Salvar' : 'Adicionar'}
        </Button>
        {step > 0 && (
          <button onClick={() => setStep(s => s - 1)} className="text-sm text-slate-500 text-center py-2 hover:text-slate-300 transition-colors">
            Voltar
          </button>
        )}
        {step === 0 && (
          <button onClick={onCancel} className="text-sm text-slate-500 text-center py-2 hover:text-slate-300 transition-colors">
            Cancelar
          </button>
        )}
      </div>
    </div>
  )
}
