import { Check, Star } from 'lucide-react'
import Avatar from '../art/Avatar.jsx'
import Building from '../art/Building.jsx'
import { getEntry, worldOf, worlds } from '../content/registry.js'
import { useI18n } from '../i18n/index.jsx'
import { levelState, nextTitle, titleFor, worldState } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { Bar, Button, Title, cx } from '../ui/index.jsx'

// Grid positions that snake through the campus: [phone col, phone row, wide col, wide row].
const SPOTS = [[1, 1, 1, 1], [2, 1, 2, 1], [2, 2, 3, 1], [1, 2, 4, 1], [1, 3, 4, 2], [2, 3, 3, 2], [2, 4, 2, 2], [1, 4, 1, 2]]
const cable = (cols, at, from, to) => 'M' + SPOTS.slice(from, to).map(s => `${((s[at] - 0.5) * 100) / cols} ${(s[at + 1] - 0.5) * 100}`).join('L')

/** Striped cable to the buildings that are open, a thin planned route to the rest. */
const Cable = ({ cols, at, rows, open, className }) => (
  <svg aria-hidden className={className} viewBox={`0 0 100 ${rows * 100}`} preserveAspectRatio="none" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d={cable(cols, at, open - 1)} className="stroke-line" strokeWidth="3" strokeDasharray="1 9" vectorEffect="non-scaling-stroke" />
    <path d={cable(cols, at, 0, open)} stroke="#fff" strokeWidth="8" vectorEffect="non-scaling-stroke" />
    <path d={cable(cols, at, 0, open)} className="stroke-cable" strokeWidth="8" strokeLinecap="butt" strokeDasharray="11 11" vectorEffect="non-scaling-stroke" />
  </svg>
)

export default function WorldMap({ go }) {
  const { t, tr } = useI18n()
  const { progress } = useGame()
  const isOpen = l => levelState(progress, l.id) === 'open'
  const mine = worlds.filter(w => w.track === progress.profile.track)
  const next = [...mine, ...worlds].flatMap(w => w.levels).find(isOpen)

  const { xp } = progress
  const title = titleFor(xp), up = nextTitle(xp)
  const firstSoon = worlds.findIndex(w => worldState(progress, w.id).state === 'soon')
  const open = firstSoon < 0 ? worlds.length : Math.max(1, firstSoon)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-4 md:pt-8">
      <header className="flex items-center gap-3">
        <Avatar id={progress.profile.avatar} className="size-12 shrink-0" />
        <div className="min-w-0 grow">
          <div className="flex items-baseline justify-between gap-3">
            <p className="truncate font-semibold">{progress.profile.name}</p>
            <p className="shrink-0 font-bold tabular-nums text-star">{t('xp', { n: xp })}</p>
          </div>
          <p className="mb-1.5 text-mute">{t(`title.${title.id}`)}</p>
          <Bar label={t('xp', { n: xp })} value={up ? (xp - title.xp) / (up.xp - title.xp) : 1} />
        </div>
      </header>

      <section className="sheet mt-5 rounded-3xl p-4 md:p-6">
        {next ? (
          <div className="grid grid-cols-[1fr_6rem] items-center gap-x-4 gap-y-3 md:grid-cols-[9rem_1fr_auto]">
            <p><span className="text-mute">{t('map.next')}</span><br /><span className="text-xl font-bold leading-tight">{tr(getEntry(next.id).title)}</span></p>
            <Building id={worldOf(next.id).id} lit className="w-full md:order-first" />
            <Button className="col-span-2 md:col-span-1 md:px-8" onClick={() => go({ name: 'briefing', levelId: next.id })}>{t('map.go')}</Button>
          </div>
        ) : <p>{t('map.allDone')}</p>}
      </section>

      <Title className="mt-8">{t('map.title')}</Title>
      <ol className="campus mt-4">
        <Cable cols={2} at={0} rows={4} open={open} className="cable-phone" />
        <Cable cols={4} at={2} rows={2} open={open} className="cable-wide" />
        {worlds.map((w, i) => {
          const { state, stars, maxStars } = worldState(progress, w.id)
          const [c, r, cw, rw] = SPOTS[i]
          return (
            <li key={w.id} style={{ '--c': c, '--r': r, '--cw': cw, '--rw': rw }} className="relative flex justify-center px-1 pb-6">
              <button type="button" onClick={() => go({ name: 'world', worldId: w.id })} className="group flex w-full max-w-52 flex-col items-center rounded-2xl">
                <Building id={w.id} lit={state !== 'soon'} className="w-full max-w-44 transition-transform duration-200 group-hover:-translate-y-1" />
                <span className="grid justify-items-center gap-0.5 rounded-lg bg-surface px-1.5 pb-1 pt-1.5">
                  <span className="sr-only">{t('world.n', { n: w.id })}: </span>
                  <span className={cx('text-balance font-semibold leading-tight', state === 'soon' && 'text-mute')}>{tr(w.title)}</span>
                  {state === 'soon'
                    ? <span className="text-mute">{t('world.soon')}</span>
                    : (
                      <span className="flex items-center gap-1.5 tabular-nums">
                        {state === 'done' ? <Check size={18} aria-hidden className="text-ok" /> : <Star size={16} aria-hidden className="fill-star text-star" />}
                        <span aria-hidden>{stars}/{maxStars}</span>
                        <span className="sr-only">{state === 'done' && t('world.done')} {t('world.stars', { n: stars, max: maxStars })}</span>
                      </span>
                    )}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
