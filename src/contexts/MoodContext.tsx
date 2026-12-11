import React, { createContext, useCallback, useContext, useMemo } from 'react'
import { useAuth } from './AuthContext'
import { createUserDoc, deleteUserDoc, setUserDoc, updateUserDoc } from '@/services/crud'
import { useUserCollection } from '@/hooks/useUserCollection'
import type { GratitudeEntry, MoodEntry, MoodKey, NewDoc } from '@/types'

interface MoodValue {
  moods: MoodEntry[]
  gratitude: GratitudeEntry[]
  loading: boolean
  error: string | null
  /** One mood per day: saving again on the same day updates it. */
  saveMood: (date: string, mood: MoodKey, note?: string) => Promise<void>
  removeMood: (id: string) => Promise<void>
  addGratitude: (data: NewDoc<GratitudeEntry>) => Promise<string>
  updateGratitude: (id: string, data: Partial<NewDoc<GratitudeEntry>>) => Promise<void>
  removeGratitude: (id: string) => Promise<void>
}

const MoodContext = createContext<MoodValue | null>(null)

export function MoodProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const uid = user?.uid
  const moodData = useUserCollection<MoodEntry>('moodEntries', uid)
  const gratitudeData = useUserCollection<GratitudeEntry>('gratitudeEntries', uid)
  const moods = moodData.items
  const gratitude = gratitudeData.items
  const error = moodData.error ?? gratitudeData.error

  const saveMood = useCallback(
    async (date: string, mood: MoodKey, note = '') => {
      if (!uid) throw new Error('You are not signed in.')
      await setUserDoc('moodEntries', `${uid}_${date}`, uid, { date, mood, note })
    },
    [uid],
  )
  const removeMood = useCallback((id: string) => deleteUserDoc('moodEntries', id), [])
  const addGratitude = useCallback(
    async (data: NewDoc<GratitudeEntry>) => {
      if (!uid) throw new Error('You are not signed in.')
      return createUserDoc('gratitudeEntries', uid, data)
    },
    [uid],
  )
  const updateGratitude = useCallback(
    (id: string, data: Partial<NewDoc<GratitudeEntry>>) => updateUserDoc('gratitudeEntries', id, data),
    [],
  )
  const removeGratitude = useCallback((id: string) => deleteUserDoc('gratitudeEntries', id), [])

  const value = useMemo(
    () => ({
      moods,
      gratitude,
      loading: moodData.loading || gratitudeData.loading,
      error,
      saveMood,
      removeMood,
      addGratitude,
      updateGratitude,
      removeGratitude,
    }),
    [moods, gratitude, moodData.loading, gratitudeData.loading, error, saveMood, removeMood, addGratitude, updateGratitude, removeGratitude],
  )
  return <MoodContext.Provider value={value}>{children}</MoodContext.Provider>
}

export function useMoods() {
  const value = useContext(MoodContext)
  if (!value) throw new Error('useMoods must be used inside MoodProvider')
  return value
}
