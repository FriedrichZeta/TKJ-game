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
                onClick={() => takeBack(id)}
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
              onClick={() => fill(id)}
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
