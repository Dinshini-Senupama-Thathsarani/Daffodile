import React from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '@/contexts/ThemeContext'
import { moods } from '@/constants/content'
import type { MoodKey } from '@/types'
import { AppText } from './ui/Text'

interface Props {
  value: MoodKey | null
  onChange: (mood: MoodKey) => void
  compact?: boolean
}

export function MoodPicker({ value, onChange, compact }: Props) {
  const { colors } = useTheme()
  return (
    <View style={styles.row}>
      {moods.map((m) => {
        const selected = m.key === value
        return (
          <Pressable
            key={m.key}
            onPress={() => onChange(m.key)}
            accessibilityRole="button"
            accessibilityLabel={`Mood ${m.label}`}
            accessibilityState={{ selected }}
            style={[
              styles.tile,
              {
                backgroundColor: selected ? colors.primarySoft : colors.surface,
                borderColor: selected ? colors.primary : colors.border,
              },
            ]}
          >
            <AppText style={{ fontSize: compact ? 22 : 26, lineHeight: compact ? 28 : 32 }}>{m.emoji}</AppText>
            {compact ? null : (
              <AppText variant="caption" muted={!selected}>
                {m.label}
              </AppText>
            )}
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 16, borderWidth: 1.5, gap: 2 },
})
