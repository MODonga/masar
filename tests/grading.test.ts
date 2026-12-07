import { describe, it, expect } from 'vitest'
import { PASS_PERCENT, TEST_SIZE, scoreOf, passed, unlockedOrders, trackPercent, drawQuestions } from '../lib/grading'

describe('grading', () => {
  it('threshold is 90 percent', () => {
    expect(PASS_PERCENT).toBe(90)
    expect(passed(90)).toBe(true)
    expect(passed(89)).toBe(false)
    expect(passed(null)).toBe(false)
  })
  it('score is correct out of total', () => {
    expect(scoreOf(18, 20)).toBe(90)
    expect(scoreOf(17, 20)).toBe(85)
    expect(scoreOf(0, 20)).toBe(0)
    expect(scoreOf(0, 0)).toBe(0)
  })
  it('test size is 20 but never more than the pool', () => {
    expect(TEST_SIZE).toBe(20)
    expect(drawQuestions([1, 2, 3], 20, 's').length).toBe(3)
    expect(drawQuestions(Array.from({ length: 60 }, (_, i) => i), 20, 's').length).toBe(20)
  })
  it('draw is deterministic for the same seed', () => {
    const pool = Array.from({ length: 60 }, (_, i) => i)
    expect(drawQuestions(pool, 20, 'a')).toEqual(drawQuestions(pool, 20, 'a'))
    expect(drawQuestions(pool, 20, 'a')).not.toEqual(drawQuestions(pool, 20, 'b'))
  })
  it('phase n+1 unlocks only after n', () => {
    expect(unlockedOrders([], 14)).toEqual([1])
    expect(unlockedOrders([1], 14)).toEqual([1, 2])
    expect(unlockedOrders([2], 14)).toEqual([1])
  })
  it('track percent counts passed phases', () => {
    expect(trackPercent(0, 14)).toBe(0)
    expect(trackPercent(1, 14)).toBe(7)
    expect(trackPercent(14, 14)).toBe(100)
  })
})
