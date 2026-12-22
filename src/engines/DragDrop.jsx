import { useState } from 'react'
import { GripVertical } from 'lucide-react'
import { useI18n } from '../i18n/index.jsx'
import { Button, Feedback, cx } from '../ui/index.jsx'
import { EngineFooter, Ghost, shuffle, useDrag, useElapsed } from './shared.jsx'

/**
 * DD engine. config: {prompt, targets, items: [{target, explain}], hints}.
 * One card at a time, so the card and every target fit on a small phone.
 * A point counts only when the first placement is right.
 */
export default function DragDrop({ config, hintsLeft = 0, onComplete }) {
  const { t, tr } = useI18n()
  const elapsed = useElapsed()
  const [queue, setQueue] = useState(() => shuffle(config.items))
  const [placed, setPlaced] = useState([])
  const [mistakes, setMistakes] = useState([])
  const [last, setLast] = useState(null)
  const [shown, setShown] = useState(0)

  const total = config.items.length
  const card = queue[0]
  const target = id => config.targets.find(x => x.id === id)

  function place(targetId) {
    if (!card) return
    const ok = card.target === targetId
    setLast({ ok, item: card, targetId })
    if (ok) {
      setPlaced(p => [...p, card])
      setQueue(q => q.slice(1))
    } else if (!mistakes.some(m => m.id === card.id)) {
      setMistakes(m => [...m, { id: card.id, prompt: card.text, given: [target(targetId).text], correct: [target(card.target).text], explain: card.explain }])
    }
  }
  const { drag, start } = useDrag((_, targetId) => place(targetId))
  const score = total - mistakes.length

  return (
    <div>
      <h2 className="text-xl font-bold leading-snug">{tr(config.prompt)}</h2>
      <p className="mt-1 text-mute">{card ? t('dd.how') : t('dd.done', { n: score, total })}</p>

      {card && (
        <div className="mt-4" aria-live="polite">
          <div
            key={card.id} onPointerDown={start(card.id)} data-testid="dd-card"
            className={cx('pop flex min-h-20 cursor-grab select-none items-center gap-1 rounded-2xl bg-ink py-3 pl-1 pr-4 text-lg font-bold text-night shadow-lg', drag && 'opacity-40')}
          >
            <span data-grip className="grid size-11 shrink-0 touch-none place-items-center text-panel"><GripVertical aria-hidden /></span>
            <span className="min-w-0">{tr(card.text)}</span>
          </div>
          <div className="mt-1 flex min-h-11 items-center justify-between gap-3">
            <span className="text-mute">{t('dd.count', { n: placed.length, total })}</span>
            {queue.length > 1 && (
              <button type="button" className="btn-link" onClick={() => { setLast(null); setQueue(([a, ...rest]) => [...rest, a]) }}>{t('dd.later')}</button>
            )}
          </div>
        </div>
      )}

      <div className="mt-2 grid grid-cols-2 gap-2">
        {config.targets.map(x => {
          const here = placed.filter(i => i.target === x.id)
          return (
            <button
              key={x.id} type="button" data-drop={x.id} onClick={() => place(x.id)} disabled={!card}
              className={cx('drop', drag?.over === x.id && 'drop-over')}
            >
              <span className="flex items-center justify-between gap-2 font-bold">
                {tr(x.text)}
                {here.length > 0 && <span className="rounded-full bg-ok px-2.5 text-night"><span aria-hidden>{here.length}</span><span className="sr-only">{t('dd.placed', { n: here.length })}</span></span>}
              </span>
              {here.length > 0 && <span className={cx('text-mute', card && 'hidden sm:block')}>{here.map(i => tr(i.text)).join(' · ')}</span>}
            </button>
          )
        })}
      </div>

      <div className="mt-4">
        <Feedback ok={last?.ok} follow={!last?.ok} title={last && t(last.ok ? 'fb.right' : 'fb.wrong')}>
          {last && !last.ok && <p>{t('dd.wrong', { target: tr(target(last.targetId).text) })}</p>}
          {last && <p><b>{tr(last.item.text)}.</b> {tr(last.item.explain)}</p>}
        </Feedback>
      </div>

      <EngineFooter hints={config.hints} shown={shown} hintsLeft={hintsLeft - shown} onHint={card ? () => setShown(shown + 1) : null}>
        {!card && (
          <Button autoFocus onClick={() => onComplete({ score, maxScore: total, mistakes, hintsUsed: shown, timeMs: elapsed() })}>
            {t('stage.continue')}
          </Button>
        )}
      </EngineFooter>
      <Ghost drag={drag}>{card && tr(card.text)}</Ghost>
    </div>
  )
}
