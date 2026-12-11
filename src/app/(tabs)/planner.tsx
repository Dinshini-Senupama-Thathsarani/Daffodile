import React, { useMemo, useState } from 'react'
import { Pressable, SectionList, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Screen, ScreenHeader, Card } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { FAB, Segmented } from '@/components/ui/Controls'
import { EmptyState, ErrorBanner, LoadingView } from '@/components/ui/Feedback'
import { MonthCalendar, WeekStrip } from '@/components/ui/Calendar'
import { useTasks } from '@/contexts/TaskContext'
import { useTheme } from '@/contexts/ThemeContext'
import { addDays, formatLong, formatMonthYear, formatShort, formatTime, fromKey, startOfWeek, toKey, todayKey, weekKeys } from '@/utils/date'
import { showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'
import { cancelNotification } from '@/services/notifications'
import type { Priority, Task } from '@/types'

type View_ = 'day' | 'week' | 'month'

const priorityRank: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

const TaskRow = React.memo(function TaskRow({ task, onToggle }: { task: Task; onToggle: (task: Task) => void }) {
  const { colors } = useTheme()
  const priorityColor = { high: colors.danger, medium: colors.primary, low: colors.success }[task.priority]
  return (
    <Card style={styles.taskCard}>
      <Pressable onPress={() => onToggle(task)} hitSlop={10} accessibilityRole="checkbox" accessibilityState={{ checked: task.completed }} accessibilityLabel={`Complete ${task.title}`}>
        <Ionicons name={task.completed ? 'checkmark-circle' : 'ellipse-outline'} size={28} color={task.completed ? colors.success : colors.textMuted} />
      </Pressable>
      <Pressable style={{ flex: 1, gap: 2 }} onPress={() => router.push({ pathname: '/task-form', params: { id: task.id } })} accessibilityRole="button" accessibilityLabel={`Edit ${task.title}`}>
        <AppText variant="bodyBold" style={task.completed ? { textDecorationLine: 'line-through', opacity: 0.55 } : undefined}>
          {task.title}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={[styles.priorityDot, { backgroundColor: priorityColor }]} />
          <AppText variant="caption" muted>
            {task.kind === 'event' ? 'Event' : 'Task'} · {task.priority}
            {task.time ? ` · ${formatTime(task.time)}` : ''}
            {task.reminder ? ' · reminder' : ''}
          </AppText>
        </View>
      </Pressable>
    </Card>
  )
})

export default function PlannerScreen() {
  const { colors } = useTheme()
  const { items, loading, error, update } = useTasks()
  const [mode, setMode] = useState<View_>('day')
  const [selected, setSelected] = useState(todayKey())
  const [showDone, setShowDone] = useState(true)

  const selectedDate = fromKey(selected)

  const markers = useMemo(() => {
    const map: Record<string, number> = {}
    for (const t of items) map[t.dueDate] = (map[t.dueDate] ?? 0) + 1
    return map
  }, [items])

  const sections = useMemo(() => {
    const keys = mode === 'week' ? weekKeys(selectedDate) : [selected]
    return keys
      .map((key) => ({
        title: formatLong(key),
        key,
        data: items
          .filter((t) => t.dueDate === key && (showDone || !t.completed))
          .sort(
            (a, b) =>
              Number(a.completed) - Number(b.completed) ||
              (a.time ?? '99:99').localeCompare(b.time ?? '99:99') ||
              priorityRank[a.priority] - priorityRank[b.priority],
          ),
      }))
      .filter((s) => s.data.length > 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, mode, selected, showDone])

  const toggle = React.useCallback(
    async (task: Task) => {
      try {
        await update(task.id, { completed: !task.completed })
        if (!task.completed) await cancelNotification(task.notificationId)
      } catch (e) {
        showError(friendlyError(e))
      }
    },
    [update],
  )

  const move = (direction: number) => {
    if (mode === 'day') setSelected(toKey(addDays(selectedDate, direction)))
    else if (mode === 'week') setSelected(toKey(addDays(selectedDate, direction * 7)))
  }

  const navLabel =
    mode === 'day' ? formatShort(selected) : mode === 'week' ? `${formatShort(weekKeys(selectedDate)[0])} to ${formatShort(weekKeys(selectedDate)[6])}` : formatMonthYear(selectedDate)

  const doneCount = items.filter((t) => t.dueDate === selected && t.completed).length
  const dayTotal = items.filter((t) => t.dueDate === selected).length

  const header = (
    <View style={{ gap: 14, paddingBottom: 8 }}>
      <Segmented
        options={[
          { key: 'day', label: 'Day' },
          { key: 'week', label: 'Week' },
          { key: 'month', label: 'Month' },
        ]}
        value={mode}
        onChange={setMode}
      />
      {mode !== 'month' ? (
        <View style={styles.nav}>
          <Pressable onPress={() => move(-1)} hitSlop={12} accessibilityLabel="Previous">
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
          <Pressable onPress={() => setSelected(todayKey())} accessibilityLabel="Jump to today" style={{ flex: 1, alignItems: 'center' }}>
            <AppText variant="heading">{navLabel}</AppText>
          </Pressable>
          <Pressable onPress={() => move(1)} hitSlop={12} accessibilityLabel="Next">
            <Ionicons name="chevron-forward" size={24} color={colors.text} />
          </Pressable>
        </View>
      ) : null}
      {mode !== 'day' ? (
        <Card style={{ paddingVertical: 12 }}>
          {mode === 'week' ? (
            <WeekStrip weekStart={startOfWeek(selectedDate)} selected={selected} onSelect={setSelected} markers={markers} />
          ) : (
            <MonthCalendar month={selectedDate} onMonthChange={(m) => setSelected(toKey(m))} selected={selected} onSelect={setSelected} markers={markers} />
          )}
        </Card>
      ) : null}
      {mode !== 'week' ? (
        <View style={styles.summary}>
          <AppText variant="label" color={colors.link}>
            {mode === 'month' ? formatLong(selected) : dayTotal > 0 ? `${doneCount} of ${dayTotal} done` : 'A free day'}
          </AppText>
        </View>
      ) : null}
      {error ? <ErrorBanner message={error} /> : null}
      <Pressable onPress={() => setShowDone((v) => !v)} style={{ alignSelf: 'flex-end' }} hitSlop={8}>
        <AppText variant="caption" color={colors.link}>
          {showDone ? 'Hide completed' : 'Show completed'}
        </AppText>
      </Pressable>
    </View>
  )

  return (
    <Screen>
      <ScreenHeader title="Planner" subtitle="Plan your days, one page at a time" />
      {loading ? (
        <LoadingView />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(t) => t.id}
          renderItem={({ item }) => <TaskRow task={item} onToggle={toggle} />}
          renderSectionHeader={({ section }) =>
            mode === 'week' ? (
              <View style={{ paddingTop: 10, paddingBottom: 6, backgroundColor: colors.bg }}>
                <AppText variant="label" color={colors.link}>
                  {section.title}
                </AppText>
              </View>
            ) : null
          }
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              title={mode === 'week' ? 'A quiet week' : 'Nothing planned'}
              message="Add a task or an event to shape this day."
              actionLabel="Add a task"
              onAction={() => router.push({ pathname: '/task-form', params: { date: selected } })}
            />
          }
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110, flexGrow: 1 }}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      )}
      <FAB label="Add task or event" onPress={() => router.push({ pathname: '/task-form', params: { date: selected } })} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  summary: { alignItems: 'center' },
  taskCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  priorityDot: { width: 8, height: 8, borderRadius: 4 },
})
