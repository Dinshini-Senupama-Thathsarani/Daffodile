import React, { useState } from 'react'
import { router } from 'expo-router'
import { AuthShell } from '@/components/AuthShell'
import { Button, Input } from '@/components/ui/Controls'
import { AppText } from '@/components/ui/Text'
import { ErrorBanner } from '@/components/ui/Feedback'
import { useAuth } from '@/contexts/AuthContext'
import { friendlyError } from '@/utils/errors'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPasswordScreen() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!EMAIL_PATTERN.test(email.trim())) return setError('Enter the email you signed up with.')
    setError(null)
    setBusy(true)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (e) {
      setError(friendlyError(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Reset your password" subtitle="We will email you a link to choose a new one.">
      {error ? <ErrorBanner message={error} /> : null}
      {sent ? (
        <AppText variant="body">Check your inbox. If an account exists for {email.trim()}, a reset link is on its way.</AppText>
      ) : (
        <Input
          label="Email"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          placeholder="you@example.com"
          onSubmitEditing={submit}
        />
      )}
      {sent ? null : <Button title="Send reset link" onPress={submit} loading={busy} />}
      <Button title="Back to sign in" variant="ghost" onPress={() => router.replace('/login')} />
    </AuthShell>
  )
}
