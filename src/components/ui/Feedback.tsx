import React from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/contexts/ThemeContext'
import { AppText } from './Text'
import { Button } from './Controls'
import { Daffodil } from './Daffodil'

export function LoadingView() {
  const { colors } = useTheme()
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  )
}

interface EmptyProps {
  title: string
  message: string
  actionLabel?: string
  onAction?: () => void
}

/** Empty screens explain what goes here and offer the first step. */
export function EmptyState({ title, message, actionLabel, onAction }: EmptyProps) {
  return (
    <View style={styles.empty}>
      <Daffodil size={84} />
      <AppText variant="heading" align="center">
        {title}
      </AppText>
      <AppText variant="body" muted align="center" style={{ maxWidth: 280 }}>
        {message}
      </AppText>
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} variant="soft" style={{ marginTop: 6 }} /> : null}
    </View>
  )
}

export function ErrorBanner({ message }: { message: string }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.banner, { backgroundColor: colors.surfaceAlt, borderColor: colors.danger }]}>
      <Ionicons name="alert-circle-outline" size={20} color={colors.danger} />
      <AppText variant="body" style={{ flex: 1 }}>
        {message}
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 48, paddingHorizontal: 24 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1 },
})
