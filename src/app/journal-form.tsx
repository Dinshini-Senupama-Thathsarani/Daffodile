import React, { useState } from 'react'
import { View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { FormScreen } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { Button, Chip, Input } from '@/components/ui/Controls'
import { DateField } from '@/components/ui/DateField'
import { MoodPicker } from '@/components/MoodPicker'
import { PhotoPicker } from '@/components/PhotoPicker'
import { useJournal } from '@/contexts/JournalContext'
import { journalCategories } from '@/constants/content'
import { todayKey } from '@/utils/date'
import { confirmAction, showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'
import type { MoodKey } from '@/types'

export default function JournalFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { items, add, update, remove } = useJournal()
  const existing = id ? items.find((e) => e.id === id) : undefined

  const [title, setTitle] = useState(existing?.title ?? '')
  const [content, setContent] = useState(existing?.content ?? '')
  const [date, setDate] = useState<string>(existing?.date ?? todayKey())
  const [mood, setMood] = useState<MoodKey | null>(existing?.mood ?? null)
  const [category, setCategory] = useState(existing?.category ?? journalCategories[0])
  const [photos, setPhotos] = useState<string[]>(existing?.photos ?? [])
  const [titleError, setTitleError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const save = async () => {
    if (!title.trim()) return setTitleError('Give this entry a title.')
    setTitleError(null)
    setBusy(true)
    try {
      const data = { title: title.trim(), content: content.trim(), date, mood, category, photos }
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
    confirmAction('Delete this entry?', 'This memory will be removed for good.', 'Delete', async () => {
      try {
        await remove(existing.id)
        router.dismissTo('/journal')
      } catch (e) {
        showError(friendlyError(e))
      }
    })
  }

  return (
    <FormScreen title={existing ? 'Edit entry' : 'New entry'}>
      <Input label="Title" value={title} onChangeText={setTitle} error={titleError} placeholder="A little title for today" maxLength={80} />
      <DateField label="Date" value={date} onChange={(v) => v && setDate(v)} />
      <View style={{ gap: 6 }}>
        <AppText variant="label" muted>
          Mood
        </AppText>
        <MoodPicker value={mood} onChange={setMood} />
      </View>
      <View style={{ gap: 6 }}>
        <AppText variant="label" muted>
          Category
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {journalCategories.map((c) => (
            <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </View>
      </View>
      <Input label="Your thoughts" value={content} onChangeText={setContent} multiline placeholder="Dear diary..." />
      <PhotoPicker photos={photos} onChange={setPhotos} />
      <Button title={existing ? 'Save changes' : 'Save entry'} onPress={save} loading={busy} />
      {existing ? <Button title="Delete entry" variant="danger" onPress={askDelete} /> : null}
    </FormScreen>
  )
}
