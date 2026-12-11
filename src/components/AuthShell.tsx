import React from 'react'
import { KeyboardAvoidingView, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '@/contexts/ThemeContext'
import { AppText } from './ui/Text'
import { Daffodil } from './ui/Daffodil'

/** Shared layout for login / register / forgot password. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior="padding">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, gap: 18, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Daffodil size={92} />
          <AppText variant="display" color={colors.link}>
            Daffodile
          </AppText>
          <AppText variant="body" muted align="center">
            Your little world of memories.
          </AppText>
        </View>
        <View style={{ gap: 4 }}>
          <AppText variant="heading">{title}</AppText>
          <AppText variant="body" muted>
            {subtitle}
          </AppText>
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
