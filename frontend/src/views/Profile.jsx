// Perfil (Físico): the Hevy-style profile. Who you are and your totals, a bar a week for the last
// three months (time, volume or reps, lib/profile-stats.js), shortcuts to the deeper screens, and
// the feed of your workouts as cards: tap one for its detail, or share it as a picture.
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { t, tn } from '../lib/i18n.js'
import { fmtDate, fmtNum, fmtDur, fmtVol, exerciseNameText, todayISO, MONTHS } from '../lib/format.js'
import { EXIDX } from '../lib/exercises.js'
import { sessionVolume, lifetimeVolume, workoutDuration } from '../lib/history.js'
import { isOn } from '../lib/modules.js'
import { weeklyBuckets, workSetsOf } from '../lib/profile-stats.js'
import { workoutDetailSheet, shareWorkoutSheet } from '../sheets.jsx'
import { Segmented } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'

const nameOfEntry = e => (EXIDX[e.id] ? exerciseNameText(EXIDX[e.id]) : e.exercise?.n || e.n || e.id)
const byNewest = (a, b) => String(b.d).localeCompare(String(a.d)) || (b.start || 0) - (a.start || 0)

function WeekBars({ buckets, metric, unit }) {
  const key = metric === 'time' ? 'minutes' : metric
  const max = Math.max(1, ...buckets.map(b => b[key]))
  const last = buckets[buckets.length - 1]
  const show = v => (metric === 'time' ? fmtDur(v * 60000) || '0' : metric === 'volume' ? fmtVol(Math.round(v), unit) : fmtNum(v))
  return <div className="card fis-weeks">
    <div className="small muted">{t('This week')}</div>
    <div style={{ fontSize: 'var(--fs-title2)', fontWeight: 800 }}>{show(last?.[key] || 0)}</div>
    <div className="fis-bars" role="img" aria-label={t('Last 12 weeks')}>
      {buckets.map((b, i) => <div key={b.week} className="fis-bar-col">
        <div className={'fis-bar' + (i === buckets.length - 1 ? ' on' : '')} style={{ height: Math.max(3, (b[key] / max) * 100) + '%' }} title={b.week + ': ' + show(b[key])} />
      </div>)}
    </div>
    <div className="row between small muted"><span>{t(MONTHS[Number(buckets[0].week.slice(5, 7)) - 1])}</span><span>{t('This week')}</span></div>
  </div>
}

function WorkoutCard({ w, S }) {
  const entries = (w.entries || []).filter(e => workSetsOf(e) > 0)
  const dur = workoutDuration(w)
  return <div className="card fis-feed">
    <button className="fis-feed-main" onClick={() => workoutDetailSheet(w)}>
      <div className="small muted">{fmtDate(w.d, true, true)}</div>
      <div className="fis-feed-title">{w.name || t('Workout')}</div>
      <div className="fis-feed-stats">
        {dur >= 60000 && <div><div className="small muted">{t('Time')}</div><div>{fmtDur(dur)}</div></div>}
        <div><div className="small muted">{t('Volume')}</div><div>{fmtVol(Math.round(sessionVolume(w, S)), S.unit || 'kg')}</div></div>
        {w.prs?.length > 0 && <div><div className="small muted">{t('Records')}</div><div className="fis-gold"><Icon name="trophy" /> {w.prs.length}</div></div>}
      </div>
      <div className="fis-feed-ex">
        {entries.slice(0, 4).map((e, i) => <div key={i} className="small"><span className="muted">{tn('{0} set', '{0} sets', workSetsOf(e))}</span> {nameOfEntry(e)}</div>)}
        {entries.length > 4 && <div className="small muted">{t('and {0} more', entries.length - 4)}</div>}
      </div>
    </button>
    <button className="iconbtn fis-feed-share" onClick={() => shareWorkoutSheet(w)} aria-label={t('Share')}><Icon name="share" /></button>
  </div>
}

export default function Profile() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const [metric, setMetric] = useState('time')
  const [count, setCount] = useState(15)
  const unit = S.unit || 'kg'
  const workouts = useMemo(() => [...(S.workouts || [])].sort(byNewest), [S.workouts])
  const buckets = useMemo(() => weeklyBuckets(S.workouts, { weeks: 12, today: todayISO(), volumeOf: w => sessionVolume(w, S) }), [S.workouts]) // eslint-disable-line react-hooks/exhaustive-deps
  const records = useMemo(() => workouts.reduce((n, w) => n + (w.prs?.length || 0), 0), [workouts])
  const name = String(user?.name || S.profileName || '').trim() || t('My profile')
  const initials = name.split(/\s+/).map(p => p[0]).join('').slice(0, 2).toUpperCase()

  const links = [
    { icon: 'chart', label: t('Statistics'), to: '/stats' },
    { icon: 'dumbbell', label: t('Exercises'), to: '/library' },
    isOn(S, 'body') && { icon: 'ruler', label: t('Measurements'), to: '/measurements' },
    { icon: 'calendar', label: t('Calendar'), to: '/history' },
    { icon: 'chartLine', label: t('Muscle evolution'), to: '/evolution' },
    { icon: 'gear', label: t('Settings'), to: '/settings' },
  ].filter(Boolean)

  return <div className="fis-profile">
    <div className="hdr"><div style={{ flex: 1 }}><h1>{t('Profile')}</h1></div>
      <button className="iconbtn" onClick={() => nav('/settings')} aria-label={t('Settings')}><Icon name="gear" /></button></div>

    <div className="fis-me">
      <div className="fis-avatar">{initials || <Icon name="person" />}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="fis-me-name">{name}</div>
        <div className="fis-me-stats">
          <div><b>{fmtNum(workouts.length)}</b><span>{t('Workouts')}</span></div>
          <div><b>{fmtVol(Math.round(lifetimeVolume(S) / 1000), 't')}</b><span>{t('Lifted')}</span></div>
          <div><b>{fmtNum(records)}</b><span>{t('Records')}</span></div>
        </div>
      </div>
    </div>

    {workouts.length > 0 && <>
      <WeekBars buckets={buckets} metric={metric} unit={unit} />
      <Segmented value={metric} onChange={setMetric}
        options={[{ value: 'time', label: t('Duration') }, { value: 'volume', label: t('Volume') }, { value: 'reps', label: t('Reps') }]} />
    </>}

    <h2 className="fis-h2">{t('Dashboard')}</h2>
    <div className="fis-links">
      {links.map(l => <button key={l.to} className="card fis-link" onClick={() => nav(l.to)}><Icon name={l.icon} /><span>{l.label}</span></button>)}
    </div>

    <h2 className="fis-h2">{t('Workouts')}</h2>
    {!workouts.length && <div className="card muted">{t('Your workouts show up here. Import your history from Hevy in Settings, or log your first one.')}</div>}
    {workouts.slice(0, count).map(w => <WorkoutCard key={w.id || w.d + w.start} w={w} S={S} />)}
    {workouts.length > count && <button className="btn plain" style={{ marginTop: 8 }} onClick={() => setCount(c => c + 15)}>{t('Show more')}</button>}
  </div>
}
