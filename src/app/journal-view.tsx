import React from 'react'
import { ScrollView, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Image } from 'expo-image'
import { FormScreen } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { Button, IconButton } from '@/components/ui/Controls'
import { EmptyState } from '@/components/ui/Feedback'
import { useJournal } from '@/contexts/JournalContext'
import { useTheme } from '@/contexts/ThemeContext'
import { moodMeta } from '@/constants/content'
import { formatLong } from '@/utils/date'
import { confirmAction, showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'

export default function JournalViewScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { items, remove } = useJournal()
  const { colors } = useTheme()
  const entry = items.find((e) => e.id === id)

  if (!entry) {
    return (
      <FormScreen title="Journal entry">
        <EmptyState title="Entry not found" message="It may have been deleted." actionLabel="Back to journal" onAction={() => router.back()} />
      </FormScreen>
    )
  }

  const mood = moodMeta(entry.mood)

  const askDelete = () =>
    confirmAction('Delete this entry?', 'This memory will be removed for good.', 'Delete', async () => {
      try {
        await remove(entry.id)
        router.back()
      } catch (e) {
        showError(friendlyError(e))
      }
    })

  return (
    <FormScreen
      title="Journal entry"
      right={<IconButton icon="create-outline" label="Edit entry" onPress={() => router.push({ pathname: '/journal-form', params: { id: entry.id } })} />}
    >
      <View style={{ gap: 6 }}>
        <AppText variant="label" color={colors.link}>
          {formatLong(entry.date)} · {entry.category}
        </AppText>
        <AppText variant="title">{entry.title}</AppText>
        {mood ? (
          <AppText variant="body" muted>
            {mood.emoji} Feeling {mood.label.toLowerCase()}
          </AppText>
        ) : null}
      </View>
      {entry.content ? <AppText variant="body" style={{ fontSize: 16, lineHeight: 26 }}>{entry.content}</AppText> : null}
      {entry.photos.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {entry.photos.map((uri, i) => (
            <Image key={i} source={{ uri }} style={{ width: 260, height: 320, borderRadius: 22 }} contentFit="cover" />
          ))}
        </ScrollView>
      ) : null}
      <Button title="Delete entry" variant="danger" onPress={askDelete} />
    </FormScreen>
  )
}
