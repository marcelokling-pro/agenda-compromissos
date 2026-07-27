import { useState, useEffect, useCallback } from 'react'
import { Plus, Undo2, Redo2 } from 'lucide-react'
import { useCommitments } from './hooks/useCommitments'
import { BottomNav } from './components/layout/BottomNav'
import { CommitmentFormWizard } from './components/CommitmentFormWizard'
import { TodayView } from './views/TodayView'
import { AgendaView } from './views/AgendaView'
import { ResumoView } from './views/ResumoView'
import { AnualView } from './views/AnualView'
import { ConfigView } from './views/ConfigView'
import { getDaysUntil, getStatusFromDays, getNextDueDate } from './lib/utils'
import './index.css'

function Toast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1800)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-slate-800 border border-slate-700 text-white text-xs font-medium px-4 py-2 rounded-full shadow-xl whitespace-nowrap">
      {message}
    </div>
  )
}

export default function App() {
  const { commitments, add, update, remove, duplicate, togglePaid, undo, redo, canUndo, canRedo } = useCommitments()
  const [tab, setTab] = useState('hoje')
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light')
  const [formOpen, setFormOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  const showToast = (msg) => setToast(msg)

  const handleSave = (data) => {
    if (editTarget) { update(editTarget.id, data); showToast('Atualizado') }
    else { add(data); showToast('Compromisso adicionado') }
    setFormOpen(false); setEditTarget(null)
  }

  const handleTogglePaid = (id) => {
    const c = commitments.find(x => x.id === id)
    togglePaid(id)
    showToast(c?.paid ? 'Marcado como pendente' : 'Pago ✓')
  }

  const handleUndo = useCallback(() => { undo(); showToast('Desfeito') }, [undo])
  const handleRedo = useCallback(() => { redo(); showToast('Refeito') }, [redo])

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); if (canUndo) handleUndo() }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); if (canRedo) handleRedo() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [canUndo, canRedo, handleUndo, handleRedo])

  const overdueCount = commitments.filter(c =>
    getStatusFromDays(getDaysUntil(getNextDueDate(c)), c.paid) === 'overdue'
  ).length

  const openNew = () => { setEditTarget(null); setFormOpen(true) }

  return (
    <div className="min-h-dvh bg-slate-950 dark text-white">
      {/* Top bar (undo/redo apenas) */}
      <div className="fixed top-0 inset-x-0 z-30 flex items-center justify-end gap-1 px-4 pt-12 pb-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1">
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="w-8 h-8 rounded-xl bg-slate-800/80 backdrop-blur flex items-center justify-center text-slate-400 disabled:opacity-20 hover:text-white transition-colors"
            title="Desfazer (Ctrl+Z)"
          >
            <Undo2 size={14} />
          </button>
          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className="w-8 h-8 rounded-xl bg-slate-800/80 backdrop-blur flex items-center justify-center text-slate-400 disabled:opacity-20 hover:text-white transition-colors"
            title="Refazer (Ctrl+Y)"
          >
            <Redo2 size={14} />
          </button>
        </div>
      </div>

      {/* Conteúdo das views */}
      <main className="max-w-lg mx-auto px-4 pt-24 pb-28">
        {tab === 'hoje'   && <TodayView  commitments={commitments} onTogglePaid={handleTogglePaid} onViewAll={() => setTab('agenda')} />}
        {tab === 'agenda' && <AgendaView commitments={commitments} onTogglePaid={handleTogglePaid} />}
        {tab === 'resumo' && <ResumoView commitments={commitments} />}
        {tab === 'anual'  && <AnualView  commitments={commitments} />}
        {tab === 'config' && <ConfigView dark={dark} onToggleDark={() => setDark(d => !d)} />}
      </main>

      {/* FAB */}
      {tab !== 'config' && (
        <button
          onClick={openNew}
          className="fixed bottom-20 right-4 w-14 h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl shadow-xl shadow-indigo-900/50 active:scale-95 transition-all flex items-center justify-center z-30"
        >
          <Plus size={22} strokeWidth={2.5} />
        </button>
      )}

      {/* Bottom nav */}
      <BottomNav active={tab} onChange={setTab} overdueCount={overdueCount} />

      {/* Form wizard (full screen) */}
      {formOpen && (
        <CommitmentFormWizard
          initial={editTarget}
          onSave={handleSave}
          onCancel={() => { setFormOpen(false); setEditTarget(null) }}
        />
      )}

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  )
}
