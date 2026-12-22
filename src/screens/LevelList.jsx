import { ChevronRight, Lock } from 'lucide-react'
import Building from '../art/Building.jsx'
import frameworks from '../content/frameworks.json'
import { getWorld } from '../content/registry.js'
import { useI18n } from '../i18n/index.jsx'
import { levelState, worldState } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { BackButton, Sheet, Stars, Title, cx } from '../ui/index.jsx'

export default function LevelList({ route, go }) {
  const { t, tr } = useI18n()
  const { progress } = useGame()
  const world = getWorld(route.worldId)
  const { state, built, total } = worldState(progress, world.id)
  const list = world.levels.map(l => ({ ...l, state: levelState(progress, l.id), mine: progress.levels[l.id] }))
  const ready = list.filter(l => l.state !== 'soon')
  const soon = list.filter(l => l.state === 'soon')

  return (
    <>
      <header className="band grid max-w-2xl grid-cols-[1fr_8.5rem] items-end gap-3 pt-3 sm:grid-cols-[1fr_13rem] md:pt-8">
        <div className="self-stretch pb-6">
          <span className="-ml-2 block"><BackButton onClick={() => go({ name: 'map' })} label={t('res.map')} /></span>
          <p className="mt-3 text-mute">{t('world.n', { n: world.id })} · {t(`track.${world.track}`)}</p>
          <Title>{tr(world.title)}</Title>
          <p className="mt-1 text-mute">{t(`world.${state}`, { built, total })}</p>
        </div>
        <Building id={world.id} lit={state !== 'soon'} className="w-full" />
      </header>

      <Sheet className="gap-8">
        {total === 0 && <p>{t(`world.${world.id}`)}</p>}
        {ready.length > 0 && (
          <ol className="-mt-2 divide-y divide-line">
            {ready.map(l => {
              const playable = l.state !== 'locked'
              const body = (
                <>
                  <span className={cx('w-10 shrink-0 text-lg font-bold tabular-nums', !playable && 'text-mute')}>{l.id.startsWith('BOSS') ? t('level.boss') : l.id}</span>
                  <span className="min-w-0 grow">
                    <span className={cx('block text-lg font-semibold leading-tight', !playable && 'text-mute')}>{tr(l.title)}</span>
                    <span className="mt-0.5 block text-mute">{l.state === 'open' ? tr(frameworks.domains[l.domains[0]]) : t(`level.${l.state}`, { n: Math.round((l.mine?.bestScore ?? 0) * 100) })}</span>
                  </span>
                  {l.state === 'done' && <Stars n={l.mine.stars} className="shrink-0" />}
                  {l.state === 'open' && <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cable text-[#1f0f02]"><ChevronRight aria-hidden /></span>}
                  {l.state === 'locked' && <Lock aria-hidden size={20} className="mr-2.5 shrink-0 text-mute" />}
                </>
              )
              const row = 'flex min-h-20 items-center gap-3 py-3 text-left'
              return (
                <li key={l.id}>
                  {playable
                    ? <button type="button" className={cx(row, '-mx-2 w-[calc(100%+1rem)] rounded-xl px-2 hover:bg-panel')} onClick={() => go({ name: 'briefing', levelId: l.id })}>{body}</button>
                    : <div className={row}>{body}</div>}
                </li>
              )
            })}
          </ol>
        )}
        {soon.length > 0 && (
          <section>
            <h2 className="font-semibold">{t('level.soon')}</h2>
            <ul className="mt-2 grid gap-x-8 gap-y-1.5 text-mute sm:grid-cols-2">
              {soon.map(l => <li key={l.id}>{tr(l.title)}</li>)}
            </ul>
          </section>
        )}
      </Sheet>
    </>
  )
}
