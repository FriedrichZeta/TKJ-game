import { Star } from 'lucide-react'
import { getEntry, worldOf } from '../content/registry.js'
import { useI18n } from '../i18n/index.jsx'
import { HINT_COST, levelState } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { Button, Title, cx } from '../ui/index.jsx'

export default function Results({ route, go }) {
  const { t, tr } = useI18n()
  const { progress } = useGame()
  const { levelId, result: r } = route
  const passed = r.stars > 0
  const ids = worldOf(levelId).levels.map(l => l.id)
  const next = passed && ids.slice(ids.indexOf(levelId) + 1).find(id => ['open', 'done'].includes(levelState(progress, id)))
  const say = v => (v?.key ? t(v.key, v.vars) : tr(v))
  const list = values => values.filter(Boolean).map(say).join(', ') || t('res.blank')

  return (
    <div className="mx-auto max-w-2xl py-6">
      <section className="rounded-3xl bg-night px-4 py-7 text-center">
        <div role="img" aria-label={t('level.stars', { n: r.stars })} className="flex items-end justify-center gap-2">
          {[1, 2, 3].map(i => (
            <Star
              key={i} aria-hidden size={i === 2 ? 84 : 64} strokeWidth={1.5} style={{ animationDelay: `${i * 90}ms` }}
              className={cx('star-in', i === 2 && 'mb-3', i <= r.stars ? 'fill-star text-star' : 'text-line')}
            />
          ))}
        </div>
        <Title className="mt-3 text-3xl">{t(passed ? 'res.pass' : 'res.fail')}</Title>
        <p className="text-mute">{tr(getEntry(levelId).title)}</p>
        {!passed && <p className="mx-auto mt-2 max-w-md">{t('res.failText')}</p>}
        <dl className="mx-auto mt-5 grid max-w-sm grid-cols-2 gap-3">
          <div className="rounded-2xl bg-panel p-3"><dt className="text-mute">{t('res.score')}</dt><dd className="text-3xl font-extrabold">{Math.round(r.ratio * 100)}%</dd></div>
          <div className="rounded-2xl bg-panel p-3"><dt className="text-mute">{t('res.xp')}</dt><dd className="text-3xl font-extrabold text-star">+{r.xpGained}</dd></div>
        </dl>
        {r.promoted && <p className="mx-auto mt-4 max-w-sm rounded-xl bg-cable p-3 text-lg font-extrabold text-night">{t('res.promoted', { title: t(`title.${r.promoted}`) })}</p>}
        {passed && r.xpGained === 0 && <p className="mt-3">{t('res.best')}</p>}
        {r.hintsUsed > 0 && <p className="mt-3">{t('res.hints', { n: r.hintsUsed, xp: r.hintsUsed * HINT_COST })}</p>}
        <p className="mt-3 text-balance text-mute">{t('res.rule')}</p>
      </section>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {next && <Button className="sm:col-span-2" onClick={() => go({ name: 'briefing', levelId: next }, { replace: true })}>{t('res.next')}</Button>}
        <Button kind={passed ? 'second' : 'primary'} onClick={() => go({ name: 'arena', levelId, run: Date.now() }, { replace: true })}>{t('res.retry')}</Button>
        <Button kind={passed && !next ? 'primary' : 'second'} className={cx(passed && !next && 'max-sm:-order-1')} onClick={() => go({ name: 'map' }, { replace: true })}>{t('res.map')}</Button>
      </div>

      <section className="mt-7">
        <h2 className="text-xl font-extrabold">{r.mistakes.length ? t('res.mistakes') : t('res.noMistakes')}</h2>
        <ul className="mt-3 grid gap-3">
          {r.mistakes.map((m, i) => (
            <li key={i} className="rounded-2xl bg-panel p-4">
              <p className="font-bold">{say(m.prompt)}</p>
              <p className="mt-1"><span className="font-bold text-bad">{t('res.yours')}</span> {list(m.given)}</p>
              <p><span className="font-bold text-ok">{t('res.correct')}</span> {list(m.correct)}</p>
              <p className="mt-2 text-mute">{say(m.explain)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
