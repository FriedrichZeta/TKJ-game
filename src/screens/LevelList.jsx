import { ChevronRight, Clock, Lock } from 'lucide-react'
import Building from '../art/Building.jsx'
import frameworks from '../content/frameworks.json'
import { getWorld } from '../content/registry.js'
import { useI18n } from '../i18n/index.jsx'
import { levelState, worldState } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { BackButton, Stars, Title, cx } from '../ui/index.jsx'

export default function LevelList({ route, go }) {
  const { t, tr } = useI18n()
  const { progress } = useGame()
  const world = getWorld(route.worldId)
  const { state, built, total } = worldState(progress, world.id)

  return (
    <div className="mx-auto max-w-2xl py-4">
      <BackButton onClick={() => go({ name: 'map' })} label={t('res.map')} />
      <header className="mt-2 grid grid-cols-[1fr_8.5rem] items-end gap-3 sm:grid-cols-[1fr_12rem]">
        <div className="pb-2">
          <p className="text-mute">{t('world.n', { n: world.id })} · {t(`track.${world.track}`)}</p>
          <Title>{tr(world.title)}</Title>
          <p className="mt-1 text-mute">{t(`world.${state}`, { built, total })}</p>
        </div>
        <Building id={world.id} lit={state !== 'soon'} className="w-full" />
      </header>

      {total === 0 && <p className="mt-4 rounded-2xl bg-panel p-4">{t(`world.${world.id}`)}</p>}
      <ol className="mt-3 grid gap-3">
        {world.levels.map(l => {
          const s = levelState(progress, l.id)
          const mine = progress.levels[l.id]
          const playable = s === 'open' || s === 'done'
          const status = t(`level.${s}`, { n: Math.round((mine?.bestScore ?? 0) * 100) })
          const code = l.id.startsWith('BOSS') ? t('level.boss') : l.id
          const body = (
            <>
              <span className={cx('grid h-12 w-14 shrink-0 place-items-center rounded-xl font-extrabold', playable ? 'bg-cable text-night' : 'bg-night text-mute')}>{code}</span>
              <span className="min-w-0 grow">
                <b className="block leading-tight">{tr(l.title)}</b>
                <span className={playable ? 'text-ink' : 'text-mute'}>{status}</span>
                <span className="block text-mute">{l.domains.map(d => <abbr key={d} title={tr(frameworks.domains[d])} className="mr-2 no-underline">{d}</abbr>)}</span>
              </span>
              {s === 'done' ? <Stars n={mine.stars} className="shrink-0" />
                : s === 'open' ? <ChevronRight aria-hidden className="shrink-0" />
                  : s === 'locked' ? <Lock aria-hidden className="shrink-0 text-mute" /> : <Clock aria-hidden className="shrink-0 text-mute" />}
            </>
          )
          const box = 'flex w-full items-center gap-3 rounded-2xl p-3 text-left'
          return (
            <li key={l.id}>
              {playable
                ? <button type="button" className={cx(box, 'bg-raised hover:bg-[#2c579f]')} onClick={() => go({ name: 'briefing', levelId: l.id })}>{body}</button>
                : <div className={cx(box, 'bg-panel')}>{body}</div>}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
