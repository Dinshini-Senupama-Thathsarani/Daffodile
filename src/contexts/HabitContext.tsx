import React, { createContext, useCallback, useContext, useMemo } from 'react'
import { useAuth } from './AuthContext'
import {
  createUserDoc,
  deleteUserDoc,
  deleteUserDocsWhere,
  setUserDoc,
  updateUserDoc,
} from '@/services/crud'
import { useUserCollection } from '@/hooks/useUserCollection'
import type { Habit, HabitLog, NewDoc } from '@/types'

interface HabitValue {
  habits: Habit[]
  logs: HabitLog[]
  /** habitId -> set of completed dates, ready for streak maths. */
  datesByHabit: Map<string, Set<string>>
  loading: boolean
  error: string | null
  addHabit: (data: NewDoc<Habit>) => Promise<string>
  updateHabit: (id: string, data: Partial<NewDoc<Habit>>) => Promise<void>
  removeHabit: (id: string) => Promise<void>
  toggleCheckIn: (habitId: string, date: string) => Promise<void>
}

const HabitContext = createContext<HabitValue | null>(null)

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const uid = user?.uid
  const habitsData = useUserCollection<Habit>('habits', uid)
  const logsData = useUserCollection<HabitLog>('habitLogs', uid)
  const habits = habitsData.items
  const logs = logsData.items
  const error = habitsData.error ?? logsData.error

  const datesByHabit = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const log of logs) {
      if (!map.has(log.habitId)) map.set(log.habitId, new Set())
      map.get(log.habitId)!.add(log.date)
    }
    return map
  }, [logs])

  const addHabit = useCallback(
    async (data: NewDoc<Habit>) => {
      if (!uid) throw new Error('You are not signed in.')
      return createUserDoc('habits', uid, data)
    },
    [uid],
  )
  const updateHabit = useCallback((id: string, data: Partial<NewDoc<Habit>>) => updateUserDoc('habits', id, data), [])
  const removeHabit = useCallback(
    async (id: string) => {
      if (!uid) return
      await deleteUserDocsWhere('habitLogs', uid, 'habitId', id)
      await deleteUserDoc('habits', id)
    },
    [uid],
  )

  // The log id is habitId_date, so checking the same day twice can never create duplicates.
  const toggleCheckIn = useCallback(
    async (habitId: string, date: string) => {
      if (!uid) return
      const id = `${habitId}_${date}`
      if (datesByHabit.get(habitId)?.has(date)) await deleteUserDoc('habitLogs', id)
      else await setUserDoc('habitLogs', id, uid, { habitId, date })
    },
    [uid, datesByHabit],
  )

  const value = useMemo(
    () => ({
      habits,
      logs,
      datesByHabit,
      loading: habitsData.loading || logsData.loading,
      error,
      addHabit,
      updateHabit,
      removeHabit,
      toggleCheckIn,
    }),
    [habits, logs, datesByHabit, habitsData.loading, logsData.loading, error, addHabit, updateHabit, removeHabit, toggleCheckIn],
  )
  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>
}

export function useHabits() {
  const value = useContext(HabitContext)
  if (!value) throw new Error('useHabits must be used inside HabitProvider')
  return value
}
