// Entrenamiento (Físico): the workout tab in the way Hevy lays it out. A quick start for an empty
// workout, then the routines in their folders (lib/routine-folders.js), each with its own Start
// button. Building and editing routines stays in Plan's editor (/plan/r/:id); this screen only
// arranges what is there and starts it (components/StartSheets.jsx, the same flow as the tab bar).
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { t, tn } from '../lib/i18n.js'
import { uid } from '../lib/format.js'
import { DEFAULT_GLYPH, glyphOf } from '../lib/glyphs.js'
import { exerciseNameText } from '../lib/format.js'
import { EXIDX } from '../lib/exercises.js'
import { groupRoutines, folderOpen, setFolderOpen } from '../lib/routine-folders.js'
import { startOrPreview, startPickerSheet } from '../components/StartSheets.jsx'
import { Button } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'
import Elapsed from '../components/Elapsed.jsx'

const exNames = r => (r.ex || []).map(e => (EXIDX[e.id] ? exerciseNameText(EXIDX[e.id]) : e.n || e.name || '')).filter(Boolean)

function RoutineCard({ r, nav, busy }) {
  const names = exNames(r)
  return <div className="card fis-routine">
    <div className="row between" style={{ alignItems: 'flex-start', gap: 8 }}>
      <button className="fis-routine-title" onClick={() => nav('/plan/r/' + r.id)}>
        <Icon name={glyphOf(r.emoji)} /> <span>{r.name}</span>
      </button>
      <button className="iconbtn" onClick={() => nav('/plan/r/' + r.id)} aria-label={t('Edit routine')}><Icon name="more" /></button>
    </div>
    <div className="small muted fis-routine-ex">{names.length ? names.join(', ') : t('No exercises yet')}</div>
    <Button variant="primary" disabled={busy || !r.ex.length} onClick={() => startOrPreview([r.id])}>{t('Start routine')}</Button>
  </div>
}

export default function Training() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const [, redraw] = useState(0)
  const groups = groupRoutines(S.routines)
  const busy = !!S.active

  const newRoutine = () => {
    const r = { id: uid(), name: t('New routine'), emoji: DEFAULT_GLYPH, ex: [] }
    update(s => { s.routines.push(r) })
    nav('/plan/r/' + r.id)
  }
  const toggle = name => { setFolderOpen(name, !folderOpen(name)); redraw(n => n + 1) }

  return <div className="fis-training">
    <div className="hdr"><div><h1>{t('Workout')}</h1></div></div>

    {S.active
      ? <button className="card fis-live" onClick={() => nav('/workout')}>
        <span className="fis-live-dot" />
        <div style={{ flex: 1, textAlign: 'start' }}>
          <div style={{ fontWeight: 700 }}>{S.active.name || t('Workout in progress')}</div>
          {S.active.start > 0 && <div className="small muted"><Elapsed start={S.active.start} pausedAt={S.active.pausedAt} /></div>}
        </div>
        <span className="btn primary sm">{t('Resume')}</span>
      </button>
      : <>
        <h2 className="fis-h2">{t('Quick start')}</h2>
        <Button variant="tinted" icon="plus" onClick={() => startOrPreview([])}>{t('Start empty workout')}</Button>
      </>}

    <div className="row between" style={{ marginTop: 28 }}>
      <h2 className="fis-h2" style={{ margin: 0 }}>{t('Routines')}</h2>
      <Button size="sm" variant="ghost" icon="swap" onClick={startPickerSheet} disabled={busy || !S.routines.length}>{t('Pick')}</Button>
    </div>
    <div className="fis-grid2">
      <Button variant="plain" icon="clipboard" onClick={newRoutine}>{t('New routine')}</Button>
      <Button variant="plain" icon="magnifier" onClick={() => nav('/plan/programmes')}>{t('Explore')}</Button>
    </div>
    <div className="fis-grid2">
      <Button variant="plain" icon="calendar" onClick={() => nav('/plan')}>{t('Weekly plan')}</Button>
      <Button variant="plain" icon="dumbbell" onClick={() => nav('/library')}>{t('Exercises')}</Button>
    </div>

    {groups.map(g => {
      if (!g.routines.length) return null
      const open = !g.folder || folderOpen(g.folder)
      return <div key={g.folder || '-'} className="fis-folder">
        {g.folder
          ? <button className="fis-folder-h" onClick={() => toggle(g.folder)} aria-expanded={open}>
            <Icon name={open ? 'chevronDown' : 'chevronRight'} />
            <span style={{ flex: 1, textAlign: 'start' }}>{g.folder}</span>
            <span className="small muted">{tn('{0} routine', '{0} routines', g.routines.length)}</span>
          </button>
          : groups.length > 1 && <div className="fis-folder-h static"><span>{t('My routines')}</span></div>}
        {open && g.routines.map(r => <RoutineCard key={r.id} r={r} nav={nav} busy={busy} />)}
      </div>
    })}
    {!S.routines.length && <div className="card muted" style={{ marginTop: 12 }}>{t('No routines yet. Make one, or explore the starter programmes.')}</div>}
    <div className="small muted" style={{ margin: '16px 4px' }}>{t('To put a routine in a folder, open it and choose Folder.')}</div>
  </div>
}
