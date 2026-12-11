import React, { useState } from 'react'
import { View } from 'react-native'
import { Link } from 'expo-router'
import { AuthShell } from '@/components/AuthShell'
import { Button, Input } from '@/components/ui/Controls'
import { AppText } from '@/components/ui/Text'
import { ErrorBanner } from '@/components/ui/Feedback'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { friendlyError } from '@/utils/errors'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterScreen() {
  const { register } = useAuth()
  const { colors } = useTheme()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    const next: Record<string, string> = {}
    if (name.trim().length < 2) next.name = 'Enter your name.'
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.'
    if (password.length < 6) next.password = 'Use at least 6 characters.'
    if (confirm !== password) next.confirm = 'Passwords do not match.'
    setErrors(next)
    setFormError(null)
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      await register(name, email, password)
    } catch (e) {
      setFormError(friendlyError(e))
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Start planning your days and keeping your memories.">
      {formError ? <ErrorBanner message={formError} /> : null}
      <Input label="Name" icon="person-outline" value={name} onChangeText={setName} error={errors.name} autoCapitalize="words" placeholder="What should we call you?" />
      <Input
        label="Email"
        icon="mail-outline"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        placeholder="you@example.com"
      />
      <Input label="Password" icon="lock-closed-outline" secure value={password} onChangeText={setPassword} error={errors.password} autoCapitalize="none" placeholder="At least 6 characters" />
      <Input
        label="Confirm password"
        icon="lock-closed-outline"
        secure
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
        autoCapitalize="none"
        placeholder="Type it again"
        onSubmitEditing={submit}
      />
      <Button title="Create account" onPress={submit} loading={busy} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
        <AppText variant="body" muted>
          Already have an account?
        </AppText>
        <Link href="/login">
          <AppText variant="bodyBold" color={colors.link}>
            Sign in
          </AppText>
        </Link>
      </View>
    </AuthShell>
  )
}
