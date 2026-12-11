import React from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { useTheme } from '@/contexts/ThemeContext'
import { AppText } from './Text'

/** Full-screen container that respects the notch and uses the theme background. Used by the tab screens. */
export function Screen({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  return <View style={[{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }, style]}>{children}</View>
}

interface HeaderProps {
  title: string
  subtitle?: string
  right?: React.ReactNode
}

/** Big serif title used at the top of every tab screen. */
export function ScreenHeader({ title, subtitle, right }: HeaderProps) {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <AppText variant="title">{title}</AppText>
        {subtitle ? (
          <AppText variant="body" muted>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  )
}

interface FormScreenProps {
  title: string
  children: React.ReactNode
  right?: React.ReactNode
  scroll?: boolean
}

/** Pushed screens (forms, details): back button, title, keyboard-aware scrolling body. */
export function FormScreen({ title, children, right, scroll = true }: FormScreenProps) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
    >
      <View style={styles.formHeader}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          style={[styles.backButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <AppText variant="heading" style={{ flex: 1 }} numberOfLines={1}>
          {title}
        </AppText>
        {right}
      </View>
      {scroll ? (
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40, gap: 16 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{children}</View>
      )}
    </KeyboardAvoidingView>
  )
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme()
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: colors.shadow },
        style,
      ]}
    >
      {children}
    </View>
  )
}

interface SectionProps {
  title: string
  actionLabel?: string
  onAction?: () => void
  children?: React.ReactNode
}

export function Section({ title, actionLabel, onAction, children }: SectionProps) {
  const { colors } = useTheme()
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.sectionHeader}>
        <AppText variant="heading" style={{ flex: 1 }}>
          {title}
        </AppText>
        {actionLabel && onAction ? (
          <Pressable onPress={onAction} hitSlop={10}>
            <AppText variant="label" color={colors.link}>
              {actionLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, gap: 12 },
  formHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 10 },
  backButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center' },
})
