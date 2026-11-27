// Muscle evolution (Físico): how each muscle and its exercises moved, month by month. One row per
// muscle with its effective sets a month (lib/muscles.js loadOf, the same "sets" the Stats page
// counts), and under it the exercises that train it most, with their best estimated 1RM a month.
// Pure: the view (views/Evolution.jsx) and the shared picture (lib/evolution-card.js) read it.
import { MUSCLES, musclesOf } from './muscles.js'
import { EXIDX } from './exercises.js'
import { isWarmupRow } from './workout-model.js'
import { bestSetOf, DEFAULT_FORMULA } from './onerm.js'

/** "YYYY-MM" of an ISO day. */
export const monthOf = iso => String(iso || '').slice(0, 7)

/** The last `n` months ending with the one `today` is in, oldest first, as "YYYY-MM". */
export function lastMonths(n, today) {
  const [y, m] = monthOf(today).split('-').map(Number)
  const out = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(y, m - 1 - i, 1))
    out.push(d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'))
  }
  return out
}

// The muscles an exercise trains most: those at its top weight (a bench press is chest, not the
// triceps it also works). An exercise with no muscle data has none and stays out of the table.
export function mainMusclesOf(source) {
  const m = musclesOf(source)
  const top = Math.max(0, ...Object.values(m))
  if (!top) return []
  return Object.keys(m).filter(slug => m[slug] >= top * 0.99)
}

const workSets = e => (e.sets || []).filter(s => s && s.done && !isWarmupRow(s))

/**
 * `workouts` as stored (S.workouts). Returns
 * { months, rows: [{ muscle, sets: [n per month], total, exercises: [{ id, name, sets, best, record }] }] }
 * `best` is the best estimated 1RM per month (null for a month without one) and `record` the best
 * of all time inside the range. Rows keep the body's head-to-toe order and leave out muscles
 * with nothing in the range. `nameOf(id, entry)` names an exercise (the view passes the app's).
 */
export function muscleEvolution(workouts, { months = 6, today, formula = DEFAULT_FORMULA, nameOf = id => id } = {}) {
  const keys = lastMonths(months, today)
  const col = Object.fromEntries(keys.map((k, i) => [k, i]))
  const byMuscle = {}
  const row = slug => (byMuscle[slug] ||= { muscle: slug, sets: keys.map(() => 0), ex: {} })
  for (const w of workouts || []) {
    const i = col[monthOf(w?.d)]
    if (i === undefined) continue
    for (const e of w.entries || []) {
      const n = workSets(e).length
      if (!n) continue
      const source = (e.exercise || e).muscleWeights ? (e.exercise || e) : (EXIDX[e.id] || e.exercise || e)
      const weights = musclesOf(source)
      for (const slug in weights) row(slug).sets[i] += weights[slug] * n
      const best = bestSetOf(e, formula)
      for (const slug of mainMusclesOf(source)) {
        const r = row(slug)
        const x = (r.ex[e.id] ||= { id: e.id, name: nameOf(e.id, e), sets: keys.map(() => 0), best: keys.map(() => null) })
        x.sets[i] += n
        if (best && (x.best[i] === null || best.est > x.best[i])) x.best[i] = best.est
      }
    }
  }
  const rows = MUSCLES.filter(slug => byMuscle[slug]).map(slug => {
    const r = byMuscle[slug]
    const sets = r.sets.map(v => Math.round(v * 10) / 10)
    const exercises = Object.values(r.ex)
      .map(x => ({ ...x, record: x.best.reduce((a, b) => (b !== null && (a === null || b > a) ? b : a), null) }))
      .sort((a, b) => b.sets.reduce((p, q) => p + q, 0) - a.sets.reduce((p, q) => p + q, 0))
    return { muscle: slug, sets, total: Math.round(sets.reduce((a, b) => a + b, 0) * 10) / 10, exercises }
  }).filter(r => r.total > 0)
  return { months: keys, rows }
}

/** Change from the first month with something to the last one, in percent; null without two. */
export function trendOf(values) {
  const v = (values || []).filter(x => x !== null && x > 0)
  if (v.length < 2) return null
  return Math.round((v[v.length - 1] / v[0] - 1) * 100)
}
