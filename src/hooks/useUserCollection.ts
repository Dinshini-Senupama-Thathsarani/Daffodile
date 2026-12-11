import { useEffect, useState } from 'react'
import { subscribeToUserDocs } from '@/services/crud'
import { friendlyError } from '@/utils/errors'
import type { BaseDoc } from '@/types'

interface Snapshot<T> {
  uid: string
  items: T[]
  error: string | null
}

const EMPTY: never[] = []

/**
 * Live list of one user's records from a Firestore collection.
 * The snapshot remembers which user it belongs to, so after logging out (or switching accounts)
 * the old data is never shown and `loading` is true until the new user's data arrives.
 */
export function useUserCollection<T extends BaseDoc>(collectionName: string, uid: string | undefined) {
  const [snapshot, setSnapshot] = useState<Snapshot<T> | null>(null)

  useEffect(() => {
    if (!uid) return
    return subscribeToUserDocs<T>(
      collectionName,
      uid,
      (items) => setSnapshot({ uid, items, error: null }),
      (err) => setSnapshot({ uid, items: [], error: friendlyError(err) }),
    )
  }, [collectionName, uid])

  const ready = !!uid && snapshot?.uid === uid
  return {
    items: ready ? snapshot.items : (EMPTY as T[]),
    loading: !!uid && !ready,
    error: ready ? snapshot.error : null,
  }
}
