import React, { useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Switch,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/constants/fonts'
import { AppText } from './Text'

type IconName = React.ComponentProps<typeof Ionicons>['name']

interface ButtonProps {
  title: string
  onPress: () => void
  variant?: 'primary' | 'soft' | 'ghost' | 'danger'
  loading?: boolean
  disabled?: boolean
  icon?: IconName
  style?: StyleProp<ViewStyle>
}

export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style }: ButtonProps) {
  const { colors } = useTheme()
  const palette = {
    primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
    soft: { bg: colors.primarySoft, fg: colors.text, border: colors.primarySoft },
    ghost: { bg: 'transparent', fg: colors.link, border: colors.border },
    danger: { bg: 'transparent', fg: colors.danger, border: colors.danger },
  }[variant]
  const inactive = disabled || loading
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.bg, borderColor: palette.border, opacity: inactive ? 0.55 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={palette.fg} /> : null}
          <AppText variant="bodyBold" color={palette.fg}>
            {title}
          </AppText>
        </>
      )}
    </Pressable>
  )
}

interface IconButtonProps {
  icon: IconName
  onPress: () => void
  label: string
  color?: string
  size?: number
  filled?: boolean
}

export function IconButton({ icon, onPress, label, color, size = 22, filled }: IconButtonProps) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: filled ? colors.primarySoft : colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Ionicons name={icon} size={size} color={color ?? colors.text} />
    </Pressable>
  )
}

export function FAB({ onPress, label, icon = 'add' }: { onPress: () => void; label: string; icon?: IconName }) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.fab,
        { backgroundColor: colors.primary, shadowColor: colors.shadow, transform: [{ scale: pressed ? 0.95 : 1 }] },
      ]}
    >
      <Ionicons name={icon} size={28} color={colors.onPrimary} />
    </Pressable>
  )
}

interface InputProps extends TextInputProps {
  label?: string
  error?: string | null
  icon?: IconName
  secure?: boolean
}

export function Input({ label, error, icon, secure, multiline, style, ...rest }: InputProps) {
  const { colors } = useTheme()
  const [hidden, setHidden] = useState(true)
  const [focused, setFocused] = useState(false)
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <AppText variant="label" muted>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : focused ? colors.primary : colors.border,
            alignItems: multiline ? 'flex-start' : 'center',
          },
        ]}
      >
        {icon ? <Ionicons name={icon} size={18} color={colors.textMuted} style={multiline ? { marginTop: 14 } : undefined} /> : null}
        <TextInput
          {...rest}
          multiline={multiline}
          secureTextEntry={secure && hidden}
          onFocus={(e) => {
            setFocused(true)
            rest.onFocus?.(e)
          }}
          onBlur={(e) => {
            setFocused(false)
            rest.onBlur?.(e)
          }}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          style={[
            styles.input,
            { color: colors.text, fontFamily: fonts.body, minHeight: multiline ? 140 : undefined },
            multiline ? { textAlignVertical: 'top' } : null,
            style,
          ]}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10} accessibilityLabel={hidden ? 'Show password' : 'Hide password'}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" color={colors.danger}>
          {error}
        </AppText>
      ) : null}
    </View>
  )
}

interface ChipProps {
  label: string
  selected?: boolean
  onPress?: () => void
  icon?: IconName
}

export function Chip({ label, selected, onPress, icon }: ChipProps) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? colors.onPrimary : colors.textMuted} /> : null}
      <AppText variant="label" color={selected ? colors.onPrimary : colors.text}>
        {label}
      </AppText>
    </Pressable>
  )
}

interface SegmentedProps<K extends string> {
  options: { key: K; label: string }[]
  value: K
  onChange: (key: K) => void
}

export function Segmented<K extends string>({ options, value, onChange }: SegmentedProps<K>) {
  const { colors } = useTheme()
  return (
    <View style={[styles.segmented, { backgroundColor: colors.surfaceAlt }]}>
      {options.map((option) => {
        const active = option.key === value
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[styles.segment, active && { backgroundColor: colors.surface, shadowColor: colors.shadow, shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 }]}
          >
            <AppText variant="label" color={active ? colors.text : colors.textMuted}>
              {option.label}
            </AppText>
          </Pressable>
        )
      })}
    </View>
  )
}

export function ProgressBar({ value, height = 8, color }: { value: number; height?: number; color?: string }) {
  const { colors } = useTheme()
  const clamped = Math.max(0, Math.min(1, value))
  return (
    <View style={{ height, borderRadius: height, backgroundColor: colors.surfaceAlt, overflow: 'hidden' }}>
      <View style={{ width: `${clamped * 100}%`, height: '100%', borderRadius: height, backgroundColor: color ?? colors.primary }} />
    </View>
  )
}

interface SwitchRowProps {
  label: string
  description?: string
  value: boolean
  onChange: (value: boolean) => void
}

export function SwitchRow({ label, description, value, onChange }: SwitchRowProps) {
  const { colors } = useTheme()
  return (
    <View style={styles.switchRow}>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyBold">{label}</AppText>
        {description ? (
          <AppText variant="caption" muted>
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primary, false: colors.border }}
        thumbColor={colors.surface}
        accessibilityLabel={label}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconButton: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  inputWrap: { flexDirection: 'row', borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 14, gap: 10 },
  input: { flex: 1, fontSize: 15.5, paddingVertical: 13 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  segmented: { flexDirection: 'row', borderRadius: 14, padding: 4 },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 11 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
})
