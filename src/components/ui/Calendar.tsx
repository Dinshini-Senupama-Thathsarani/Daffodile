import React, { useMemo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/contexts/ThemeContext'
import { addDays, formatMonthYear, fromKey, monthMatrix, todayKey } from '@/utils/date'
import { AppText } from './Text'

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

interface Props {
  /** Any date inside the month to show. */
  month: Date
  onMonthChange: (month: Date) => void
  selected: string | null
  onSelect: (key: string) => void
  /** Date key -> number of items, shown as a dot under the day. */
  markers?: Record<string, number>
}

export function MonthCalendar({ month, onMonthChange, selected, onSelect, markers }: Props) {
  const { colors } = useTheme()
  const today = todayKey()
  const rows = useMemo(() => monthMatrix(month.getFullYear(), month.getMonth()), [month])

  const shift = (delta: number) => onMonthChange(new Date(month.getFullYear(), month.getMonth() + delta, 1))

  return (
    <View style={{ gap: 8 }}>
      <View style={styles.nav}>
        <Pressable onPress={() => shift(-1)} hitSlop={12} accessibilityLabel="Previous month">
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <AppText variant="heading">{formatMonthYear(month)}</AppText>
        <Pressable onPress={() => shift(1)} hitSlop={12} accessibilityLabel="Next month">
          <Ionicons name="chevron-forward" size={22} color={colors.text} />
        </Pressable>
      </View>
      <View style={styles.row}>
        {WEEKDAYS.map((d, i) => (
          <View key={i} style={styles.cell}>
            <AppText variant="caption" muted>
              {d}
            </AppText>
          </View>
        ))}
      </View>
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((key, c) => {
            if (!key) return <View key={c} style={styles.cell} />
            const isSelected = key === selected
            const isToday = key === today
            const count = markers?.[key] ?? 0
            return (
              <Pressable key={c} style={styles.cell} onPress={() => onSelect(key)} accessibilityLabel={key}>
                <View
                  style={[
                    styles.day,
                    isSelected && { backgroundColor: colors.primary },
                    !isSelected && isToday && { borderWidth: 1.5, borderColor: colors.primary },
                  ]}
                >
                  <AppText variant="label" color={isSelected ? colors.onPrimary : colors.text}>
                    {fromKey(key).getDate()}
                  </AppText>
                </View>
                <View style={[styles.dot, { backgroundColor: count > 0 ? (isSelected ? colors.onPrimary : colors.primary) : 'transparent' }]} />
              </Pressable>
            )
          })}
        </View>
      ))}
    </View>
  )
}

/** Seven day buttons for the week containing `anchor`. */
export function WeekStrip({
  weekStart,
  selected,
  onSelect,
  markers,
}: {
  weekStart: Date
  selected: string
  onSelect: (key: string) => void
  markers?: Record<string, number>
}) {
  const { colors } = useTheme()
  const today = todayKey()
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  return (
    <View style={styles.row}>
      {days.map((d, i) => {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        const isSelected = key === selected
        return (
          <Pressable key={key} style={styles.cell} onPress={() => onSelect(key)} accessibilityLabel={key}>
            <AppText variant="caption" muted>
              {WEEKDAYS[i]}
            </AppText>
            <View
              style={[
                styles.day,
                isSelected && { backgroundColor: colors.primary },
                !isSelected && key === today && { borderWidth: 1.5, borderColor: colors.primary },
              ]}
            >
              <AppText variant="label" color={isSelected ? colors.onPrimary : colors.text}>
                {d.getDate()}
              </AppText>
            </View>
            <View style={[styles.dot, { backgroundColor: (markers?.[key] ?? 0) > 0 ? colors.primary : 'transparent' }]} />
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, marginBottom: 4 },
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 2 },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 5, height: 5, borderRadius: 3 },
})
