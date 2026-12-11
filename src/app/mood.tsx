import React, { useMemo, useState } from 'react'
import { Pressable, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { FormScreen, Card, Section } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { Button, Input, Segmented } from '@/components/ui/Controls'
import { ErrorBanner, LoadingView } from '@/components/ui/Feedback'
import { MoodPicker } from '@/components/MoodPicker'
import { useMoods } from '@/contexts/MoodContext'
import { useTheme } from '@/contexts/ThemeContext'
import { affirmations, moodMeta } from '@/constants/content'
import { addDays, dayOfYear, formatShort, toKey, todayKey } from '@/utils/date'
import { confirmAction, showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'
import type { GratitudeEntry, MoodKey } from '@/types'

type Tab = 'gratitude' | 'memory'

export default function MoodScreen() {
  const { colors } = useTheme()
  const { moods, gratitude, loading, error, saveMood, removeMood, addGratitude, updateGratitude, removeGratitude } = useMoods()
  const today = todayKey()
  const todaysMood = moods.find((m) => m.date === today)
  const [note, setNote] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('gratitude')
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<GratitudeEntry | null>(null)
  const [busy, setBusy] = useState(false)

  const affirmation = affirmations[dayOfYear() % affirmations.length]

  const last7 = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const key = toKey(addDays(new Date(), i - 6))
        return { key, mood: moods.find((m) => m.date === key) }
      }),
    [moods],
  )
  const history = useMemo(() => [...moods].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10), [moods])
  const entries = useMemo(
    () => gratitude.filter((g) => g.type === tab).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt),
    [gratitude, tab],
  )

  const pickMood = async (mood: MoodKey) => {
    try {
      await saveMood(today, mood, note ?? todaysMood?.note ?? '')
    } catch (e) {
      showError(friendlyError(e))
    }
  }

  const saveNote = async () => {
    if (!todaysMood) return showError('Pick a mood first, then add a note.')
    try {
      await saveMood(today, todaysMood.mood, (note ?? '').trim())
      setNote(null)
    } catch (e) {
      showError(friendlyError(e))
    }
  }

  const submitEntry = async () => {
    if (!text.trim()) return
    setBusy(true)
    try {
      if (editing) await updateGratitude(editing.id, { text: text.trim() })
      else await addGratitude({ text: text.trim(), date: today, type: tab })
      setText('')
      setEditing(null)
    } catch (e) {
      showError(friendlyError(e))
    } finally {
      setBusy(false)
    }
  }

  const askDeleteEntry = (entry: GratitudeEntry) =>
    confirmAction('Delete this entry?', 'It will be removed from your list.', 'Delete', () => {
      removeGratitude(entry.id).catch((e) => showError(friendlyError(e)))
      if (editing?.id === entry.id) {
        setEditing(null)
        setText('')
      }
    })

  return (
    <FormScreen title="Mood & gratitude">
      {loading ? <LoadingView /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      <Card style={{ backgroundColor: colors.surfaceAlt, gap: 4 }}>
        <AppText variant="caption" muted>
          Today’s affirmation
        </AppText>
        <AppText variant="heading">{affirmation}</AppText>
      </Card>

      <Section title="How are you today?">
        <MoodPicker value={todaysMood?.mood ?? null} onChange={pickMood} />
        {todaysMood ? (
          <View style={{ gap: 10 }}>
            <Input
              placeholder="A note about today (optional)"
              value={note ?? todaysMood.note}
              onChangeText={setNote}
              maxLength={140}
            />
            {note !== null && note !== todaysMood.note ? <Button title="Save note" variant="soft" onPress={saveNote} /> : null}
          </View>
        ) : null}
      </Section>

      <Section title="Last 7 days">
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {last7.map(({ key, mood }) => (
            <View key={key} style={{ alignItems: 'center', gap: 4 }}>
              <AppText style={{ fontSize: 22, lineHeight: 28 }}>{mood ? moodMeta(mood.mood)?.emoji : '·'}</AppText>
              <AppText variant="caption" muted>
                {formatShort(key).slice(0, 3)}
              </AppText>
            </View>
          ))}
        </Card>
        {history.length > 0 ? (
          <Card style={{ gap: 12 }}>
            {history.map((m) => (
              <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <AppText style={{ fontSize: 24, lineHeight: 30 }}>{moodMeta(m.mood)?.emoji}</AppText>
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyBold">{formatShort(m.date)}</AppText>
                  {m.note ? (
                    <AppText variant="caption" muted numberOfLines={2}>
                      {m.note}
                    </AppText>
                  ) : null}
                </View>
                <Pressable
                  hitSlop={10}
                  accessibilityLabel={`Delete mood on ${m.date}`}
                  onPress={() => confirmAction('Delete this mood?', 'This day will have no mood recorded.', 'Delete', () => removeMood(m.id).catch((e) => showError(friendlyError(e))))}
                >
                  <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
          </Card>
        ) : null}
      </Section>

      <Section title="Gratitude & happy memories">
        <Segmented
          options={[
            { key: 'gratitude', label: 'Gratitude' },
            { key: 'memory', label: 'Positive memories' },
          ]}
          value={tab}
          onChange={(next) => {
            setTab(next)
            setEditing(null)
            setText('')
          }}
        />
        <Input
          value={text}
          onChangeText={setText}
          placeholder={tab === 'gratitude' ? 'Today I am grateful for...' : 'A moment that made me smile...'}
          maxLength={200}
        />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title={editing ? 'Save changes' : tab === 'gratitude' ? 'Add gratitude' : 'Add memory'} onPress={submitEntry} loading={busy} disabled={!text.trim()} style={{ flex: 1 }} />
          {editing ? (
            <Button
              title="Cancel"
              variant="ghost"
              onPress={() => {
                setEditing(null)
                setText('')
              }}
            />
          ) : null}
        </View>
        {entries.length === 0 ? (
          <AppText variant="body" muted>
            {tab === 'gratitude' ? 'Write down one thing you are thankful for.' : 'Save a happy moment so you can revisit it on a hard day.'}
          </AppText>
        ) : (
          <Card style={{ gap: 14 }}>
            {entries.map((entry) => (
              <View key={entry.id} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
                <Pressable
                  style={{ flex: 1, gap: 2 }}
                  onPress={() => {
                    setEditing(entry)
                    setText(entry.text)
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${entry.text}`}
                >
                  <AppText variant="body">{entry.text}</AppText>
                  <AppText variant="caption" muted>
                    {formatShort(entry.date)}
                  </AppText>
                </Pressable>
                <Pressable hitSlop={10} onPress={() => askDeleteEntry(entry)} accessibilityLabel="Delete entry">
                  <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
          </Card>
        )}
      </Section>
    </FormScreen>
  )
}
