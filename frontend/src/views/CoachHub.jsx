// Entrenador (Físico, in development): one place for the people and the tools that coach you.
// What exists already is linked: your trainer and what they see (/settings/trainer, needs an
// account on a server that runs with TRAINERS=on, docs/TRAINERS.md), the trainer dashboard for a
// trainer (/trainer) and the AI coach (/coach, when its module is on). What is planned is listed
// so the tab tells the truth about what works today.
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { t } from '../lib/i18n.js'
import { isOn } from '../lib/modules.js'
import Icon from '../components/Icon.jsx'

const PLANNED = () => [
  { icon: 'clipboard', title: t('Routines from your trainer'), text: t('Your trainer sends a routine or a whole programme and it lands in Workout, ready to start.') },
  { icon: 'flame', title: t('Diet and macros with AI'), text: t('Photograph a meal or describe it, get its calories and macros, and see them next to your training.') },
  { icon: 'phoneScreen', title: t('Analysis on the computer'), text: t('Every exercise in detail on a big screen: effort, progression so far, where it is heading, and what to add to your next routine.') },
  { icon: 'chat', title: t('Check-ins and messages'), text: t('A weekly check-in with weight, photos and how it went, and a thread with your trainer.') },
]

function LinkRow({ icon, title, sub, onClick }) {
  return <button className="card fis-coach-row" onClick={onClick}>
    <span className="fis-coach-ic"><Icon name={icon} /></span>
    <div style={{ flex: 1, textAlign: 'start' }}><div style={{ fontWeight: 700 }}>{title}</div><div className="small muted">{sub}</div></div>
    <Icon name="chevronRight" />
  </button>
}

export default function CoachHub() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  return <div className="fis-coach">
    <div className="hdr"><div style={{ flex: 1 }}><h1>{t('Coach')}</h1><div className="sub">{t('In development')}</div></div></div>

    {isOn(S, 'coach') && <LinkRow icon="sparkles" title={t('AI coach')} sub={t('Ask about your training and get changes for your plan')} onClick={() => nav('/coach')} />}
    {user
      ? <>
        <LinkRow icon="personCircle" title={t('My trainer')} sub={t('Connect to a trainer and choose what they see')} onClick={() => nav('/settings/trainer')} />
        <LinkRow icon="clipboard" title={t('Trainer dashboard')} sub={t('For trainers: your members, their workouts and plans')} onClick={() => nav('/trainer')} />
      </>
      : <div className="card"><div style={{ fontWeight: 700, marginBottom: 4 }}>{t('Working with a trainer needs an account')}</div>
        <div className="small muted">{t('The app runs on this phone only for now. Once it is linked to a Físico server, your trainer can send you routines and see what you choose to share.')}</div></div>}

    <h2 className="fis-h2">{t('Coming next')}</h2>
    {PLANNED().map(p => <div key={p.title} className="card fis-coach-row static">
      <span className="fis-coach-ic dim"><Icon name={p.icon} /></span>
      <div style={{ flex: 1 }}><div style={{ fontWeight: 700 }}>{p.title}</div><div className="small muted">{p.text}</div></div>
    </div>)}
  </div>
}
