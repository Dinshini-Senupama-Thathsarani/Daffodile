import React, { useState } from 'react'
import { View } from 'react-native'
import { friendlyError } from '@/utils/errors'
import { AppText } from './ui/Text'
import { Button, Input } from './ui/Controls'
import { Sheet } from './ui/DateField'

interface Props {
  visible: boolean
  title: string
  message: string
  confirmLabel: string
  /** When set, a second field asks for a new password (change-password flow). */
  askNewPassword?: boolean
  destructive?: boolean
  onConfirm: (password: string, newPassword: string) => Promise<void>
  onClose: () => void
}

/** Re-enter your password before sensitive actions (change password, delete account). */
export function PasswordPrompt({ visible, title, message, confirmLabel, askNewPassword, destructive, onConfirm, onClose }: Props) {
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const close = () => {
    setPassword('')
    setNewPassword('')
    setError(null)
    onClose()
  }

  const submit = async () => {
    if (!password) return setError('Please enter your current password.')
    if (askNewPassword && newPassword.length < 6) return setError('The new password needs at least 6 characters.')
    setBusy(true)
    setError(null)
    try {
      await onConfirm(password, newPassword)
      close()
    } catch (e) {
      setError(friendlyError(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet visible={visible} onClose={close}>
      <View style={{ gap: 12 }}>
        <AppText variant="heading">{title}</AppText>
        <AppText variant="body" muted>
          {message}
        </AppText>
        <Input label="Current password" secure value={password} onChangeText={setPassword} autoCapitalize="none" />
        {askNewPassword ? <Input label="New password" secure value={newPassword} onChangeText={setNewPassword} autoCapitalize="none" /> : null}
        {error ? (
          <AppText variant="caption" color="#BF5B76">
            {error}
          </AppText>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title={confirmLabel} variant={destructive ? 'danger' : 'primary'} loading={busy} onPress={submit} style={{ flex: 1 }} />
          <Button title="Cancel" variant="ghost" onPress={close} style={{ flex: 1 }} />
        </View>
      </View>
    </Sheet>
  )
}
