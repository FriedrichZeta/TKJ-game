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
    <div className="mx-auto grid min-h-[calc(100dvh-2.5rem)] max-w-5xl content-center items-center gap-x-12 gap-y-4 py-5 md:grid-cols-[1.15fr_1fr]">
      <CampusHero label={t('splash.art')} className="mx-auto max-h-[46dvh] w-full md:max-h-none" />
      <div className="mx-auto grid w-full max-w-sm gap-4 text-center md:text-left">
        <div>
          <Title className="text-5xl tracking-tight">NetQuest</Title>
          <p className="mt-1 text-xl font-bold">{t('app.subtitle')}</p>
          <p className="mt-1 text-mute">{t('app.tagline')}</p>
        </div>
        {importing ? (
          <ImportProgress onDone={() => go({ name: 'map' })} onCancel={() => setImporting(false)} />
        ) : (
          <>
            <Button onClick={() => go({ name: progress ? 'map' : 'onboarding' })}>
              {progress ? t('splash.continue', { name: progress.profile.name }) : t('splash.start')}
            </Button>
            {!progress && <Button kind="second" onClick={() => setImporting(true)}>{t('splash.import')}</Button>}
          </>
        )}
        <div><LangPicker value={lang} onChange={setLang} /></div>
      </div>
    </div>
  )
}
