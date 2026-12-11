import React, { useState } from 'react'
import { Pressable, View } from 'react-native'
import { Link } from 'expo-router'
import { AuthShell } from '@/components/AuthShell'
import { Button, Input } from '@/components/ui/Controls'
import { AppText } from '@/components/ui/Text'
import { ErrorBanner } from '@/components/ui/Feedback'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { friendlyError } from '@/utils/errors'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginScreen() {
  const { login } = useAuth()
  const { colors } = useTheme()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    const next: typeof errors = {}
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Enter your password.'
    setErrors(next)
    setFormError(null)
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      await login(email, password)
    } catch (e) {
      setFormError(friendlyError(e))
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to open your journal.">
      {formError ? <ErrorBanner message={formError} /> : null}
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
      <Input
        label="Password"
        icon="lock-closed-outline"
        secure
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        autoCapitalize="none"
        placeholder="Your password"
        onSubmitEditing={submit}
      />
      <Link href="/forgot-password" asChild>
        <Pressable hitSlop={8} style={{ alignSelf: 'flex-end' }}>
          <AppText variant="label" color={colors.link}>
            Forgot password?
          </AppText>
        </Pressable>
      </Link>
      <Button title="Sign in" onPress={submit} loading={busy} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
        <AppText variant="body" muted>
          New to Daffodile?
        </AppText>
        <Link href="/register">
          <AppText variant="bodyBold" color={colors.link}>
            Create an account
          </AppText>
        </Link>
      </View>
    </AuthShell>
  )
}
