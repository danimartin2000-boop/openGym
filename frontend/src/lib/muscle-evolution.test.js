import { describe, it, expect } from 'vitest'
import { lastMonths, monthOf, mainMusclesOf, muscleEvolution, trendOf } from './muscle-evolution.js'

const press = { id: 'my-press', muscleWeights: { chest: 1, triceps: 0.4 } }
const entry = (sets, ex = press) => ({ id: ex.id, exercise: ex, sets })

describe('muscle evolution', () => {
  it('lists the last months oldest first, across a year change', () => {
    expect(lastMonths(3, '2026-02-10')).toEqual(['2025-12', '2026-01', '2026-02'])
    expect(monthOf('2026-11-24')).toBe('2026-11')
  })

  it('files an exercise under its top muscles only', () => {
    expect(mainMusclesOf(press)).toEqual(['chest'])
    expect(mainMusclesOf({})).toEqual([])
  })

  it('counts work sets per muscle and the best 1RM per exercise and month', () => {
    const workouts = [
      { d: '2026-10-05', entries: [entry([{ done: true, w: 100, r: 5 }, { done: true, w: 60, r: 10, warmup: true, wu: true }])] },
      { d: '2026-11-02', entries: [entry([{ done: true, w: 110, r: 5 }, { done: true, w: 90, r: 8 }, { done: false, w: 200, r: 1 }])] },
      { d: '2025-01-01', entries: [entry([{ done: true, w: 300, r: 1 }])] },
    ]
    const { months, rows } = muscleEvolution(workouts, { months: 2, today: '2026-11-27' })
    expect(months).toEqual(['2026-10', '2026-11'])
    const chest = rows.find(r => r.muscle === 'chest')
    const triceps = rows.find(r => r.muscle === 'triceps')
    expect(chest.sets[1]).toBe(2)
    expect(triceps.sets[1]).toBe(0.8)
    expect(triceps.exercises).toEqual([])
    const ex = chest.exercises[0]
    expect(ex.sets).toEqual([chest.sets[0], 2])
    expect(ex.best[1]).toBeGreaterThan(ex.best[0])
    expect(ex.record).toBe(ex.best[1])
  })

  it('reads a trend from the first to the last month with data', () => {
    expect(trendOf([null, 100, 0, 120])).toBe(20)
    expect(trendOf([null, 100])).toBe(null)
  })
})
