import { useEffect, useRef, useState } from 'react'
import { Check, GripVertical } from 'lucide-react'
import { useI18n } from '../i18n/index.jsx'
import { Button, Feedback, cx } from '../ui/index.jsx'
import { EngineFooter, Ghost, scramble, useDrag, useElapsed } from './shared.jsx'

/**
 * SQ engine. config: {prompt, items (in the right order), first, last, countDown, hints}.
 * The score is how many items sit in the right slot on the first check;
 * after that the player keeps going until the order is right.
 */
export default function Sequence({ config, hintsLeft = 0, onComplete }) {
  const { t, tr } = useI18n()
  const elapsed = useElapsed()
  const { items } = config
  const total = items.length
  const byId = id => items.find(i => i.id === id)
  const [pile] = useState(() => scramble(items.map(i => i.id)))
  const [slots, setSlots] = useState(() => Array(total).fill(null))
  const [locked, setLocked] = useState(() => new Set())
  const [first, setFirst] = useState(null) // {score, mistakes} from the first check
  const [wrong, setWrong] = useState(null) // ids that were wrong in the latest check
  const [shown, setShown] = useState(0)

  const tray = pile.filter(id => !slots.includes(id))
  const done = locked.size === total
  const number = i => (config.countDown ? total - i : i + 1)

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

  // The pressed button disappears or goes disabled, so hand focus to the next step.
  const root = useRef(null)
  const refocus = useRef(false)
  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    root.current.querySelector('[data-next]')?.focus({ preventScroll: true })
  })

  function check() {
    refocus.current = true
    const right = slots.filter((id, i) => id === items[i].id)
    const bad = slots.filter((id, i) => id !== items[i].id)
    if (!first) {
      setFirst({
        score: right.length,
        mistakes: bad.map(id => {
          const place = i => ({ key: 'sq.position', vars: { n: number(i) } })
          return { id, prompt: byId(id).text, given: [place(slots.indexOf(id))], correct: [place(items.findIndex(x => x.id === id))], explain: byId(id).explain }
        }),
      })
    }
    setLocked(new Set(right))
    setWrong(bad)
    setSlots(s => s.map((id, i) => (id === items[i].id ? id : null)))
  }

  return (
    <div ref={root}>
      <h2 className="text-xl font-bold leading-snug">{tr(config.prompt)}</h2>
      {!done && <p className="mt-1 text-mute">{t('sq.how')}</p>}

      <p className="mt-4 font-bold text-mute">{tr(config.first)}</p>
      <ol className="my-1 grid gap-1.5">
        {slots.map((id, i) => {
          const ok = locked.has(id)
          const item = id && tr(byId(id).text)
          return (
            <li key={i}>
              <button
                type="button" data-drop={i} disabled={ok || !id}
                onPointerDown={id && !ok ? start(id) : undefined}
                onClick={() => { refocus.current = true; setSlots(s => s.map(x => (x === id ? null : x))) }}
                aria-label={t(ok ? 'sq.slotLocked' : id ? 'sq.slotFilled' : 'sq.slot', { n: number(i), item })}
                className={cx('slot', id && 'slot-full', ok && 'slot-ok', drag?.over === String(i) && !ok && 'drop-over', drag?.id === id && id && 'opacity-40')}
              >
                <span className="w-6 shrink-0 text-center text-lg font-extrabold">{number(i)}</span>
                <span className="grow">{item}</span>
                {ok && <Check aria-hidden className="shrink-0 text-ok" />}
                {id && !ok && <span data-grip className="-my-2 -mr-2 grid size-11 shrink-0 touch-none place-items-center"><GripVertical aria-hidden /></span>}
              </button>
            </li>
          )
        })}
      </ol>
      <p className="font-bold text-mute">{tr(config.last)}</p>

      {tray.length > 0 && (
        <div role="group" aria-label={t('sq.items')} className="sticky bottom-0 z-10 -mx-4 mt-3 flex flex-wrap gap-2 bg-night px-4 py-3 sm:mx-0 sm:rounded-2xl">
          {tray.map((id, n) => (
            <button
              key={id} type="button" data-next={n === 0 || undefined} onPointerDown={start(id)}
              onClick={() => { refocus.current = true; put(id, slots.indexOf(null)) }}
              className={cx('flex min-h-12 cursor-grab select-none items-center rounded-xl bg-ink py-1 pr-4 text-left font-bold text-night', drag?.id === id && 'opacity-40')}
            >
              <span data-grip className="grid h-11 w-9 shrink-0 touch-none place-items-center text-panel"><GripVertical size={20} aria-hidden /></span>
              {tr(byId(id).text)}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4">
        <Feedback ok={done} title={wrong && t(done ? 'fb.right' : 'fb.wrong')}>
          {first && wrong && <p>{t(done ? 'sq.done' : 'sq.retry', { n: done ? first.score : total - wrong.length, total })}</p>}
          {wrong?.length > 0 && <ul className="grid list-disc gap-1 pl-5">{wrong.map(id => <li key={id}>{tr(byId(id).explain)}</li>)}</ul>}
        </Feedback>
      </div>

      <EngineFooter hints={config.hints} shown={shown} hintsLeft={hintsLeft - shown} onHint={done ? null : () => setShown(shown + 1)}>
        {done
          ? <Button data-next onClick={() => onComplete({ ...first, maxScore: total, hintsUsed: shown, timeMs: elapsed() })}>{t('stage.continue')}</Button>
          : <Button data-next disabled={tray.length > 0} onClick={check}>{tray.length ? t('sq.left', { n: tray.length }) : t('sq.check')}</Button>}
      </EngineFooter>
      <Ghost drag={drag}>{drag && tr(byId(drag.id).text)}</Ghost>
    </div>
  )
}
