import { Check, Clock, Star } from 'lucide-react'
import Avatar from '../art/Avatar.jsx'
import Building from '../art/Building.jsx'
import { getEntry, worlds } from '../content/registry.js'
import { useI18n } from '../i18n/index.jsx'
import { levelState, titleFor, worldState } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { Button, Title, cx } from '../ui/index.jsx'

// Grid positions that snake through the campus: [phone col, phone row, wide col, wide row].
const SPOTS = [[1, 1, 1, 1], [2, 1, 2, 1], [2, 2, 3, 1], [1, 2, 4, 1], [1, 3, 4, 2], [2, 3, 3, 2], [2, 4, 2, 2], [1, 4, 1, 2]]
const cable = (cols, at) => 'M' + SPOTS.map(s => `${((s[at] - 0.5) * 100) / cols} ${(s[at + 1] - 0.5) * 100}`).join('L')

const Cable = ({ d, rows, className }) => (
  <svg aria-hidden className={className} viewBox={`0 0 100 ${rows * 100}`} preserveAspectRatio="none" fill="none" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round">
    <path d={d} stroke="#f4f7ff" vectorEffect="non-scaling-stroke" />
    <path d={d} stroke="#ff9a4d" strokeLinecap="butt" strokeDasharray="12 12" vectorEffect="non-scaling-stroke" />
  </svg>
)

export default function WorldMap({ go }) {
  const { t, tr } = useI18n()
  const { progress } = useGame()
  const isOpen = l => levelState(progress, l.id) === 'open'
  const mine = worlds.filter(w => w.track === progress.profile.track)
  const next = [...mine, ...worlds].flatMap(w => w.levels).find(isOpen)

  return (
    <div className="mx-auto max-w-5xl py-4">
      <header className="flex items-center gap-3">
        <Avatar id={progress.profile.avatar} className="size-14 shrink-0" />
        <div className="min-w-0 grow">
          <p className="truncate font-bold">{progress.profile.name}</p>
          <p className="text-mute">{t(`title.${titleFor(progress.xp).id}`)}</p>
        </div>
        <p className="shrink-0 rounded-xl bg-night px-3 py-2 font-extrabold text-star">{t('xp', { n: progress.xp })}</p>
      </header>

      <section className="mt-4 grid items-center gap-3 rounded-2xl bg-night p-4 sm:grid-cols-[1fr_auto]">
        {next ? (
          <>
            <p><span className="text-mute">{t('map.next')}</span><br /><b className="text-lg">{tr(getEntry(next.id).title)}</b></p>
            <Button onClick={() => go({ name: 'briefing', levelId: next.id })}>{t('map.go')}</Button>
          </>
        ) : <p>{t('map.allDone')}</p>}
      </section>

      <Title className="mt-6">{t('map.title')}</Title>
      <ol className="campus mt-2">
        <Cable d={cable(2, 0)} rows={4} className="cable-phone" />
        <Cable d={cable(4, 2)} rows={2} className="cable-wide" />
        {worlds.map((w, i) => {
          const { state, stars, maxStars } = worldState(progress, w.id)
          const [c, r, cw, rw] = SPOTS[i]
          return (
            <li key={w.id} style={{ '--c': c, '--r': r, '--cw': cw, '--rw': rw }} className="relative flex p-1.5 pb-5">
              <button type="button" onClick={() => go({ name: 'world', worldId: w.id })} className="group flex w-full flex-col items-center rounded-2xl">
                <Building id={w.id} lit={state !== 'soon'} className="w-full max-w-52 transition-transform duration-200 group-hover:-translate-y-1" />
                <span className={cx('-mt-1 grid w-full max-w-56 grow content-start gap-0.5 rounded-xl px-2 py-2', state === 'soon' ? 'bg-panel' : 'bg-ink text-night')}>
                  <span className="sr-only">{t('world.n', { n: w.id })}: </span>
                  <b className="leading-tight">{tr(w.title)}</b>
                  {state === 'soon'
                    ? <span className="flex items-center justify-center gap-1.5 text-mute"><Clock size={16} aria-hidden /> {t('world.soon')}</span>
                    : (
                      <span className="flex items-center justify-center gap-1.5 font-bold">
                        {state === 'done' ? <Check size={18} aria-hidden /> : <Star size={18} aria-hidden className="fill-cable text-cable" />}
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
