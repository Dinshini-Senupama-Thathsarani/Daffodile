import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { User, onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from '@/services/firebase'
import {
  changeUserPassword,
  deleteUserAccount,
  loginUser,
  logoutUser,
  registerUser,
  saveUserProfile,
  sendResetEmail,
} from '@/services/authService'
import { cancelDailyReminder } from '@/services/notifications'
import type { UserProfile } from '@/types'

interface AuthValue {
  user: User | null
  profile: UserProfile | null
  /** True until Firebase has told us whether someone is signed in. */
  initializing: boolean
  register: (name: string, email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updateProfileInfo: (data: { displayName: string; bio: string; photo: string | null }) => Promise<void>
  changePassword: (current: string, next: string) => Promise<void>
  deleteAccount: (password: string) => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profileSnap, setProfileSnap] = useState<{ uid: string; profile: UserProfile | null } | null>(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(
    () =>
      onAuthStateChanged(auth, (next) => {
        setUser(next)
        setInitializing(false)
      }),
    [],
  )

  const uid = user?.uid
  useEffect(() => {
    if (!uid) return
    return onSnapshot(
      doc(db, 'users', uid),
      (snap) => setProfileSnap({ uid, profile: snap.exists() ? (snap.data() as UserProfile) : null }),
      () => setProfileSnap({ uid, profile: null }),
    )
  }, [uid])
  // Only trust a profile that belongs to the user who is signed in right now.
  const profile = uid && profileSnap?.uid === uid ? profileSnap.profile : null

  const register = useCallback(async (name: string, email: string, password: string) => {
    await registerUser(name, email, password)
  }, [])
  const login = useCallback(async (email: string, password: string) => {
    await loginUser(email, password)
  }, [])
  const logout = useCallback(async () => {
    await cancelDailyReminder()
    await logoutUser()
  }, [])
  const updateProfileInfo = useCallback(
    async (data: { displayName: string; bio: string; photo: string | null }) => {
      if (!uid) throw new Error('You are not signed in.')
      await saveUserProfile(uid, data)
    },
    [uid],
  )

  const value = useMemo<AuthValue>(
    () => ({
      user,
      profile,
      initializing,
      register,
      login,
      logout,
      resetPassword: sendResetEmail,
      updateProfileInfo,
      changePassword: changeUserPassword,
      deleteAccount: deleteUserAccount,
    }),
    [user, profile, initializing, register, login, logout, updateProfileInfo],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
