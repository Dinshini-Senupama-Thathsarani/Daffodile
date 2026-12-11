import React, { useState } from 'react'
import { Pressable, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { FormScreen } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { Button, Input } from '@/components/ui/Controls'
import { useHabits } from '@/contexts/HabitContext'
import { useTheme } from '@/contexts/ThemeContext'
import { habitIcons } from '@/constants/content'
import { confirmAction, showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'

export default function HabitFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { habits, addHabit, updateHabit, removeHabit } = useHabits()
  const { colors } = useTheme()
  const existing = id ? habits.find((h) => h.id === id) : undefined

  const [name, setName] = useState(existing?.name ?? '')
  const [icon, setIcon] = useState(existing?.icon ?? habitIcons[0])
  const [note, setNote] = useState(existing?.note ?? '')
  const [nameError, setNameError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const save = async () => {
    if (!name.trim()) return setNameError('Name your habit.')
    setNameError(null)
    setBusy(true)
    try {
      const data = { name: name.trim(), icon, note: note.trim() }
      if (existing) await updateHabit(existing.id, data)
      else await addHabit(data)
      router.back()
    } catch (e) {
      showError(friendlyError(e))
      setBusy(false)
    }
  }

  const askDelete = () => {
    if (!existing) return
    confirmAction('Delete this habit?', 'Its streak and check-in history will be deleted too.', 'Delete', async () => {
      try {
        await removeHabit(existing.id)
        router.back()
      } catch (e) {
        showError(friendlyError(e))
      }
    })
  }

  return (
    <FormScreen title={existing ? 'Edit habit' : 'New habit'}>
      <Input label="Habit" value={name} onChangeText={setName} error={nameError} placeholder="Drink water, read 10 pages..." maxLength={60} />
      <View style={{ gap: 6 }}>
        <AppText variant="label" muted>
          Icon
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {habitIcons.map((emoji) => (
            <Pressable
              key={emoji}
              onPress={() => setIcon(emoji)}
              accessibilityRole="button"
              accessibilityState={{ selected: icon === emoji }}
              accessibilityLabel={`Icon ${emoji}`}
              style={{
                width: 52,
                height: 52,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1.5,
                borderColor: icon === emoji ? colors.primary : colors.border,
                backgroundColor: icon === emoji ? colors.primarySoft : colors.surface,
              }}
            >
              <AppText style={{ fontSize: 24, lineHeight: 30 }}>{emoji}</AppText>
            </Pressable>
          ))}
        </View>
      </View>
      <Input label="Why this habit? (optional)" value={note} onChangeText={setNote} multiline placeholder="A reminder for the days you don't feel like it" style={{ minHeight: 90 }} />
      <Button title={existing ? 'Save changes' : 'Create habit'} onPress={save} loading={busy} />
      {existing ? <Button title="Delete habit" variant="danger" onPress={askDelete} /> : null}
    </FormScreen>
  )
}
