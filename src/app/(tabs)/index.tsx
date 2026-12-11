import React, { useMemo } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Card, Screen, Section } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { Daffodil } from '@/components/ui/Daffodil'
import { ProgressBar } from '@/components/ui/Controls'
import { ErrorBanner, LoadingView } from '@/components/ui/Feedback'
import { MoodPicker } from '@/components/MoodPicker'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { useTasks } from '@/contexts/TaskContext'
import { useHabits } from '@/contexts/HabitContext'
import { useMoods } from '@/contexts/MoodContext'
import { affirmations, moodMeta, quotes } from '@/constants/content'
import { dayOfYear, formatLong, formatShort, formatTime, greeting, todayKey } from '@/utils/date'
import { showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'
import { cancelNotification } from '@/services/notifications'
import type { Task } from '@/types'

const priorityRank = { high: 0, medium: 1, low: 2 }

type IconName = React.ComponentProps<typeof Ionicons>['name']

export default function HomeScreen() {
  const { colors } = useTheme()
  const { user, profile } = useAuth()
  const tasks = useTasks()
  const habits = useHabits()
  const moods = useMoods()
  const today = todayKey()

  const name = (profile?.displayName || user?.displayName || '').split(' ')[0]
  const quote = quotes[dayOfYear() % quotes.length]
  const affirmation = affirmations[dayOfYear() % affirmations.length]

  const todaysTasks = useMemo(
    () =>
      tasks.items
        .filter((t) => t.dueDate === today)
        .sort((a, b) => Number(a.completed) - Number(b.completed) || priorityRank[a.priority] - priorityRank[b.priority]),
    [tasks.items, today],
  )
  const upcoming = useMemo(
    () =>
      tasks.items
        .filter((t) => !t.completed && t.dueDate > today)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || (a.time ?? '').localeCompare(b.time ?? ''))
        .slice(0, 4),
    [tasks.items, today],
  )
  const habitsDone = habits.habits.filter((h) => habits.datesByHabit.get(h.id)?.has(today)).length
  const todaysMood = moods.moods.find((m) => m.date === today)

  const toggleTask = async (task: Task) => {
    try {
      await tasks.update(task.id, { completed: !task.completed })
      if (!task.completed) await cancelNotification(task.notificationId)
    } catch (e) {
      showError(friendlyError(e))
    }
  }

  const quickActions: { label: string; icon: IconName; onPress: () => void }[] = [
    { label: 'New entry', icon: 'create-outline', onPress: () => router.push('/journal-form') },
    { label: 'Add task', icon: 'checkbox-outline', onPress: () => router.push('/task-form') },
    { label: 'Habits', icon: 'leaf-outline', onPress: () => router.push('/habits') },
    { label: 'Mood', icon: 'happy-outline', onPress: () => router.push('/mood') },
  ]

  if (tasks.loading || habits.loading) {
    return (
      <Screen>
        <LoadingView />
      </Screen>
    )
  }

  const loadError = tasks.error || habits.error || moods.error

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32, gap: 22 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={{ flex: 1 }}>
            <AppText variant="title">{name ? `${greeting()}, ${name}` : greeting()}</AppText>
            <AppText variant="body" muted>
              {formatLong(today)}
            </AppText>
          </View>
          <Daffodil size={64} />
        </View>

        {loadError ? <ErrorBanner message={loadError} /> : null}

        {/* The quote sits on a "paper note" with a strip of washi tape. */}
        <View>
          <View style={[styles.tape, { backgroundColor: colors.primarySoft }]} />
          <Card style={{ backgroundColor: colors.surfaceAlt, gap: 8, paddingTop: 22 }}>
            <AppText variant="caption" muted>
              Today’s thought
            </AppText>
            <AppText variant="heading">{quote}</AppText>
          </Card>
        </View>

        <View style={styles.actions}>
          {quickActions.map((a) => (
            <Pressable key={a.label} onPress={a.onPress} accessibilityRole="button" accessibilityLabel={a.label} style={{ flex: 1 }}>
              <View style={[styles.action, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Ionicons name={a.icon} size={22} color={colors.link} />
                <AppText variant="caption" align="center">
                  {a.label}
                </AppText>
              </View>
            </Pressable>
          ))}
        </View>

        <Section title="How are you feeling?" actionLabel="Mood journal" onAction={() => router.push('/mood')}>
          {todaysMood ? (
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <AppText style={{ fontSize: 34, lineHeight: 40 }}>{moodMeta(todaysMood.mood)?.emoji}</AppText>
              <View style={{ flex: 1 }}>
                <AppText variant="bodyBold">Feeling {moodMeta(todaysMood.mood)?.label.toLowerCase()} today</AppText>
                <AppText variant="caption" muted>
                  {affirmation}
                </AppText>
              </View>
            </Card>
          ) : (
            <Card style={{ gap: 12 }}>
              <MoodPicker
                value={null}
                compact
                onChange={(mood) => moods.saveMood(today, mood).catch((e) => showError(friendlyError(e)))}
              />
              <AppText variant="caption" muted>
                {affirmation}
              </AppText>
            </Card>
          )}
        </Section>

        <Section title="Today's tasks" actionLabel="Planner" onAction={() => router.push('/planner')}>
          {todaysTasks.length === 0 ? (
            <Card>
              <AppText variant="body" muted>
                Nothing planned for today. Add a task and give the day a shape.
              </AppText>
            </Card>
          ) : (
            <Card style={{ gap: 12 }}>
              {todaysTasks.slice(0, 5).map((task) => (
                <Pressable key={task.id} onPress={() => toggleTask(task)} style={styles.taskRow} accessibilityRole="checkbox" accessibilityState={{ checked: task.completed }}>
                  <Ionicons
                    name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
                    size={26}
                    color={task.completed ? colors.success : colors.textMuted}
                  />
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodyBold" style={task.completed ? { textDecorationLine: 'line-through', opacity: 0.55 } : undefined}>
                      {task.title}
                    </AppText>
                    {task.time ? (
                      <AppText variant="caption" muted>
                        {formatTime(task.time)}
                      </AppText>
                    ) : null}
                  </View>
                </Pressable>
              ))}
              {todaysTasks.length > 5 ? (
                <AppText variant="caption" muted>
                  {`+${todaysTasks.length - 5} more in your planner`}
                </AppText>
              ) : null}
            </Card>
          )}
        </Section>

        <Section title="Habit progress" actionLabel="All habits" onAction={() => router.push('/habits')}>
          <Card style={{ gap: 10 }}>
            {habits.habits.length === 0 ? (
              <AppText variant="body" muted>
                Start a small daily habit, like a glass of water or ten pages of a book.
              </AppText>
            ) : (
              <>
                <AppText variant="bodyBold">
                  {habitsDone} of {habits.habits.length} done today
                </AppText>
                <ProgressBar value={habitsDone / habits.habits.length} />
              </>
            )}
          </Card>
        </Section>

        <Section title="Coming up">
          {upcoming.length === 0 ? (
            <Card>
              <AppText variant="body" muted>
                No upcoming events or tasks yet.
              </AppText>
            </Card>
          ) : (
            <Card style={{ gap: 14 }}>
              {upcoming.map((task) => (
                <Pressable key={task.id} onPress={() => router.push({ pathname: '/task-form', params: { id: task.id } })} style={styles.taskRow}>
                  <Ionicons name={task.kind === 'event' ? 'sparkles-outline' : 'ellipse-outline'} size={22} color={colors.link} />
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodyBold">{task.title}</AppText>
                    <AppText variant="caption" muted>
                      {formatShort(task.dueDate)}
                      {task.time ? `, ${formatTime(task.time)}` : ''}
                    </AppText>
                  </View>
                </Pressable>
              ))}
            </Card>
          )}
        </Section>
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tape: { position: 'absolute', top: -8, alignSelf: 'center', width: 92, height: 22, borderRadius: 4, opacity: 0.9, zIndex: 2, transform: [{ rotate: '-3deg' }] },
  actions: { flexDirection: 'row', gap: 10 },
  action: { alignItems: 'center', gap: 6, paddingVertical: 14, borderRadius: 18, borderWidth: 1 },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
})
