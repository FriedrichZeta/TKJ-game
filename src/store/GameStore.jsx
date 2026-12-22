import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { createStorage } from './storageAdapter.js'
import { applyLevelResult, newProgress, normalizeProgress } from './progress.js'

export function reducer(state, action) {
  switch (action.type) {
    case 'loaded': return { ready: true, progress: action.progress }
    case 'create': return { ...state, progress: newProgress(action.profile) }
    case 'profile': return { ...state, progress: { ...state.progress, profile: { ...state.progress.profile, ...action.profile } } }
    case 'replace': return { ...state, progress: action.progress }
    case 'reset': return { ...state, progress: null }
    default: throw new Error(`Unknown action: ${action.type}`)
  }
}

const Ctx = createContext(null)
export const useGame = () => useContext(Ctx)

export function GameStore({ children }) {
  const [storage] = useState(createStorage)
  const [{ ready, progress }, dispatch] = useReducer(reducer, { ready: false, progress: null })

  useEffect(() => {
    let live = true
    storage.load().then(raw => live && dispatch({ type: 'loaded', progress: normalizeProgress(raw) }))
    return () => { live = false }
  }, [storage])

  // Unreadable saves load as null and are left alone until a new profile replaces them.
  useEffect(() => { if (progress) storage.save(progress) }, [storage, progress])

  const game = useMemo(() => ({
    ready,
    progress,
    persistent: storage.persistent(),
    create: profile => dispatch({ type: 'create', profile }),
    updateProfile: profile => dispatch({ type: 'profile', profile }),
    replace: next => dispatch({ type: 'replace', progress: next }),
    reset: () => { storage.clear(); dispatch({ type: 'reset' }) },
    /** Saves a finished level and returns {stars, ratio, xpGained, progress}. */
    finishLevel(levelId, result) {
      const outcome = applyLevelResult(progress, levelId, result)
      dispatch({ type: 'replace', progress: outcome.progress })
      return outcome
    },
  }), [ready, progress, storage])

  return <Ctx value={game}>{children}</Ctx>
}
