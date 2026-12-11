import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  getDocs,
} from 'firebase/firestore'
import { db } from './firebase'
import type { BaseDoc } from '@/types'

/** Every collection that stores user-generated records. */
export const USER_COLLECTIONS = [
  'journalEntries',
  'tasks',
  'habits',
  'habitLogs',
  'goals',
  'moodEntries',
  'gratitudeEntries',
] as const

/** Live list of one user's records. Filtering by userId is what the security rules expect. */
export function subscribeToUserDocs<T extends BaseDoc>(
  collectionName: string,
  uid: string,
  onData: (items: T[]) => void,
  onError: (error: unknown) => void,
) {
  const q = query(collection(db, collectionName), where('userId', '==', uid))
  return onSnapshot(
    q,
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as T)),
    onError,
  )
}

export async function createUserDoc(collectionName: string, uid: string, data: object): Promise<string> {
  const now = Date.now()
  const ref = await addDoc(collection(db, collectionName), { ...data, userId: uid, createdAt: now, updatedAt: now })
  return ref.id
}

/** Create-or-replace with a known id (used for one-per-day records so duplicates are impossible). */
export async function setUserDoc(collectionName: string, id: string, uid: string, data: object): Promise<void> {
  const now = Date.now()
  await setDoc(doc(db, collectionName, id), { ...data, userId: uid, createdAt: now, updatedAt: now }, { merge: true })
}

export async function updateUserDoc(collectionName: string, id: string, data: object): Promise<void> {
  await updateDoc(doc(db, collectionName, id), { ...data, updatedAt: Date.now() })
}

export async function deleteUserDoc(collectionName: string, id: string): Promise<void> {
  await deleteDoc(doc(db, collectionName, id))
}

async function deleteQuery(collectionName: string, uid: string, extra?: [string, unknown]) {
  const constraints = [where('userId', '==', uid)]
  if (extra) constraints.push(where(extra[0], '==', extra[1]))
  const snapshot = await getDocs(query(collection(db, collectionName), ...constraints))
  for (let i = 0; i < snapshot.docs.length; i += 400) {
    const batch = writeBatch(db)
    snapshot.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref))
    await batch.commit()
  }
}

/** Removes all records of one collection that match a field, e.g. every log of a deleted habit. */
export const deleteUserDocsWhere = (collectionName: string, uid: string, field: string, value: unknown) =>
  deleteQuery(collectionName, uid, [field, value])

export async function deleteAllUserData(uid: string) {
  for (const name of USER_COLLECTIONS) await deleteQuery(name, uid)
}
