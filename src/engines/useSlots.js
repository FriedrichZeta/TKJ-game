import { useEffect, useRef, useState } from 'react'
import { scramble, useDrag } from './shared.jsx'

/**
 * Shared play for engines that put items into ordered slots (SQ and CR).
 * `items` are in the right order. The first check sets the score; after it,
 * right items lock, wrong ones return to the tray, and the player goes on.
 * `place(i)` names slot i for the results screen.
 */
export function useSlots(items, place) {
  const total = items.length
  const byId = id => items.find(i => i.id === id)
  const [pile] = useState(() => scramble(items.map(i => i.id)))
  const [slots, setSlots] = useState(() => Array(total).fill(null))
  const [locked, setLocked] = useState(() => new Set())
  const [first, setFirst] = useState(null) // {score, mistakes} from the first check
  const [last, setLast] = useState(null) // {slots, wrong} from the latest check

  // The pressed button disappears or goes disabled, so hand focus to the next step.
  const root = useRef(null)
  const refocus = useRef(false)
  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    root.current.querySelector('[data-next]')?.focus({ preventScroll: true })
  })

  /** Puts an item in a slot; an item already there swaps places or goes back to the tray. */
  function put(id, slot) {
    if (locked.has(slots[slot])) return
    setSlots(s => {
      const next = [...s]
      const from = next.indexOf(id)
      if (from >= 0) next[from] = next[slot]
      next[slot] = id
      return next
    })
  }
  const { drag, start } = useDrag((id, slot) => put(id, Number(slot)))

  function check() {
    refocus.current = true
    const right = slots.filter((id, i) => id === items[i].id)
    const wrong = slots.filter((id, i) => id !== items[i].id)
    if (!first) {
      setFirst({
        score: right.length,
        mistakes: wrong.map(id => ({
          id, prompt: byId(id).text, given: [place(slots.indexOf(id))],
          correct: [place(items.findIndex(x => x.id === id))], explain: byId(id).explain,
        })),
      })
    }
    setLocked(new Set(right))
    setLast({ slots, wrong })
    setSlots(s => s.map((id, i) => (id === items[i].id ? id : null)))
  }

  return {
    root, total, byId, slots, locked, first, last, drag, start, check,
    tray: pile.filter(id => !slots.includes(id)),
    done: locked.size === total,
    fill: id => { refocus.current = true; put(id, slots.indexOf(null)) },
    takeBack: id => { refocus.current = true; setSlots(s => s.map(x => (x === id ? null : x))) },
  }
}
