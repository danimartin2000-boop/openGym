// Muscle evolution (Físico): a table of every trained muscle, month by month, in work sets; tap a
// muscle for the exercises that train it most and their best estimated 1RM each month. The share
// button turns the range into a picture for Stories (lib/evolution-card.js). The numbers come from
// lib/muscle-evolution.js.
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { t } from '../lib/i18n.js'
import { EXIDX } from '../lib/exercises.js'
import { MUSCLE_NAME } from '../lib/muscles.js'
import { formulaOf } from '../lib/onerm.js'
import { fmtNum, todayISO, exerciseNameText, MONTHS } from '../lib/format.js'
import { muscleEvolution, trendOf } from '../lib/muscle-evolution.js'
import { evolutionCardImage } from '../lib/evolution-card.js'
import { currentAccent } from '../lib/share-image.js'
import ShareCardSheet from '../components/ShareCard.jsx'
import { Segmented } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'

const nameOf = (id, e) => (EXIDX[id] ? exerciseNameText(EXIDX[id]) : (e?.exercise?.n || e?.n || id))
const monthLabel = key => t(MONTHS[Number(key.slice(5, 7)) - 1])
const cell = v => (v ? fmtNum(Math.round(v)) : '–')

function Trend({ values }) {
  const tr = trendOf(values)
  if (tr === null) return <span className="muted">–</span>
  return <span style={{ color: tr >= 0 ? 'var(--acc-ink)' : 'var(--label-2)', fontWeight: 700 }}>{(tr > 0 ? '+' : '') + tr}%</span>
}

export default function Evolution() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const [months, setMonths] = useState(6)
  const [open, setOpen] = useState(null)
  const data = useMemo(() => muscleEvolution(S.workouts, { months, today: todayISO(), formula: formulaOf(S), nameOf }), [S.workouts, months]) // eslint-disable-line react-hooks/exhaustive-deps
  const unit = S.unit || 'kg'

  const share = () => {
    const sorted = [...data.rows].sort((a, b) => (trendOf(b.sets) ?? -999) - (trendOf(a.sets) ?? -999))
    const records = data.rows.flatMap(r => r.exercises).filter(x => x.record)
      .sort((a, b) => b.record - a.record).filter((x, i, all) => all.findIndex(y => y.id === x.id) === i)
    const model = {
      title: t('My evolution'),
      sub: t('Last {0} months', months),
      months: data.months.map(monthLabel),
      muscles: sorted.map(r => ({ name: t(MUSCLE_NAME[r.muscle] || r.muscle), sets: r.sets })),
      recordsTitle: t('Best lifts (est. 1RM)'),
      records: records.map(x => ({ name: x.name, value: fmtNum(x.record) + ' ' + unit })),
    }
    useUI.getState().openSheet(close => <ShareCardSheet title={t('Share my evolution')} close={close} toast={m => useUI.getState().toast(m)}
      name={`fisico-evolucion-${data.months[data.months.length - 1]}.png`} shareTitle={t('My evolution')}
      render={pref => evolutionCardImage(model, { ...pref, acc: currentAccent() })} deps={[months]} />)
  }

  const th = { padding: '8px 6px', fontSize: 'var(--fs-caption)', color: 'var(--label-2)', fontWeight: 600, textAlign: 'right', whiteSpace: 'nowrap' }
  const td = { padding: '10px 6px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }
  return <>
    <div className="hdr">
      <button className="iconbtn" data-back="/stats" onClick={() => nav('/stats')} aria-label={t('Stats')}><Icon name="chevronLeft" /></button>
      <div style={{ flex: 1, marginInlineStart: 12 }}><h1>{t('Muscle evolution')}</h1><div className="sub">{t('Work sets per month. Tap a muscle to see its exercises.')}</div></div>
      {data.rows.length > 0 && <button className="iconbtn" onClick={share} aria-label={t('Share my evolution')}><Icon name="share" /></button>}
    </div>

    <Segmented value={months} onChange={setMonths}
      options={[{ value: 3, label: t('3 months') }, { value: 6, label: t('6 months') }, { value: 12, label: t('12 months') }]} />

    {!data.rows.length
      ? <div className="card" style={{ marginTop: 16 }}><div className="muted">{t('No workouts in this range yet. Import your history from Hevy in Settings, or log a workout.')}</div></div>
      : <div className="card" style={{ marginTop: 16, padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--fs-subhead)' }}>
          <thead><tr style={{ borderBottom: '1px solid var(--sep)' }}>
            <th style={{ ...th, textAlign: 'left', paddingInlineStart: 16, position: 'sticky', insetInlineStart: 0, background: 'var(--surface)' }}>{t('Muscle')}</th>
            {data.months.map(m => <th key={m} style={th}>{monthLabel(m)}</th>)}
            <th style={{ ...th, paddingInlineEnd: 16 }}>{t('Trend')}</th>
          </tr></thead>
          <tbody>
            {data.rows.map(r => {
              const isOpen = open === r.muscle
              return [
                <tr key={r.muscle} onClick={() => setOpen(isOpen ? null : r.muscle)} style={{ cursor: 'pointer', borderBottom: '1px solid var(--sep)' }} aria-expanded={isOpen}>
                  <td style={{ ...td, textAlign: 'left', paddingInlineStart: 16, fontWeight: 600, position: 'sticky', insetInlineStart: 0, background: 'var(--surface)' }}>
                    <Icon name={isOpen ? 'chevronDown' : 'chevronRight'} /> {t(MUSCLE_NAME[r.muscle] || r.muscle)}
                  </td>
                  {r.sets.map((v, i) => <td key={i} style={{ ...td, color: i === r.sets.length - 1 ? 'var(--label)' : 'var(--label-2)' }}>{cell(v)}</td>)}
                  <td style={{ ...td, paddingInlineEnd: 16 }}><Trend values={r.sets} /></td>
                </tr>,
                ...(isOpen ? r.exercises.map(x => <tr key={r.muscle + x.id} style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--sep)' }}>
                  <td style={{ ...td, textAlign: 'left', paddingInlineStart: 28, whiteSpace: 'normal', minWidth: 140, position: 'sticky', insetInlineStart: 0, background: 'var(--surface-2)' }}>
                    <div>{x.name}</div>
                    {x.record && <div className="small muted">{t('Best est. 1RM')}: {fmtNum(x.record)} {unit}</div>}
                  </td>
                  {x.best.map((v, i) => <td key={i} style={{ ...td, color: v && v === x.record ? 'var(--acc-ink)' : 'var(--label-2)', fontWeight: v && v === x.record ? 700 : 400 }}>{v ? fmtNum(v) : '–'}</td>)}
                  <td style={{ ...td, paddingInlineEnd: 16 }}><Trend values={x.best} /></td>
                </tr>) : []),
                ...(isOpen && !r.exercises.length ? [<tr key={r.muscle + '-none'}><td colSpan={data.months.length + 2} className="small muted" style={{ padding: '10px 28px' }}>{t('Trained only as a helper muscle in this range.')}</td></tr>] : []),
              ]
            })}
          </tbody>
        </table>
      </div>}
    {data.rows.length > 0 && <div className="small muted" style={{ margin: '12px 4px' }}>{t('Open a muscle: the numbers are your best estimated 1RM each month, in {0}. Your record is highlighted.', unit)}</div>}
  </>
}
