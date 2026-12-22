import { useState } from 'react'
import { STANDARDS, WIRES } from '../content/cabling.js'
import { useI18n } from '../i18n/index.jsx'
import { Button, Feedback, cx } from '../ui/index.jsx'
import { EngineFooter, Ghost, useElapsed } from './shared.jsx'
import { useSlots } from './useSlots.js'

const paint = ({ color, striped }, angle = 0) => ({
  background: striped ? `repeating-linear-gradient(${angle}deg, #f4f7ff 0 8px, ${color} 8px 16px)` : color,
})

/** Lights pin by pin, like a real wire-map tester. map[i] is the far-end pin that lights for pin i. */
function Tester({ map }) {
  const { t } = useI18n()
  return (
    <div className="scene rounded-xl bg-surface p-3">
      <p className="font-semibold">{t('cr.tester')}</p>
      <p aria-hidden className="text-mute">{t('cr.main')}</p>
      <ol className="grid grid-cols-8 text-center font-bold">
        {map.map((far, i) => (
          <li key={i} className="star-in" style={{ animationDelay: `${i * 90}ms` }}>
            <span className="sr-only">{t('cr.led', { n: i + 1, m: far + 1 })}</span>
            <span aria-hidden>
              {i + 1}
              <span className={cx('mx-auto my-1 block size-4', far === i ? 'rounded-full bg-ok' : 'rotate-45 bg-bad')} />
              <span className={far === i ? 'text-ok' : 'text-bad'}>{far + 1}</span>
            </span>
          </li>
        ))}
      </ol>
      <p aria-hidden className="text-mute">{t('cr.remote')}</p>
    </div>
  )
}

/**
 * CR engine. config: {prompt, standard: 'T568A' | 'T568B', hints}.
 * The far end of the cable already follows the standard, so the tester shows
 * where each wire really goes. Scored on the first test, one point per wire.
 */
export default function Crimping({ config, hintsLeft = 0, onComplete }) {
  const { t, tr } = useI18n()
  const elapsed = useElapsed()
  const order = STANDARDS[config.standard]
  const [wires] = useState(() => order.map((id, i) => ({
    id, ...WIRES[id],
    explain: {
      en: `In ${config.standard}, ${WIRES[id].text.en.toLowerCase()} goes on pin ${i + 1}.`,
      id: `Di ${config.standard}, ${WIRES[id].text.id.toLowerCase()} dipasang di pin ${i + 1}.`,
    },
  })))
  const { root, total, byId, slots, locked, first, last, tray, done, drag, start, check, fill, takeBack } =
    useSlots(wires, i => ({ key: 'cr.pin', vars: { n: i + 1 } }))
  const [shown, setShown] = useState(0)

  return (
    <div ref={root} className="flex grow flex-col">
      <h2 className="text-[1.375rem] font-bold leading-tight">{tr(config.prompt)}</h2>
      <p className="mt-1 text-mute">{!last && <>{t('cr.how')} </>}{t('cr.view')}</p>

      {/* The plug is full-bleed on phones, so each of the 8 pins stays at least 44 px wide. */}
      <ol className="scene -mx-4 mt-3 grid grid-cols-8 bg-surface sm:mx-0 sm:rounded-2xl sm:px-4">
        {slots.map((id, i) => {
          const ok = locked.has(id)
          const wire = id && byId(id)
          return (
            <li key={i}>
              <button
                type="button" data-drop={i} disabled={ok || !id}
                onPointerDown={id && !ok ? start(id) : undefined} onClick={() => takeBack(id)}
                aria-label={t(ok ? 'cr.locked' : id ? 'cr.filled' : 'cr.empty', { n: i + 1, item: wire && tr(wire.text) })}
                className={cx('flex w-full select-none flex-col items-center pr-2.5 pt-2', drag?.over === String(i) && !ok && 'bg-raised', drag?.id === id && id && 'opacity-40')}
              >
                <span className="h-7 w-5 rounded-b-sm rounded-t bg-star" />
                <span className={cx('font-bold tabular-nums', ok && 'text-ok')}>{i + 1}</span>
                <span className="relative flex h-28 w-full justify-center">
                  {wire
                    ? <><span className="w-3" style={paint(wire)} /><span className="absolute left-[calc(50%+8px)] top-0.5 font-semibold leading-none [writing-mode:vertical-rl]">{tr(wire.text)}</span></>
                    : <span className="w-3 border-2 border-b-0 border-dashed border-edge" />}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      {tray.length > 0 && (
        <div role="group" aria-label={t('cr.wires')} className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {tray.map((id, n) => (
            <button
              key={id} type="button" data-next={n === 0 || undefined} onPointerDown={start(id)} onClick={() => fill(id)}
              className={cx('tile min-h-11 overflow-hidden', drag?.id === id && 'opacity-40')}
            >
              <span data-grip className="mr-2.5 w-9 shrink-0 touch-none self-stretch" style={paint(byId(id), 45)} />
              {tr(byId(id).text)}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4">
        <Feedback ok={done} title={last && t(done ? 'fb.right' : 'fb.wrong')}>
          {last && <Tester key={last.slots.join()} map={last.slots.map(id => order.indexOf(id))} />}
          {last && <p>{t(done ? 'cr.done' : 'cr.retry', { n: done ? first.score : total - last.wrong.length, total })}</p>}
          {last?.wrong.length > 0 && <ul className="grid list-disc gap-1 pl-5">{last.wrong.map(id => <li key={id}>{tr(byId(id).explain)}</li>)}</ul>}
        </Feedback>
      </div>

      <EngineFooter hints={config.hints} shown={shown} hintsLeft={hintsLeft - shown} onHint={done ? null : () => setShown(shown + 1)}>
        {done
          ? <Button data-next onClick={() => onComplete({ ...first, maxScore: total, hintsUsed: shown, timeMs: elapsed() })}>{t('stage.continue')}</Button>
          : <Button data-next disabled={tray.length > 0} onClick={check}>{tray.length ? t('cr.left', { n: tray.length }) : t('cr.check')}</Button>}
      </EngineFooter>
      <Ghost drag={drag}>{drag && tr(byId(drag.id).text)}</Ghost>
    </div>
  )
}
