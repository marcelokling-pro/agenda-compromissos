import { useEffect, useCallback } from 'react'
import { useUndoRedo } from './useUndoRedo'

const STORAGE_KEY = 'agenda_compromissos'

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function useCommitments() {
  const { state: commitments, set, undo, redo, canUndo, canRedo } = useUndoRedo(loadFromStorage())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(commitments))
  }, [commitments])

  const add = useCallback((commitment) => {
    const newItem = { ...commitment, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
    set([...commitments, newItem])
    return newItem
  }, [commitments, set])

  const update = useCallback((id, changes) => {
    set(commitments.map(c => c.id === id ? { ...c, ...changes } : c))
  }, [commitments, set])

  const remove = useCallback((id) => {
    set(commitments.filter(c => c.id !== id))
  }, [commitments, set])

  const duplicate = useCallback((id) => {
    const original = commitments.find(c => c.id === id)
    if (!original) return
    const copy = {
      ...original,
      id: crypto.randomUUID(),
      name: `${original.name} (cópia)`,
      paid: false,
      createdAt: new Date().toISOString(),
    }
    set([...commitments, copy])
    return copy
  }, [commitments, set])

  const togglePaid = useCallback((id) => {
    set(commitments.map(c => c.id === id ? { ...c, paid: !c.paid, paidAt: !c.paid ? new Date().toISOString() : null } : c))
  }, [commitments, set])

  return { commitments, add, update, remove, duplicate, togglePaid, undo, redo, canUndo, canRedo }
}
