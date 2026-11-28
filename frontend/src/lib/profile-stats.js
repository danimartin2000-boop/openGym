// Profile numbers (Físico, views/Profile.jsx): the week-by-week bars of the Hevy-style profile
// (time, volume or reps per week) and a workout's headline for its card in the feed. Pure.
import { workoutDuration } from './history.js'
import { isWarmupRow } from './workout-model.js'

/** The Monday of the week an ISO day falls in, as an ISO day. */
export function mondayOf(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7))
  return date.toISOString().slice(0, 10)
}

const workRows = e => (e.sets || []).filter(s => s && s.done && !isWarmupRow(s))

/** Work reps of a workout (warm-ups left out). */
export const repsOf = w => (w?.entries || []).reduce((n, e) => n + workRows(e).reduce((a, s) => a + (Number(s.r) || 0), 0), 0)

/** Work sets of an entry. */
export const workSetsOf = e => workRows(e).length

/**
 * The last `weeks` weeks ending with the one `today` is in, oldest first:
 * [{ week: 'YYYY-MM-DD' (its Monday), minutes, volume, reps, workouts }].
 * `volumeOf(w)` gives a workout's volume in the user's unit (the view passes sessionVolume).
 */
export function weeklyBuckets(workouts, { weeks = 12, today, volumeOf = () => 0 } = {}) {
  const last = mondayOf(today)
  const out = []
  const at = {}
  for (let i = weeks - 1; i >= 0; i--) {
    const d = new Date(last + 'T00:00:00Z')
    d.setUTCDate(d.getUTCDate() - i * 7)
    const week = d.toISOString().slice(0, 10)
    at[week] = out.length
    out.push({ week, minutes: 0, volume: 0, reps: 0, workouts: 0 })
  }
  for (const w of workouts || []) {
    if (!w?.d) continue
    const i = at[mondayOf(w.d)]
    if (i === undefined) continue
    const b = out[i]
    b.workouts += 1
    b.minutes += Math.round(workoutDuration(w) / 60000)
    b.volume += Number(volumeOf(w)) || 0
    b.reps += repsOf(w)
  }
  return out
}
