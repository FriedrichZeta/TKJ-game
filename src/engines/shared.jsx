import { useEffect, useRef, useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { useI18n } from '../i18n/index.jsx'
import { HINT_COST } from '../store/progress.js'
import { ActionBar } from '../ui/index.jsx'

export function shuffle(list, rng = Math.random) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Shuffles until the order differs from the given one, so a puzzle never starts solved. */
export function scramble(list) {
  if (list.length < 2) return [...list]
  let out
  do out = shuffle(list)
  while (out.every((x, i) => x === list[i]))
  return out
}

export function useElapsed() {
  const [start] = useState(() => performance.now())
  return () => Math.round(performance.now() - start)
}

/** Hints already shown, then the action bar: hint on the left, main action on the right. */
export function EngineFooter({ hints, shown, hintsLeft, onHint, children }) {
  const { t, tr } = useI18n()
  const more = shown < hints.length && hintsLeft > 0
  return (
    <>
      <div role="status" className="pb-6 pt-4">
        {shown > 0 && (
          <ul className="pop grid gap-2 rounded-2xl bg-hint-soft p-4">
            {hints.slice(0, shown).map((h, i) => (
              <li key={i} className="flex gap-2"><Lightbulb aria-hidden className="mt-0.5 shrink-0 text-hint" />{tr(h)}</li>
            ))}
          </ul>
        )}
      </div>
      <ActionBar>
        {onHint && hintsLeft + shown > 0 && (
          <button
            type="button" className="btn btn-hint shrink-0 px-4" disabled={!more} onClick={onHint}
            aria-label={more ? t('hint.useLabel', { cost: HINT_COST, n: hintsLeft }) : t('hint.none')}
          >
            <Lightbulb size={20} aria-hidden /> {t('hint.use')} <span className="tabular-nums">{hintsLeft}</span>
          </button>
        )}
        <div className="grid min-w-0 grow">{children}</div>
      </ActionBar>
    </>
  )
}

const EDGE = 70

/**
 * Pointer dragging onto elements marked data-drop="…". Always an extra: every
 * drag also has a tap and keyboard route. Touch drags start on the grip
 * (data-grip) only, so swiping over an item still scrolls the page.
 */
export function useDrag(onDrop) {
  const [drag, setDrag] = useState(null)
  const drop = useRef(onDrop)
  useEffect(() => { drop.current = onDrop })
  const stop = useRef(null)
  useEffect(() => () => stop.current?.(), [])

  const start = id => e => {
    if (e.button || (e.pointerType === 'touch' && !e.target.closest('[data-grip]'))) return
    stop.current?.()
    const from = { x: e.clientX, y: e.clientY }
    const width = e.currentTarget.getBoundingClientRect().width
    let at = from, moving = false, frame = 0
    const over = () => document.elementFromPoint(at.x, at.y)?.closest('[data-drop]')?.dataset.drop ?? null

    const autoScroll = () => {
      const dy = at.y < EDGE ? -8 : at.y > innerHeight - EDGE ? 8 : 0
      if (dy) window.scrollBy(0, dy)
      frame = requestAnimationFrame(autoScroll)
    }
    const move = ev => {
      at = { x: ev.clientX, y: ev.clientY }
      if (!moving && Math.hypot(at.x - from.x, at.y - from.y) < 8) return
      if (!moving) { moving = true; autoScroll() }
      setDrag({ id, width, ...at, over: over() })
    }
    const end = ev => {
      const target = moving && ev.type === 'pointerup' ? over() : null
      if (moving) {
        // The browser may still fire a click on the item that was dragged.
        const swallow = c => { c.stopPropagation(); c.preventDefault() }
        window.addEventListener('click', swallow, { capture: true, once: true })
        setTimeout(() => window.removeEventListener('click', swallow, true))
      }
      stop.current()
      if (target != null) drop.current(id, target)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    stop.current = () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      stop.current = null
      setDrag(null)
    }
  }
  return { drag, start }
}

export function Ghost({ drag, children }) {
  if (!drag) return null
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-50 rounded-xl bg-ink px-4 py-3 font-semibold text-surface shadow-xl"
      style={{ maxWidth: Math.min(drag.width, 320), transform: `translate(${drag.x}px, ${drag.y}px) translate(-50%, -50%) rotate(-2deg)` }}
    >
      {children}
    </div>
  )
}
