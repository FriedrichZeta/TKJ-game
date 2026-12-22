import { Star } from 'lucide-react'
import { getEntry, worldOf } from '../content/registry.js'
import { useI18n } from '../i18n/index.jsx'
import { HINT_COST, levelState } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { Button, Sheet, Title, cx } from '../ui/index.jsx'

export default function Results({ route, go }) {
  const { t, tr } = useI18n()
  const { progress } = useGame()
  const { levelId, result: r } = route
  const passed = r.stars > 0
  const ids = worldOf(levelId).levels.map(l => l.id)
  const next = passed && ids.slice(ids.indexOf(levelId) + 1).find(id => ['open', 'done'].includes(levelState(progress, id)))
  const again = () => go({ name: 'arena', levelId, run: Date.now() }, { replace: true })
  const say = v => (v?.key ? t(v.key, v.vars) : tr(v))
  const list = values => values.filter(Boolean).map(say).join(', ') || t('res.blank')

  return (
    <>
      <section className="mx-auto w-full max-w-md px-4 pb-8 pt-10 text-center">
        <div role="img" aria-label={t('level.stars', { n: r.stars })} className="flex items-end justify-center gap-1">
          {[1, 2, 3].map(i => (
            <Star
              key={i} aria-hidden size={i === 2 ? 104 : 76} strokeWidth={1.25} style={{ animationDelay: `${i * 90}ms` }}
              className={cx('star-in', i === 2 && 'mb-4', i <= r.stars ? 'fill-star text-star' : 'fill-panel text-line')}
            />
          ))}
        </div>
        <Title size="text-4xl leading-tight" className="mt-4">{t(passed ? 'res.pass' : 'res.fail')}</Title>
        <p className="mt-1 text-mute">{tr(getEntry(levelId).title)}</p>
        {!passed && <p className="mt-3">{t('res.failText')}</p>}
        <dl className="mt-6 grid grid-cols-2 divide-x divide-line">
          <div className="flex flex-col-reverse"><dt className="text-mute">{t('res.score')}</dt><dd className="text-4xl font-bold tabular-nums">{Math.round(r.ratio * 100)}%</dd></div>
          <div className="flex flex-col-reverse"><dt className="text-mute">{t('res.xp')}</dt><dd className="text-4xl font-bold tabular-nums text-star">+{r.xpGained}</dd></div>
        </dl>
        {r.promoted && <p className="mt-6 rounded-xl bg-star p-3 text-lg font-bold text-night">{t('res.promoted', { title: t(`title.${r.promoted}`) })}</p>}
        {passed && r.xpGained === 0 && <p className="mt-4">{t('res.best')}</p>}
        {r.hintsUsed > 0 && <p className="mt-4">{t('res.hints', { n: r.hintsUsed, xp: r.hintsUsed * HINT_COST })}</p>}

        <div className="mt-7 grid gap-2">
          {next && <Button onClick={() => go({ name: 'briefing', levelId: next }, { replace: true })}>{t('res.next')}</Button>}
          {!passed && <Button onClick={again}>{t('res.retry')}</Button>}
          <Button kind={passed && !next ? 'primary' : 'second'} onClick={() => go({ name: 'map' }, { replace: true })}>{t('res.map')}</Button>
          {passed && <button type="button" className="btn-link" onClick={again}>{t('res.retry')}</button>}
        </div>
      </section>

      <Sheet>
        <h2 className="text-[1.375rem] font-bold">{r.mistakes.length ? t('res.mistakes') : t('res.noMistakes')}</h2>
        <ul className="divide-y divide-line">
          {r.mistakes.map((m, i) => (
            <li key={i} className="py-5">
              <p className="text-lg font-semibold leading-snug">{say(m.prompt)}</p>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                <dt className="font-semibold text-bad">{t('res.yours')}</dt><dd>{list(m.given)}</dd>
                <dt className="font-semibold text-ok">{t('res.correct')}</dt><dd>{list(m.correct)}</dd>
              </dl>
              <p className="mt-3 text-mute">{say(m.explain)}</p>
            </li>
          ))}
        </ul>
        <p className={cx('text-mute', r.mistakes.length ? 'border-t border-line pt-5' : 'mt-2')}>{t('res.rule')}</p>
      </Sheet>
    </>
  )
}
