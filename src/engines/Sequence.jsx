import { useState } from 'react'
import { Check, GripVertical } from 'lucide-react'
import { useI18n } from '../i18n/index.jsx'
import { Button, Feedback, cx } from '../ui/index.jsx'
import { EngineFooter, Ghost, useElapsed } from './shared.jsx'
import { useSlots } from './useSlots.js'

/**
 * SQ engine. config: {prompt, items (in the right order), first, last, countDown, hints}.
 * The score is how many items sit in the right slot on the first check;
 * after that the player keeps going until the order is right.
 */
export default function Sequence({ config, hintsLeft = 0, onComplete }) {
  const { t, tr } = useI18n()
  const elapsed = useElapsed()
  const number = i => (config.countDown ? config.items.length - i : i + 1)
  const { root, total, byId, slots, locked, first, last, tray, done, drag, start, check, fill, takeBack } =
    useSlots(config.items, i => ({ key: 'sq.position', vars: { n: number(i) } }))
  const [shown, setShown] = useState(0)
  const wrong = last?.wrong
  // Show what is placed plus the next free slot, so slots and tray fit one phone screen.
  const upTo = Math.max(slots.indexOf(null), slots.findLastIndex(Boolean))

  return (
    <div ref={root} className="flex grow flex-col">
      <h2 className="text-[1.375rem] font-bold leading-tight">{tr(config.prompt)}</h2>
      {!last && tray.length === total && <p className="mt-1 text-mute">{t('sq.how')}</p>}

      <p className="mt-4 text-mute">{tr(config.first)}</p>
      <ol className="my-1 grid gap-1.5">
        {slots.map((id, i) => {
          if (i > upTo) return null
          const ok = locked.has(id)
          const item = id && tr(byId(id).text)
          return (
            <li key={i}>
              <button
                type="button" data-drop={i} disabled={ok || !id}
                onPointerDown={id && !ok ? start(id) : undefined}
                onClick={() => takeBack(id)}
                aria-label={t(ok ? 'sq.slotLocked' : id ? 'sq.slotFilled' : 'sq.slot', { n: number(i), item })}
                className={cx('slot', id && 'slot-full', ok && 'slot-ok', drag?.over === String(i) && !ok && 'drop-over', drag?.id === id && id && 'opacity-40')}
              >
                <span className="w-6 shrink-0 text-center font-bold tabular-nums">{number(i)}</span>
                <span className="grow">{item}</span>
                {ok && <Check aria-hidden className="shrink-0 text-ok" />}
                {id && !ok && <span data-grip className="-my-2 -mr-1 grid size-11 shrink-0 touch-none place-items-center"><GripVertical aria-hidden /></span>}
              </button>
            </li>
          )
        })}
      </ol>
      {done && <p className="text-mute">{tr(config.last)}</p>}

      {tray.length > 0 && (
        <div role="group" aria-label={t('sq.items')} className="mt-4 grid gap-1.5">
          {tray.map((id, n) => (
            <button
              key={id} type="button" data-next={n === 0 || undefined} onPointerDown={start(id)}
              onClick={() => fill(id)}
              className={cx('tile py-1 pr-4', drag?.id === id && 'opacity-40')}
            >
              <span data-grip className="grid h-9 w-9 shrink-0 touch-none place-items-center text-mute"><GripVertical size={20} aria-hidden /></span>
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
