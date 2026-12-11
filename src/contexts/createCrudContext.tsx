import React, { createContext, useCallback, useContext, useMemo } from 'react'
import { useAuth } from './AuthContext'
import { createUserDoc, deleteUserDoc, updateUserDoc } from '@/services/crud'
import { useUserCollection } from '@/hooks/useUserCollection'
import type { BaseDoc, NewDoc } from '@/types'

export interface CrudValue<T extends BaseDoc> {
  items: T[]
  loading: boolean
  error: string | null
  add: (data: NewDoc<T>) => Promise<string>
  update: (id: string, data: Partial<NewDoc<T>>) => Promise<void>
  remove: (id: string) => Promise<void>
}

/**
 * Builds a Provider + hook pair for one Firestore collection.
 * It subscribes to the signed-in user's records in real time and exposes loading/error state plus add/update/remove.
 */
export function createCrudContext<T extends BaseDoc>(collectionName: string, label: string) {
  const Context = createContext<CrudValue<T> | null>(null)

  function Provider({ children }: { children: React.ReactNode }) {
    const { user } = useAuth()
    const uid = user?.uid
    const { items, loading, error } = useUserCollection<T>(collectionName, uid)

    const add = useCallback(
      async (data: NewDoc<T>) => {
        if (!uid) throw new Error('You are not signed in.')
        return createUserDoc(collectionName, uid, data)
      },
      [uid],
    )
    const update = useCallback((id: string, data: Partial<NewDoc<T>>) => updateUserDoc(collectionName, id, data), [])
    const remove = useCallback((id: string) => deleteUserDoc(collectionName, id), [])

    const value = useMemo(
      () => ({ items, loading, error, add, update, remove }),
      [items, loading, error, add, update, remove],
    )
    return <Context.Provider value={value}>{children}</Context.Provider>
  }

  function useData() {
    const value = useContext(Context)
    if (!value) throw new Error(`use${label} must be used inside ${label}Provider`)
    return value
  }

  return { Provider, useData }
}
