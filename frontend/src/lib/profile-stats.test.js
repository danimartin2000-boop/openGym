import { describe, it, expect } from 'vitest'
import { mondayOf, repsOf, weeklyBuckets } from './profile-stats.js'

describe('profile stats', () => {
  it('finds the Monday of a week', () => {
    expect(mondayOf('2026-11-28')).toBe('2026-11-23')
    expect(mondayOf('2026-11-23')).toBe('2026-11-23')
    expect(mondayOf('2026-11-01')).toBe('2026-10-26')
  })

  it('counts work reps only', () => {
    expect(repsOf({ entries: [{ sets: [{ done: true, r: 10 }, { done: true, r: 8, warmup: true }, { done: false, r: 5 }] }] })).toBe(10)
  })

  it('puts workouts in their week', () => {
    const w = { d: '2026-11-24', start: 0, end: 3600000, entries: [{ sets: [{ done: true, r: 12 }] }] }
    const b = weeklyBuckets([w, { d: '2026-01-01', entries: [] }], { weeks: 2, today: '2026-11-28', volumeOf: () => 500 })
    expect(b.map(x => x.week)).toEqual(['2026-11-16', '2026-11-23'])
    expect(b[1]).toEqual({ week: '2026-11-23', minutes: 60, volume: 500, reps: 12, workouts: 1 })
    expect(b[0].workouts).toBe(0)
  })
})
