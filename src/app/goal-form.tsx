import React, { useState } from 'react'
import { View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { FormScreen } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { Button, Chip, Input, Segmented, SwitchRow } from '@/components/ui/Controls'
import { DateField } from '@/components/ui/DateField'
import { useGoals } from '@/contexts/GoalContext'
import { goalCategories } from '@/constants/content'
import { confirmAction, showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'
import type { GoalCategory, GoalHorizon } from '@/types'

const PROGRESS_STEPS = [0, 25, 50, 75, 100]

export default function GoalFormScreen() {
  const { id, horizon: horizonParam } = useLocalSearchParams<{ id?: string; horizon?: string }>()
  const { items, add, update, remove } = useGoals()
  const existing = id ? items.find((g) => g.id === id) : undefined
  const startHorizon: GoalHorizon = horizonParam === 'monthly' || horizonParam === 'bucket' ? horizonParam : 'yearly'

  const [title, setTitle] = useState(existing?.title ?? '')
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [horizon, setHorizon] = useState<GoalHorizon>(existing?.horizon ?? startHorizon)
  const [category, setCategory] = useState<GoalCategory>(existing?.category ?? 'Personal')
  const [deadline, setDeadline] = useState<string | null>(existing?.deadline ?? null)
  const [progress, setProgress] = useState(existing?.progress ?? 0)
  const [completed, setCompleted] = useState(existing?.completed ?? false)
  const [titleError, setTitleError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const save = async () => {
    if (!title.trim()) return setTitleError('Describe your goal.')
    setTitleError(null)
    setBusy(true)
    try {
      const isDone = horizon === 'bucket' ? completed : progress >= 100
      const data = {
        title: title.trim(),
        notes: notes.trim(),
        horizon,
        category,
        deadline,
        progress: isDone ? 100 : horizon === 'bucket' ? 0 : progress,
        completed: isDone,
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
    confirmAction('Delete this goal?', 'It will be removed from your list.', 'Delete', async () => {
      try {
        await remove(existing.id)
        router.back()
      } catch (e) {
        showError(friendlyError(e))
      }
    })
  }

  return (
    <FormScreen title={existing ? 'Edit goal' : 'New goal'}>
      <Input label="Goal" value={title} onChangeText={setTitle} error={titleError} placeholder={horizon === 'bucket' ? 'Watch a sunrise from a mountain' : 'What do you want to achieve?'} maxLength={100} />
      <View style={{ gap: 6 }}>
        <AppText variant="label" muted>
          Type
        </AppText>
        <Segmented
          options={[
            { key: 'yearly', label: 'Yearly' },
            { key: 'monthly', label: 'Monthly' },
            { key: 'bucket', label: '27 in 2027' },
          ]}
          value={horizon}
          onChange={setHorizon}
        />
      </View>
      <View style={{ gap: 6 }}>
        <AppText variant="label" muted>
          Area of life
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {goalCategories.map((c) => (
            <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </View>
      </View>
      <DateField label="Deadline (optional)" value={deadline} onChange={setDeadline} clearable placeholder="No deadline" />
      {horizon === 'bucket' ? (
        <SwitchRow label="Done" description="Tick it off once you have done it." value={completed} onChange={setCompleted} />
      ) : (
        <View style={{ gap: 6 }}>
          <AppText variant="label" muted>
            Progress
          </AppText>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {PROGRESS_STEPS.map((p) => (
              <Chip key={p} label={`${p}%`} selected={progress === p} onPress={() => setProgress(p)} />
            ))}
          </View>
        </View>
      )}
      <Input label="Notes" value={notes} onChangeText={setNotes} multiline placeholder="Why does this matter to you?" style={{ minHeight: 90 }} />
      <Button title={existing ? 'Save changes' : 'Add goal'} onPress={save} loading={busy} />
      {existing ? <Button title="Delete goal" variant="danger" onPress={askDelete} /> : null}
    </FormScreen>
  )
}
