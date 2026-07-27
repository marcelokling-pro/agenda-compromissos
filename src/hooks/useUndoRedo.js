import { useReducer, useCallback } from 'react'

const UNDO = 'UNDO'
const REDO = 'REDO'
const SET = 'SET'

function undoReducer(state, action) {
  const { past, present, future } = state

  switch (action.type) {
    case SET: {
      if (action.payload === present) return state
      return { past: [...past, present], present: action.payload, future: [] }
    }
    case UNDO: {
      if (past.length === 0) return state
      const previous = past[past.length - 1]
      return { past: past.slice(0, -1), present: previous, future: [present, ...future] }
    }
    case REDO: {
      if (future.length === 0) return state
      const next = future[0]
      return { past: [...past, present], present: next, future: future.slice(1) }
    }
    default:
      return state
  }
}

export function useUndoRedo(initialState) {
  const [state, dispatch] = useReducer(undoReducer, {
    past: [],
    present: initialState,
    future: [],
  })

  const set = useCallback((newPresent) => dispatch({ type: SET, payload: newPresent }), [])
  const undo = useCallback(() => dispatch({ type: UNDO }), [])
  const redo = useCallback(() => dispatch({ type: REDO }), [])

  return {
    state: state.present,
    set,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  }
}
