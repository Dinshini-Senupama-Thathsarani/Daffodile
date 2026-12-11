import React, { useMemo, useState } from 'react'
import { FlatList, Pressable, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Screen, ScreenHeader, Card } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { FAB, ProgressBar, Segmented } from '@/components/ui/Controls'
import { EmptyState, ErrorBanner, LoadingView } from '@/components/ui/Feedback'
import { useGoals } from '@/contexts/GoalContext'
import { useTheme } from '@/contexts/ThemeContext'
import { BUCKET_TARGET } from '@/constants/content'
import { formatShort, todayKey } from '@/utils/date'
import { showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'
import type { Goal, GoalHorizon } from '@/types'

type Filter = GoalHorizon | 'all'

const GoalCard = React.memo(function GoalCard({ goal, onToggle }: { goal: Goal; onToggle: (goal: Goal) => void }) {
  const { colors } = useTheme()
  const overdue = !goal.completed && goal.deadline !== null && goal.deadline < todayKey()
  const isBucket = goal.horizon === 'bucket'
  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {isBucket ? (
          <Pressable onPress={() => onToggle(goal)} hitSlop={10} accessibilityRole="checkbox" accessibilityState={{ checked: goal.completed }} accessibilityLabel={`Complete ${goal.title}`}>
            <Ionicons name={goal.completed ? 'checkmark-circle' : 'ellipse-outline'} size={28} color={goal.completed ? colors.success : colors.textMuted} />
          </Pressable>
        ) : null}
        <Pressable style={{ flex: 1, gap: 4 }} onPress={() => router.push({ pathname: '/goal-form', params: { id: goal.id } })} accessibilityRole="button" accessibilityLabel={`Edit ${goal.title}`}>
          <AppText variant="heading" numberOfLines={2} style={goal.completed ? { textDecorationLine: 'line-through', opacity: 0.6 } : undefined}>
            {goal.title}
          </AppText>
          <AppText variant="caption" muted>
            {goal.category} · {goal.horizon === 'bucket' ? '27 in 2027' : goal.horizon === 'yearly' ? 'Yearly' : 'Monthly'}
            {goal.deadline ? ` · by ${formatShort(goal.deadline)}` : ''}
          </AppText>
          {overdue ? (
            <AppText variant="caption" color={colors.danger}>
              Past its deadline
            </AppText>
          ) : null}
        </Pressable>
      </View>
      {!isBucket ? (
        <View style={{ gap: 6 }}>
          <ProgressBar value={goal.progress / 100} color={goal.completed ? colors.success : colors.primary} />
          <AppText variant="caption" muted>
            {goal.completed ? 'Completed 🎉' : `${goal.progress}% there`}
          </AppText>
        </View>
      ) : null}
    </Card>
  )
})

export default function GoalsScreen() {
  const { colors } = useTheme()
  const { items, loading, error, update } = useGoals()
  const [filter, setFilter] = useState<Filter>('all')

  const visible = useMemo(
    () =>
      items
        .filter((g) => filter === 'all' || g.horizon === filter)
        .sort((a, b) => Number(a.completed) - Number(b.completed) || (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999') || a.createdAt - b.createdAt),
    [items, filter],
  )

  const bucket = items.filter((g) => g.horizon === 'bucket')
  const bucketDone = bucket.filter((g) => g.completed).length
  const completed = items.filter((g) => g.completed).length

  const toggle = React.useCallback(
    (goal: Goal) => {
      update(goal.id, { completed: !goal.completed, progress: goal.completed ? 0 : 100 }).catch((e) => showError(friendlyError(e)))
    },
    [update],
  )

  const header = (
    <View style={{ gap: 14, paddingBottom: 12 }}>
      <Segmented
        options={[
          { key: 'all', label: 'All' },
          { key: 'yearly', label: 'Yearly' },
          { key: 'monthly', label: 'Monthly' },
          { key: 'bucket', label: '27 in 2027' },
        ]}
        value={filter}
        onChange={setFilter}
      />
      {error ? <ErrorBanner message={error} /> : null}
      {filter === 'bucket' ? (
        <Card style={{ gap: 8, backgroundColor: colors.surfaceAlt }}>
          <AppText variant="heading">
            {bucketDone} of {BUCKET_TARGET} things done
          </AppText>
          <ProgressBar value={bucketDone / BUCKET_TARGET} />
          <AppText variant="caption" muted>
            {bucket.length < BUCKET_TARGET ? `${BUCKET_TARGET - bucket.length} spots left on your list` : 'Your list is full. Go make it happen.'}
          </AppText>
        </Card>
      ) : items.length > 0 ? (
        <AppText variant="label" color={colors.link}>
          {completed} of {items.length} goals completed
        </AppText>
      ) : null}
    </View>
  )

  return (
    <Screen>
      <ScreenHeader title="Goals" subtitle="Dream it, date it, do it" />
      {loading ? (
        <LoadingView />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(g) => g.id}
          renderItem={({ item }) => <GoalCard goal={item} onToggle={toggle} />}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              title={filter === 'bucket' ? 'Your 27 things start here' : 'No goals here yet'}
              message={filter === 'bucket' ? 'Add the experiences you want to collect in 2027, big or small.' : 'Set a goal, give it a deadline, and watch the progress bar fill.'}
              actionLabel="Add a goal"
              onAction={() => router.push({ pathname: '/goal-form', params: { horizon: filter === 'all' ? 'yearly' : filter } })}
            />
          }
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        />
      )}
      <FAB label="New goal" onPress={() => router.push({ pathname: '/goal-form', params: { horizon: filter === 'all' ? 'yearly' : filter } })} />
    </Screen>
  )
}

