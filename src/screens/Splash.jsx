import { useState } from 'react'
import CampusHero from '../art/CampusHero.jsx'
import { useI18n } from '../i18n/index.jsx'
import { useGame } from '../store/GameStore.jsx'
import { Button, LangPicker, Title } from '../ui/index.jsx'
import ImportProgress from './ImportProgress.jsx'

export default function Splash({ go, setLang }) {
  const { t, lang } = useI18n()
  const { progress } = useGame()
  const [importing, setImporting] = useState(false)
  return (
    <div className="flex grow flex-col overflow-x-clip">
      <div className="flex justify-end px-4 pt-4"><LangPicker value={lang} onChange={setLang} /></div>
      <CampusHero label={t('splash.art')} className="mx-auto mt-1 max-h-[42dvh] min-h-48 w-full overflow-visible md:max-h-[52dvh]" />
      <div className="grow bg-night px-4 pb-8 pt-6">
        <div className="mx-auto grid max-w-sm gap-6 text-center">
          <div>
            <Title size="text-5xl leading-none" className="tracking-tight">NetQuest</Title>
            <p className="mt-2 text-lg font-semibold">{t('app.subtitle')}</p>
            <p className="text-mute">{t('app.tagline')}</p>
          </div>
          {importing ? (
            <ImportProgress onDone={() => go({ name: 'map' })} onCancel={() => setImporting(false)} />
          ) : (
            <div className="grid gap-2">
              <Button onClick={() => go({ name: progress ? 'map' : 'onboarding' })}>
                {progress ? t('splash.continue', { name: progress.profile.name }) : t('splash.start')}
              </Button>
              {!progress && <button type="button" className="btn-link" onClick={() => setImporting(true)}>{t('splash.import')}</button>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
