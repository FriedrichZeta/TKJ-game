import { useEffect, useRef, useState } from 'react'
import { getConfig, getEntry, getLevel, getPool } from '../content/registry.js'
import { resolveQuestion } from '../generators/index.js'
import { engines } from '../engines/index.js'
import { shuffle } from '../engines/shared.jsx'
import { useI18n } from '../i18n/index.jsx'
import { MAX_HINTS, titleFor } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { BackButton, Button, Dialog, Sheet, Title, cx } from '../ui/index.jsx'

/** The level's stages plus its closing quiz. Pre-test questions are left out when enough others remain. */
export function buildSteps(level, skip = []) {
  const pool = getPool(level.quizPool)
  const fresh = pool.filter(q => !skip.includes(q.id))
  const questions = shuffle(fresh.length >= level.quizCount ? fresh : pool).slice(0, level.quizCount).map(q => resolveQuestion(q))
  return [...level.stages.map(s => ({ engine: s.engine, config: getConfig(s.config) })), { engine: 'QZ', config: { questions }, quiz: true }]
}

export default function Arena({ route, go, guard }) {
  const { t, tr } = useI18n()
  const { progress, finishLevel } = useGame()
  const { levelId, skip } = route
  const [steps] = useState(() => buildSteps(getLevel(levelId), skip))
  const [results, setResults] = useState([])
  const [quitting, setQuitting] = useState(false)
  const root = useRef(null)

  const index = results.length
  const step = steps[index]
  const Engine = engines[step.engine]
  const sum = (list, key) => list.reduce((n, r) => n + r[key], 0)

  // The phone's Back button asks first, like the close button.
  useEffect(() => {
    guard.current = () => setQuitting(true)
    return () => { guard.current = null }
  }, [guard])

  useEffect(() => {
    if (!index) return
    window.scrollTo(0, 0)
    root.current.querySelector('h1').focus({ preventScroll: true })
  }, [index])

  function complete(result) {
    const all = [...results, result]
    if (all.length < steps.length) return setResults(all)
    guard.current = null
    const total = { score: sum(all, 'score'), maxScore: sum(all, 'maxScore'), hintsUsed: sum(all, 'hintsUsed') }
    const { stars, ratio, xpGained, progress: after } = finishLevel(levelId, total)
    const title = titleFor(after.xp).id
    go({
      name: 'results', levelId, run: Date.now(),
      result: { stars, ratio, xpGained, hintsUsed: total.hintsUsed, promoted: title !== titleFor(progress.xp).id ? title : null, mistakes: all.flatMap(r => r.mistakes) },
    }, { replace: true })
  }

  return (
    <div ref={root} className="flex grow flex-col">
      <header className="band flex max-w-2xl items-center gap-2 pb-4 pt-3 md:pb-6 md:pt-8">
        <span className="-ml-2"><BackButton close label={t('nav.close')} onClick={() => setQuitting(true)} /></span>
        <div className="min-w-0 grow">
          <Title size="text-base leading-snug" className="flex items-baseline justify-between gap-3 tracking-normal">
            <span className="min-w-0">{step.quiz ? t('arena.quiz') : tr(getEntry(levelId).title)}</span>
            <span className="shrink-0 font-normal text-mute">{t('arena.step', { n: index + 1, total: steps.length })}</span>
          </Title>
          <div aria-hidden className="mt-2 flex gap-1.5">
            {steps.map((_, i) => <span key={i} className={cx('h-1.5 grow rounded-full', i < index ? 'bg-ok' : i === index ? 'bg-ink' : 'bg-raised')} />)}
          </div>
        </div>
      </header>

      <Sheet bar>
        <Engine key={index} config={step.config} hintsLeft={MAX_HINTS - sum(results, 'hintsUsed')} onComplete={complete} />
      </Sheet>

      <Dialog
        open={quitting} onClose={() => setQuitting(false)} title={t('arena.quitTitle')}
        actions={<>
          <Button onClick={() => setQuitting(false)}>{t('arena.stay')}</Button>
          <Button kind="second" onClick={() => { guard.current = null; go({ name: 'briefing', levelId }, { replace: true }) }}>{t('arena.quit')}</Button>
        </>}
      >
        {t('arena.quitText')}
      </Dialog>
    </div>
  )
}
