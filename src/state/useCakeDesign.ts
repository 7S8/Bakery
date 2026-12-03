import { useEffect, useReducer } from 'react'
import { DEFAULT_DESIGN } from '../data/defaults'
import { designReducer, normalizeDesign } from './designReducer'

const DRAFT_KEY = 'ypc.draft.v1'

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? normalizeDesign(JSON.parse(raw)) : DEFAULT_DESIGN
  } catch {
    return DEFAULT_DESIGN
  }
}

/** Design state with undo history; the draft survives page reloads. */
export function useCakeDesign() {
  const [state, dispatch] = useReducer(designReducer, undefined, () => ({ design: loadDraft(), history: [] }))

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(state.design))
    } catch {
      /* storage full or unavailable — the draft simply isn't persisted */
    }
  }, [state.design])

  return { design: state.design, canUndo: state.history.length > 0, dispatch }
}
