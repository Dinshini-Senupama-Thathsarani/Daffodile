import React, { useMemo } from 'react'
import { FlatList, Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Screen, ScreenHeader, Card } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { FAB, ProgressBar } from '@/components/ui/Controls'
import { EmptyState, ErrorBanner, LoadingView } from '@/components/ui/Feedback'
import { useHabits } from '@/contexts/HabitContext'
import { useTheme } from '@/contexts/ThemeContext'
import { fromKey, startOfWeek, toKey, todayKey, weekKeys } from '@/utils/date'
import { bestStreak, currentStreak, percent, periodStats } from '@/utils/habits'
import { showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'
import type { Habit } from '@/types'

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

interface CardProps {
  habit: Habit
  dates: Set<string>
  week: string[]
  today: string
  onToggle: (habitId: string, date: string) => void
}

const HabitCard = React.memo(function HabitCard({ habit, dates, week, today, onToggle }: CardProps) {
  const { colors } = useTheme()
  const streak = currentStreak(dates)
  const createdKey = toKey(new Date(habit.createdAt))
  const doneToday = dates.has(today)
  const now = new Date()
  const monthStats = periodStats(habit.createdAt, dates, new Date(now.getFullYear(), now.getMonth(), 1), now)
  const weekStats = periodStats(habit.createdAt, dates, startOfWeek(now), now)

  return (
    <Card style={{ gap: 14 }}>
      <View style={styles.top}>
        <Pressable style={styles.titleRow} onPress={() => router.push({ pathname: '/habit-form', params: { id: habit.id } })} accessibilityRole="button" accessibilityLabel={`Edit ${habit.name}`}>
          <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>
            <AppText style={{ fontSize: 22, lineHeight: 28 }}>{habit.icon}</AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="heading" numberOfLines={1}>
              {habit.name}
            </AppText>
            <AppText variant="caption" muted>
              {streak > 0 ? `${streak} day streak · best ${Math.max(streak, bestStreak(dates))}` : 'Start your streak today'}
            </AppText>
          </View>
        </Pressable>
        <Pressable
          onPress={() => onToggle(habit.id, today)}
          hitSlop={8}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: doneToday }}
          accessibilityLabel={`Check in ${habit.name} for today`}
          style={[styles.check, { backgroundColor: doneToday ? colors.primary : 'transparent', borderColor: colors.primary }]}
        >
          <Ionicons name="checkmark" size={24} color={doneToday ? colors.onPrimary : colors.primary} />
        </Pressable>
      </View>

      <View style={styles.week}>
        {week.map((key, i) => {
          const done = dates.has(key)
          const disabled = key > today || key < createdKey
          return (
            <Pressable key={key} disabled={disabled} onPress={() => onToggle(habit.id, key)} style={{ alignItems: 'center', gap: 4, opacity: disabled ? 0.35 : 1 }} accessibilityLabel={`${habit.name} on ${key}`}>
              <AppText variant="caption" muted>
                {LETTERS[i]}
              </AppText>
              <View
                style={[
                  styles.dayDot,
                  { backgroundColor: done ? colors.primary : colors.surfaceAlt, borderColor: key === today ? colors.primary : 'transparent' },
                ]}
              >
                <AppText variant="caption" color={done ? colors.onPrimary : colors.textMuted}>
                  {fromKey(key).getDate()}
                </AppText>
              </View>
            </Pressable>
          )
        })}
      </View>

      <View style={{ gap: 6 }}>
        <View style={styles.statRow}>
          <AppText variant="caption" muted>
            This week
          </AppText>
          <AppText variant="caption">{percent(weekStats.done, weekStats.possible)}%</AppText>
        </View>
        <ProgressBar value={weekStats.possible ? weekStats.done / weekStats.possible : 0} height={6} />
        <View style={styles.statRow}>
          <AppText variant="caption" muted>
            This month
          </AppText>
          <AppText variant="caption">
            {monthStats.done}/{monthStats.possible} days · {percent(monthStats.done, monthStats.possible)}%
          </AppText>
        </View>
        <ProgressBar value={monthStats.possible ? monthStats.done / monthStats.possible : 0} height={6} />
      </View>
    </Card>
  )
})

export default function HabitsScreen() {
  const { colors } = useTheme()
  const { habits, datesByHabit, loading, error, toggleCheckIn } = useHabits()
  const today = todayKey()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const week = useMemo(() => weekKeys(new Date()), [today])
  const empty = useMemo(() => new Set<string>(), [])

  const sorted = useMemo(() => [...habits].sort((a, b) => a.createdAt - b.createdAt), [habits])
  const doneToday = sorted.filter((h) => datesByHabit.get(h.id)?.has(today)).length
  const bestCurrent = sorted.reduce((max, h) => Math.max(max, currentStreak(datesByHabit.get(h.id) ?? empty)), 0)

  const now = new Date()
  const weekTotals = sorted.reduce(
    (acc, h) => {
      const s = periodStats(h.createdAt, datesByHabit.get(h.id) ?? empty, startOfWeek(now), now)
      return { done: acc.done + s.done, possible: acc.possible + s.possible }
    },
    { done: 0, possible: 0 },
  )

  const onToggle = React.useCallback(
    (habitId: string, date: string) => {
      toggleCheckIn(habitId, date).catch((e) => showError(friendlyError(e)))
    },
    [toggleCheckIn],
  )

  const summary =
    sorted.length > 0 ? (
      <View style={{ gap: 12, paddingBottom: 14 }}>
        {error ? <ErrorBanner message={error} /> : null}
        <Card style={[styles.summary, { backgroundColor: colors.surfaceAlt }]}>
          <View style={styles.summaryItem}>
            <AppText variant="title">
              {doneToday}/{sorted.length}
            </AppText>
            <AppText variant="caption" muted>
              today
            </AppText>
          </View>
          <View style={styles.summaryItem}>
            <AppText variant="title">{percent(weekTotals.done, weekTotals.possible)}%</AppText>
            <AppText variant="caption" muted>
              this week
            </AppText>
          </View>
          <View style={styles.summaryItem}>
            <AppText variant="title">{bestCurrent}</AppText>
            <AppText variant="caption" muted>
              best streak
            </AppText>
          </View>
        </Card>
      </View>
    ) : undefined

  return (
    <Screen>
      <ScreenHeader title="Habits" subtitle="Tiny steps, every day" />
      {loading ? (
        <LoadingView />
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(h) => h.id}
          renderItem={({ item }) => <HabitCard habit={item} dates={datesByHabit.get(item.id) ?? empty} week={week} today={today} onToggle={onToggle} />}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListHeaderComponent={summary}
          ListEmptyComponent={
            <>
              {error ? <ErrorBanner message={error} /> : null}
              <EmptyState title="No habits yet" message="Pick one small thing you want to do every day and check it off here." actionLabel="Create a habit" onAction={() => router.push('/habit-form')} />
            </>
          }
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        />
      )}
      <FAB label="New habit" onPress={() => router.push('/habit-form')} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  check: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  dayDot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summary: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 18 },
  summaryItem: { alignItems: 'center' },
})
