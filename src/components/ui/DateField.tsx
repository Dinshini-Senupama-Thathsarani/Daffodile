import React, { useState } from 'react'
import { Modal, Pressable, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/contexts/ThemeContext'
import { formatLong, formatTime, fromKey, pad, todayKey } from '@/utils/date'
import { AppText } from './Text'
import { Button } from './Controls'
import { MonthCalendar } from './Calendar'

function FieldShell({
  label,
  text,
  placeholder,
  icon,
  onPress,
  onClear,
}: {
  label: string
  text: string | null
  placeholder: string
  icon: React.ComponentProps<typeof Ionicons>['name']
  onPress: () => void
  onClear?: () => void
}) {
  const { colors } = useTheme()
  return (
    <View style={{ gap: 6 }}>
      <AppText variant="label" muted>
        {label}
      </AppText>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[styles.field, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Ionicons name={icon} size={18} color={colors.textMuted} />
        <AppText variant="body" style={{ flex: 1 }} muted={!text}>
          {text ?? placeholder}
        </AppText>
        {text && onClear ? (
          <Pressable onPress={onClear} hitSlop={10} accessibilityLabel={`Clear ${label}`}>
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </Pressable>
    </View>
  )
}

function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  const { colors } = useTheme()
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: colors.bg, borderColor: colors.border }]} onPress={() => undefined}>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  )
}

interface DateFieldProps {
  label: string
  value: string | null
  onChange: (value: string | null) => void
  clearable?: boolean
  placeholder?: string
}

export function DateField({ label, value, onChange, clearable, placeholder = 'Pick a date' }: DateFieldProps) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(() => (value ? fromKey(value) : new Date()))

  return (
    <>
      <FieldShell
        label={label}
        text={value ? formatLong(value) : null}
        placeholder={placeholder}
        icon="calendar-outline"
        onPress={() => {
          setMonth(value ? fromKey(value) : new Date())
          setOpen(true)
        }}
        onClear={clearable ? () => onChange(null) : undefined}
      />
      <Sheet visible={open} onClose={() => setOpen(false)}>
        <MonthCalendar
          month={month}
          onMonthChange={setMonth}
          selected={value}
          onSelect={(key) => {
            onChange(key)
            setOpen(false)
          }}
        />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button
            title="Today"
            variant="soft"
            style={{ flex: 1 }}
            onPress={() => {
              onChange(todayKey())
              setOpen(false)
            }}
          />
          <Button title="Close" variant="ghost" style={{ flex: 1 }} onPress={() => setOpen(false)} />
        </View>
      </Sheet>
    </>
  )
}

interface TimeFieldProps {
  label: string
  value: string | null
  onChange: (value: string | null) => void
}

export function TimeField({ label, value, onChange }: TimeFieldProps) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(false)
  const [hour, setHour] = useState(9)
  const [minute, setMinute] = useState(0)

  const openSheet = () => {
    const [h, m] = (value ?? '09:00').split(':').map(Number)
    setHour(h)
    setMinute(m)
    setOpen(true)
  }

  const stepper = (valueText: string, onUp: () => void, onDown: () => void, name: string) => (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <Pressable onPress={onUp} hitSlop={10} accessibilityLabel={`Increase ${name}`}>
        <Ionicons name="chevron-up" size={28} color={colors.link} />
      </Pressable>
      <AppText variant="display">{valueText}</AppText>
      <Pressable onPress={onDown} hitSlop={10} accessibilityLabel={`Decrease ${name}`}>
        <Ionicons name="chevron-down" size={28} color={colors.link} />
      </Pressable>
    </View>
  )

  return (
    <>
      <FieldShell
        label={label}
        text={value ? formatTime(value) : null}
        placeholder="No time set"
        icon="time-outline"
        onPress={openSheet}
        onClear={() => onChange(null)}
      />
      <Sheet visible={open} onClose={() => setOpen(false)}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 24, paddingVertical: 8 }}>
          {stepper(pad(hour), () => setHour((h) => (h + 1) % 24), () => setHour((h) => (h + 23) % 24), 'hour')}
          <AppText variant="display">:</AppText>
          {stepper(pad(minute), () => setMinute((m) => (m + 5) % 60), () => setMinute((m) => (m + 55) % 60), 'minutes')}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button
            title="Set time"
            style={{ flex: 1 }}
            onPress={() => {
              onChange(`${pad(hour)}:${pad(minute)}`)
              setOpen(false)
            }}
          />
          <Button title="Cancel" variant="ghost" style={{ flex: 1 }} onPress={() => setOpen(false)} />
        </View>
      </Sheet>
    </>
  )
}

export { Sheet }

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 14 },
  backdrop: { flex: 1, backgroundColor: 'rgba(30,20,40,0.45)', justifyContent: 'center', padding: 24 },
  sheet: { borderRadius: 26, borderWidth: 1, padding: 18 },
})
