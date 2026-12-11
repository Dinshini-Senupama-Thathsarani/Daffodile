import React, { useMemo, useState } from 'react'
import { Pressable, ScrollView, SectionList, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Image } from 'expo-image'
import { Screen, ScreenHeader, Card } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { Chip, FAB, IconButton, Input } from '@/components/ui/Controls'
import { EmptyState, ErrorBanner, LoadingView } from '@/components/ui/Feedback'
import { useJournal } from '@/contexts/JournalContext'
import { useTheme } from '@/contexts/ThemeContext'
import { journalCategories, moodMeta } from '@/constants/content'
import { formatMonthKey, formatShort } from '@/utils/date'
import type { JournalEntry } from '@/types'

const EntryCard = React.memo(function EntryCard({ entry }: { entry: JournalEntry }) {
  const { colors } = useTheme()
  const mood = moodMeta(entry.mood)
  return (
    <Pressable onPress={() => router.push({ pathname: '/journal-view', params: { id: entry.id } })} accessibilityRole="button" accessibilityLabel={`Open ${entry.title}`}>
      <Card style={{ gap: 8 }}>
        <View style={styles.cardTop}>
          <AppText variant="caption" muted style={{ flex: 1 }}>
            {formatShort(entry.date)} · {entry.category}
          </AppText>
          {mood ? <AppText style={{ fontSize: 20, lineHeight: 24 }}>{mood.emoji}</AppText> : null}
        </View>
        <AppText variant="heading" numberOfLines={2}>
          {entry.title}
        </AppText>
        {entry.content ? (
          <AppText variant="body" muted numberOfLines={3}>
            {entry.content}
          </AppText>
        ) : null}
        {entry.photos.length > 0 ? (
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Image source={{ uri: entry.photos[0] }} style={styles.thumb} contentFit="cover" />
            {entry.photos.length > 1 ? (
              <AppText variant="caption" color={colors.link}>
                {`+${entry.photos.length - 1} more`}
              </AppText>
            ) : null}
          </View>
        ) : null}
      </Card>
    </Pressable>
  )
})

export default function JournalScreen() {
  const { colors } = useTheme()
  const { items, loading, error } = useJournal()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [newestFirst, setNewestFirst] = useState(true)

  const sections = useMemo(() => {
    const term = search.trim().toLowerCase()
    const filtered = items
      .filter((e) => (category ? e.category === category : true))
      .filter((e) => (term ? `${e.title} ${e.content}`.toLowerCase().includes(term) : true))
      .sort((a, b) => (newestFirst ? b.date.localeCompare(a.date) || b.createdAt - a.createdAt : a.date.localeCompare(b.date) || a.createdAt - b.createdAt))
    const groups: { title: string; data: JournalEntry[] }[] = []
    for (const entry of filtered) {
      const title = formatMonthKey(entry.date)
      const last = groups[groups.length - 1]
      if (last && last.title === title) last.data.push(entry)
      else groups.push({ title, data: [entry] })
    }
    return groups
  }, [items, search, category, newestFirst])

  const filtering = search.trim().length > 0 || category !== null

  return (
    <Screen>
      <ScreenHeader title="My journal" subtitle={`${items.length} ${items.length === 1 ? 'memory' : 'memories'} kept`} />
      <View style={{ paddingHorizontal: 20, gap: 12, paddingBottom: 8 }}>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Input icon="search-outline" placeholder="Search your entries" value={search} onChangeText={setSearch} returnKeyType="search" />
          </View>
          <IconButton
            icon={newestFirst ? 'arrow-down' : 'arrow-up'}
            label={newestFirst ? 'Showing newest first' : 'Showing oldest first'}
            onPress={() => setNewestFirst((v) => !v)}
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Chip label="All" selected={category === null} onPress={() => setCategory(null)} />
          {journalCategories.map((c) => (
            <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(category === c ? null : c)} />
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <LoadingView />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(entry) => entry.id}
          renderItem={({ item }) => <EntryCard entry={item} />}
          renderSectionHeader={({ section }) => (
            <View style={[styles.sectionHeader, { backgroundColor: colors.bg }]}>
              <AppText variant="label" color={colors.link}>
                {section.title}
              </AppText>
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          stickySectionHeadersEnabled
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110, flexGrow: 1 }}
          ListHeaderComponent={error ? <ErrorBanner message={error} /> : undefined}
          ListEmptyComponent={
            filtering ? (
              <EmptyState title="Nothing matches" message="Try a different word or clear the category filter." actionLabel="Clear filters" onAction={() => { setSearch(''); setCategory(null) }} />
            ) : (
              <EmptyState title="Your first page awaits" message="Write about your day, add a photo, pick a mood. It only takes a minute." actionLabel="Write an entry" onAction={() => router.push('/journal-form')} />
            )
          }
          keyboardShouldPersistTaps="handled"
          initialNumToRender={8}
          windowSize={7}
        />
      )}
      <FAB label="New journal entry" onPress={() => router.push('/journal-form')} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 64, height: 64, borderRadius: 12 },
  sectionHeader: { paddingVertical: 8 },
})
