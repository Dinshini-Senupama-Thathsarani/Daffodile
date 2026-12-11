import React, { useState } from 'react'
import { View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { FormScreen } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { Button, Chip, Input, Segmented, SwitchRow } from '@/components/ui/Controls'
import { DateField, TimeField } from '@/components/ui/DateField'
import { useTasks } from '@/contexts/TaskContext'
import { todayKey } from '@/utils/date'
import { confirmAction, showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'
import { cancelNotification, ensureNotificationPermission, scheduleTaskReminder } from '@/services/notifications'
import type { Priority } from '@/types'

export default function TaskFormScreen() {
  const { id, date } = useLocalSearchParams<{ id?: string; date?: string }>()
  const { items, add, update, remove } = useTasks()
  const existing = id ? items.find((t) => t.id === id) : undefined

  const [title, setTitle] = useState(existing?.title ?? '')
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [kind, setKind] = useState<'task' | 'event'>(existing?.kind ?? 'task')
  const [dueDate, setDueDate] = useState<string>(existing?.dueDate ?? date ?? todayKey())
  const [time, setTime] = useState<string | null>(existing?.time ?? null)
  const [priority, setPriority] = useState<Priority>(existing?.priority ?? 'medium')
  const [reminder, setReminder] = useState(existing?.reminder ?? false)
  const [titleError, setTitleError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const toggleReminder = async (next: boolean) => {
    if (next && !(await ensureNotificationPermission())) {
      showError('Allow notifications in your phone settings to get reminders.', 'Notifications are off')
      return
    }
    setReminder(next)
  }

  const save = async () => {
    if (!title.trim()) return setTitleError('Give this a name.')
    setTitleError(null)
    setBusy(true)
    try {
      if (existing) await cancelNotification(existing.notificationId)
      const notificationId = reminder ? await scheduleTaskReminder(title.trim(), dueDate, time) : null
      const data = {
        title: title.trim(),
        notes: notes.trim(),
        kind,
        dueDate,
        time,
        priority,
        reminder,
        notificationId,
        completed: existing?.completed ?? false,
      }
      if (existing) await update(existing.id, data)
      else await add(data)
      router.back()
    } catch (e) {
      showError(friendlyError(e))
      setBusy(false)
    }
  }

  const askDelete = () => {
    if (!existing) return
    confirmAction('Delete this task?', 'It will be removed from your planner.', 'Delete', async () => {
      try {
        await cancelNotification(existing.notificationId)
        await remove(existing.id)
        router.back()
      } catch (e) {
        showError(friendlyError(e))
      }
    })
  }

  return (
    <FormScreen title={existing ? 'Edit task' : 'New task'}>
      <Segmented
        options={[
          { key: 'task', label: 'Task' },
          { key: 'event', label: 'Event' },
        ]}
        value={kind}
        onChange={setKind}
      />
      <Input label="Name" value={title} onChangeText={setTitle} error={titleError} placeholder={kind === 'event' ? 'Study group, birthday dinner...' : 'What needs doing?'} maxLength={100} />
      <DateField label="Due date" value={dueDate} onChange={(v) => v && setDueDate(v)} />
      <TimeField label="Time (optional)" value={time} onChange={setTime} />
      <View style={{ gap: 6 }}>
        <AppText variant="label" muted>
          Priority
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['low', 'medium', 'high'] as Priority[]).map((p) => (
            <Chip key={p} label={p === 'low' ? 'Low' : p === 'medium' ? 'Medium' : 'High'} selected={priority === p} onPress={() => setPriority(p)} />
          ))}
        </View>
      </View>
      <SwitchRow label="Remind me" description={time ? 'A notification at the time you set.' : 'A notification at 9:00 AM on the day.'} value={reminder} onChange={toggleReminder} />
      <Input label="Notes" value={notes} onChangeText={setNotes} multiline placeholder="Anything to remember?" style={{ minHeight: 90 }} />
      <Button title={existing ? 'Save changes' : 'Add to planner'} onPress={save} loading={busy} />
      {existing ? <Button title="Delete" variant="danger" onPress={askDelete} /> : null}
    </FormScreen>
  )
}
