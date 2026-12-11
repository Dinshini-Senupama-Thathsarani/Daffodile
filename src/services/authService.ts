import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth'
import { deleteDoc, doc, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import { deleteAllUserData } from './crud'

export async function registerUser(name: string, email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
  await updateProfile(credential.user, { displayName: name.trim() })
  await setDoc(doc(db, 'users', credential.user.uid), {
    uid: credential.user.uid,
    displayName: name.trim(),
    email: email.trim(),
    bio: '',
    photo: null,
    createdAt: Date.now(),
  })
  return credential.user
}

export const loginUser = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email.trim(), password)

export const logoutUser = () => signOut(auth)

export const sendResetEmail = (email: string) => sendPasswordResetEmail(auth, email.trim())

export async function saveUserProfile(uid: string, data: { displayName: string; bio: string; photo: string | null }) {
  if (auth.currentUser) await updateProfile(auth.currentUser, { displayName: data.displayName.trim() })
  await setDoc(
    doc(db, 'users', uid),
    { uid, email: auth.currentUser?.email ?? '', ...data, displayName: data.displayName.trim() },
    { merge: true },
  )
}

async function reauthenticate(password: string) {
  const user = auth.currentUser
  if (!user || !user.email) throw new Error('You are not signed in.')
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password))
  return user
}

export async function changeUserPassword(currentPassword: string, newPassword: string) {
  const user = await reauthenticate(currentPassword)
  await updatePassword(user, newPassword)
}

/** Deletes the user's records, profile and login. Needs the current password for safety. */
export async function deleteUserAccount(password: string) {
  const user = await reauthenticate(password)
  await deleteAllUserData(user.uid)
  await deleteDoc(doc(db, 'users', user.uid))
  await deleteUser(user)
}
