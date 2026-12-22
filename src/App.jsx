import { useCallback, useEffect, useRef, useState } from 'react'
import { Map as MapIcon, User } from 'lucide-react'
import { I18nProvider, deviceLang, useI18n } from './i18n/index.jsx'
import { useGame } from './store/GameStore.jsx'
import { builtLevels, getWorld } from './content/registry.js'
import { cx } from './ui/index.jsx'
import Splash from './screens/Splash.jsx'
import Onboarding from './screens/Onboarding.jsx'
import WorldMap from './screens/WorldMap.jsx'
import LevelList from './screens/LevelList.jsx'
import Briefing from './screens/Briefing.jsx'
import Arena from './screens/Arena.jsx'
import Results from './screens/Results.jsx'
import Profile from './screens/Profile.jsx'

const SCREENS = {
  splash: Splash, onboarding: Onboarding, map: WorldMap, world: LevelList,
  briefing: Briefing, arena: Arena, results: Results, profile: Profile,
}
const PUBLIC = ['splash', 'onboarding']
const TABS = [['map', MapIcon], ['profile', User]]
const HOME = { name: 'splash' }

/** Checks a route that came back from browser history, which may be stale. */
function validRoute(r, progress) {
  if (!SCREENS[r?.name]) return HOME
  if (!progress && !PUBLIC.includes(r.name)) return HOME
  if (r.name === 'world' && !getWorld(r.worldId)) return HOME
  if (['briefing', 'arena', 'results'].includes(r.name) && !builtLevels.has(r.levelId)) return HOME
  return r
}

const history = (method, route) => {
  try { window.history[method]({ route }, '') } catch { /* sandboxed frame: the in-app buttons still work */ }
}

/** State-based router. It mirrors screens into browser history so a phone's Back button works. */
function useRoute(progress) {
  const [route, setRoute] = useState(HOME)
  const guard = useRef(null)
  const now = useRef(route)
  useEffect(() => { now.current = route })

  useEffect(() => {
    history('replaceState', HOME)
    const onPop = e => {
      if (guard.current) {
        history('pushState', now.current)
        guard.current()
      } else setRoute(e.state?.route ?? HOME)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const go = useCallback((next, { replace = false } = {}) => {
    history(replace ? 'replaceState' : 'pushState', next)
    setRoute(next)
  }, [])
  return { route: validRoute(route, progress), go, guard }
}

function Tabs({ active, go }) {
  const { t } = useI18n()
  return (
    <nav aria-label={t('nav.label')} className="fixed inset-x-0 bottom-0 z-20 bg-night pb-[env(safe-area-inset-bottom)] md:static md:order-first md:pb-0">
      <div className="mx-auto grid max-w-md grid-cols-2 md:flex md:max-w-5xl md:items-center md:justify-end md:gap-6 md:px-4">
        <span aria-hidden className="hidden grow text-xl font-bold md:block">NetQuest</span>
        {TABS.map(([name, Icon]) => (
          <button
            key={name} type="button" aria-current={active === name ? 'page' : undefined} onClick={() => go({ name })}
            className={cx('flex min-h-16 items-center justify-center gap-2 border-t-2 font-semibold -outline-offset-4 md:border-b-2 md:border-t-0 md:px-2', active === name ? 'border-ink text-ink' : 'border-transparent text-mute')}
          >
            <Icon aria-hidden /> {t(`nav.${name}`)}
          </button>
        ))}
      </div>
    </nav>
  )
}

function Shell({ route, go, guard, setLang }) {
  const { t, lang } = useI18n()
  const { ready, progress, persistent } = useGame()
  const Screen = SCREENS[route.name]
  const tabs = ['map', 'world', 'profile'].includes(route.name)
  const routeKey = JSON.stringify([route.name, route.worldId, route.levelId, route.run])
  const first = useRef(true)

  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => {
    if (!ready) return
    if (first.current) { first.current = false; return }
    window.scrollTo(0, 0)
    document.querySelector('h1')?.focus({ preventScroll: true })
  }, [ready, routeKey])

  if (!ready) return <p role="status" className="p-6">{t('app.loading')}</p>
  return (
    <div className="flex min-h-dvh flex-col">
      {progress && !persistent && <p role="alert" className="bg-hint px-4 py-2 text-center font-bold text-night">{t('store.memory')}</p>}
      <main className={cx('flex w-full grow flex-col', tabs && 'pb-16 md:pb-0')}>
        <Screen key={routeKey} route={route} go={go} guard={guard} setLang={setLang} />
      </main>
      {tabs && <Tabs active={route.name === 'profile' ? 'profile' : 'map'} go={go} />}
    </div>
  )
}

export default function App() {
  const { progress, updateProfile } = useGame()
  const [guest, setGuest] = useState(deviceLang)
  const { route, go, guard } = useRoute(progress)
  const setLang = lang => { setGuest(lang); if (progress) updateProfile({ lang }) }
  return (
    <I18nProvider lang={progress?.profile.lang ?? guest}>
      <Shell route={route} go={go} guard={guard} setLang={setLang} />
    </I18nProvider>
  )
}
