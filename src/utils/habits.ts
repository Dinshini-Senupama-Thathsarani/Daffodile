import { addDays, fromKey, toKey } from './date'

/** Current streak: consecutive days ending today (or yesterday if today isn't checked yet). */
export function currentStreak(dates: Set<string>): number {
  let day = new Date()
  if (!dates.has(toKey(day))) day = addDays(day, -1)
  let count = 0
  while (dates.has(toKey(day))) {
    count++
    day = addDays(day, -1)
  }
  return count
}

export function bestStreak(dates: Set<string>): number {
  const sorted = [...dates].sort()
  let best = 0
  let run = 0
  let prev: Date | null = null
  for (const key of sorted) {
    const d = fromKey(key)
    run = prev && toKey(addDays(prev, 1)) === key ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

/** Completed days vs. days that were possible (a habit can't be missed before it was created). */
export function periodStats(createdAt: number, dates: Set<string>, start: Date, end: Date) {
  const created = new Date(createdAt)
  const createdDay = new Date(created.getFullYear(), created.getMonth(), created.getDate())
  const from = createdDay > start ? createdDay : start
  let done = 0
  let possible = 0
  for (let d = from; d <= end; d = addDays(d, 1)) {
    possible++
    if (dates.has(toKey(d))) done++
  }
  return { done, possible }
}

export const percent = (done: number, possible: number) => (possible === 0 ? 0 : Math.round((done / possible) * 100))
