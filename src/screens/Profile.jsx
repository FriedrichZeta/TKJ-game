import { useRef, useState } from 'react'
import { Check, Copy, Pencil } from 'lucide-react'
import Avatar from '../art/Avatar.jsx'
import frameworks from '../content/frameworks.json'
import { builtLevels } from '../content/registry.js'
import { useI18n } from '../i18n/index.jsx'
import { encodeProgress, nextTitle, titleFor } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { Bar, Button, Dialog, Field, LangPicker, Title } from '../ui/index.jsx'
import ImportProgress from './ImportProgress.jsx'

const Panel = ({ title, children }) => (
  <section className="grid content-start gap-3 rounded-2xl bg-panel p-4">
    <h2 className="text-xl font-extrabold">{title}</h2>
    {children}
  </section>
)

function ExportPanel({ progress }) {
  const { t } = useI18n()
  const [status, setStatus] = useState(null) // copied | manual
  const box = useRef(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(box.current.value)
      setStatus('copied')
    } catch {
      box.current.focus()
      box.current.select()
      setStatus('manual')
    }
  }
  return (
    <Panel title={t('prof.export')}>
      <Field label={t('prof.code')} help={t('prof.exportText')}>
        {props => <textarea {...props} ref={box} readOnly rows={3} className="input break-all font-mono" value={encodeProgress(progress)} onFocus={e => e.target.select()} />}
      </Field>
      <Button onClick={copy}>{status === 'copied' ? <Check aria-hidden /> : <Copy aria-hidden />} {t(status === 'copied' ? 'prof.copied' : 'prof.copy')}</Button>
      <p role="status" className={status === 'manual' ? 'text-hint' : 'sr-only'}>{status && t(status === 'manual' ? 'prof.copyManual' : 'prof.copied')}</p>
    </Panel>
  )
}

export default function Profile({ go, setLang }) {
  const { t, tr, lang } = useI18n()
  const { progress, reset } = useGame()
  const [deleting, setDeleting] = useState(false)
  const [imports, setImports] = useState(0)
  const { profile, xp, levels, domainMastery } = progress
  const title = titleFor(xp)
  const next = nextTitle(xp)
  const played = Object.values(levels)
  const stars = played.reduce((n, l) => n + l.stars, 0)
  const mastery = Object.entries(domainMastery)

  return (
    <div className="mx-auto max-w-4xl py-4">
      <section className="rounded-3xl bg-night p-4 sm:p-6">
        <div className="flex items-center gap-4">
          <Avatar id={profile.avatar} className="size-24 shrink-0" />
          <div className="min-w-0">
            <Title className="break-words">{profile.name}</Title>
            <p className="text-lg font-bold text-cable">{t(`title.${title.id}`)}</p>
            <p className="text-mute">{t(`track.${profile.track}`)}{profile.classCode && ` · ${profile.classCode}`}</p>
          </div>
        </div>
        <div className="mt-4 rounded-2xl bg-panel p-4">
          <div className="mb-2 flex flex-wrap justify-between gap-x-4">
            <b className="text-star">{t('xp', { n: xp })}</b>
            <span>{next ? t('prof.toNext', { n: next.xp - xp, title: t(`title.${next.id}`) }) : t('prof.top')}</span>
          </div>
          <Bar label={t('xp', { n: xp })} value={next ? (xp - title.xp) / (next.xp - title.xp) : 1} />
          <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-1">
            <div className="flex gap-2"><dt className="text-mute">{t('prof.stars')}</dt><dd className="font-bold">{stars}/{builtLevels.size * 3}</dd></div>
            <div className="flex gap-2"><dt className="text-mute">{t('prof.levels')}</dt><dd className="font-bold">{played.filter(l => l.stars).length}/{builtLevels.size}</dd></div>
          </dl>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button kind="second" onClick={() => go({ name: 'onboarding' })}><Pencil size={20} aria-hidden /> {t('prof.edit')}</Button>
          <LangPicker value={lang} onChange={setLang} />
        </div>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <Panel title={t('prof.mastery')}>
            {mastery.length ? mastery.map(([d, v]) => (
              <div key={d}>
                <p className="mb-1 flex justify-between gap-3"><span>{tr(frameworks.domains[d])}</span><b>{Math.round(v * 100)}%</b></p>
                <Bar label={tr(frameworks.domains[d])} value={v} />
              </div>
            )) : (
              <>
                <p className="text-mute">{t('prof.masteryEmpty')}</p>
                <Button className="justify-self-start" onClick={() => go({ name: 'map' })}>{t('prof.play')}</Button>
              </>
            )}
          </Panel>
        </div>
        <ExportPanel progress={progress} key={`x${imports}`} />
        <Panel title={t('imp.title')}><ImportProgress key={imports} onDone={() => { setImports(imports + 1); window.scrollTo(0, 0) }} /></Panel>
      </div>
      <button type="button" className="btn-link mt-4 text-bad" onClick={() => setDeleting(true)}>{t('prof.reset')}</button>

      <Dialog
        open={deleting} onClose={() => setDeleting(false)} title={t('prof.reset')}
        actions={<>
          <Button kind="second" onClick={() => setDeleting(false)}>{t('prof.keep')}</Button>
          <Button kind="danger" onClick={() => { reset(); go({ name: 'splash' }, { replace: true }) }}>{t('prof.resetYes', { name: profile.name })}</Button>
        </>}
      >
        {t('prof.resetText', { name: profile.name })}
      </Dialog>
    </div>
  )
}
