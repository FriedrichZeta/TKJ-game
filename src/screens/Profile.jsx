import { useRef, useState } from 'react'
import { Check, Copy, Pencil } from 'lucide-react'
import Avatar from '../art/Avatar.jsx'
import frameworks from '../content/frameworks.json'
import { builtLevels } from '../content/registry.js'
import { useI18n } from '../i18n/index.jsx'
import { encodeProgress, nextTitle, titleFor } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { Bar, Button, Dialog, Field, LangPicker, Sheet, Title, cx } from '../ui/index.jsx'
import ImportProgress from './ImportProgress.jsx'

const Panel = ({ title, children }) => (
  <section className="grid min-w-0 content-start gap-3">
    <h2 className="text-[1.375rem] font-bold">{title}</h2>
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
      <Button kind="second" onClick={copy}>{status === 'copied' ? <Check aria-hidden /> : <Copy aria-hidden />} {t(status === 'copied' ? 'prof.copied' : 'prof.copy')}</Button>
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
    <>
      <header className="band max-w-4xl pb-7 pt-5 md:pt-10">
        <div className="flex items-center gap-4">
          <Avatar id={profile.avatar} className="size-20 shrink-0 md:size-24" />
          <div className="min-w-0 grow">
            <Title className="break-words">{profile.name}</Title>
            <p className="font-semibold">{t(`title.${title.id}`)}</p>
            <p className="text-mute">{t(`track.${profile.track}`)}{profile.classCode && ` · ${profile.classCode}`}</p>
          </div>
          <button type="button" className="btn-icon self-start bg-panel" aria-label={t('prof.edit')} title={t('prof.edit')} onClick={() => go({ name: 'onboarding' })}><Pencil size={20} aria-hidden /></button>
        </div>
        <dl className="mt-6 grid grid-cols-[auto_auto_1fr] gap-x-8 md:gap-x-12">
          {[[t('prof.xp'), xp, 'text-star'], [t('prof.stars'), `${stars}/${builtLevels.size * 3}`], [t('prof.levels'), `${played.filter(l => l.stars).length}/${builtLevels.size}`]].map(([label, value, color]) => (
            <div key={label} className="flex flex-col-reverse"><dt className="text-mute">{label}</dt><dd className={cx('text-3xl font-bold tabular-nums', color)}>{value}</dd></div>
          ))}
        </dl>
        <div className="mt-5">
          <Bar label={t('xp', { n: xp })} value={next ? (xp - title.xp) / (next.xp - title.xp) : 1} />
          <p className="mt-2 text-mute">{next ? t('prof.toNext', { n: next.xp - xp, title: t(`title.${next.id}`) }) : t('prof.top')}</p>
        </div>
        <div className="mt-5"><LangPicker value={lang} onChange={setLang} /></div>
      </header>

      <Sheet className="max-w-4xl gap-10">
        <Panel title={t('prof.mastery')}>
          {mastery.length ? (
            <div className="grid gap-x-10 gap-y-4 md:grid-cols-2">
              {mastery.map(([d, v]) => (
                <div key={d}>
                  <p className="mb-1.5 flex justify-between gap-3"><span>{tr(frameworks.domains[d])}</span><span className="font-semibold tabular-nums">{Math.round(v * 100)}%</span></p>
                  <Bar label={tr(frameworks.domains[d])} value={v} />
                </div>
              ))}
            </div>
          ) : (
            <>
              <p className="text-mute">{t('prof.masteryEmpty')}</p>
              <Button className="justify-self-start" onClick={() => go({ name: 'map' })}>{t('prof.play')}</Button>
            </>
          )}
        </Panel>
        <div className="grid gap-10 border-t border-line pt-8 md:grid-cols-2">
          <ExportPanel progress={progress} key={`x${imports}`} />
          <Panel title={t('imp.title')}><ImportProgress key={imports} onDone={() => { setImports(imports + 1); window.scrollTo(0, 0) }} /></Panel>
        </div>
        <div className="border-t border-line pt-4"><button type="button" className="btn-link text-bad" onClick={() => setDeleting(true)}>{t('prof.reset')}</button></div>
      </Sheet>

      <Dialog
        open={deleting} onClose={() => setDeleting(false)} title={t('prof.reset')}
        actions={<>
          <Button kind="second" onClick={() => setDeleting(false)}>{t('prof.keep')}</Button>
          <Button kind="danger" onClick={() => { reset(); go({ name: 'splash' }, { replace: true }) }}>{t('prof.resetYes', { name: profile.name })}</Button>
        </>}
      >
        {t('prof.resetText', { name: profile.name })}
      </Dialog>
    </>
  )
}
