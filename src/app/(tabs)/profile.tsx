import React, { useEffect, useState } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { router } from 'expo-router'
import { Image } from 'expo-image'
import { Ionicons } from '@expo/vector-icons'
import { Screen, ScreenHeader, Card, Section } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { Button, SwitchRow } from '@/components/ui/Controls'
import { TimeField } from '@/components/ui/DateField'
import { PasswordPrompt } from '@/components/PasswordPrompt'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { useJournal } from '@/contexts/JournalContext'
import { useTasks } from '@/contexts/TaskContext'
import { useHabits } from '@/contexts/HabitContext'
import { useGoals } from '@/contexts/GoalContext'
import { themeNames, themes } from '@/constants/themes'
import { ReminderSettings, defaultReminder, loadReminderSettings, saveReminderSettings } from '@/services/settings'
import { cancelDailyReminder, scheduleDailyReminder } from '@/services/notifications'
import { pad } from '@/utils/date'
import { confirmAction, showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'

type IconName = React.ComponentProps<typeof Ionicons>['name']

function MenuRow({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const { colors } = useTheme()
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 }}>
      <Ionicons name={icon} size={22} color={colors.link} />
      <AppText variant="bodyBold" style={{ flex: 1 }}>
        {label}
      </AppText>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  )
}

export default function ProfileScreen() {
  const { colors, themeName, setTheme } = useTheme()
  const { user, profile, logout, changePassword, deleteAccount } = useAuth()
  const journal = useJournal()
  const tasks = useTasks()
  const habits = useHabits()
  const goals = useGoals()
  const [reminder, setReminder] = useState<ReminderSettings>(defaultReminder)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => {
    loadReminderSettings().then(setReminder)
  }, [])

  const name = profile?.displayName || user?.displayName || 'Friend'
  const stats = [
    { label: 'Entries', value: journal.items.length },
    { label: 'Tasks done', value: tasks.items.filter((t) => t.completed).length },
    { label: 'Habits', value: habits.habits.length },
    { label: 'Goals done', value: goals.items.filter((g) => g.completed).length },
  ]

  const applyReminder = async (next: ReminderSettings) => {
    if (next.enabled) {
      const ok = await scheduleDailyReminder(next.hour, next.minute)
      if (!ok) {
        showError('Allow notifications for Daffodile in your phone settings to get a daily reminder.', 'Notifications are off')
        return
      }
    } else {
      await cancelDailyReminder()
    }
    setReminder(next)
    saveReminderSettings(next)
  }

  const askLogout = () =>
    confirmAction('Log out?', 'You can sign back in any time.', 'Log out', () => {
      logout().catch((e) => showError(friendlyError(e)))
    })

  return (
    <Screen>
      <ScreenHeader title="Profile" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: 40, gap: 22 }} showsVerticalScrollIndicator={false}>
        <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 22 }}>
          {profile?.photo ? (
            <Image source={{ uri: profile.photo }} style={{ width: 96, height: 96, borderRadius: 48 }} contentFit="cover" />
          ) : (
            <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <AppText variant="display" color={colors.link}>
                {name.charAt(0).toUpperCase()}
              </AppText>
            </View>
          )}
          <AppText variant="title">{name}</AppText>
          <AppText variant="caption" muted>
            {user?.email}
          </AppText>
          {profile?.bio ? (
            <AppText variant="body" muted align="center">
              {profile.bio}
            </AppText>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, alignSelf: 'stretch' }}>
            {stats.map((s) => (
              <View key={s.label} style={{ flex: 1, alignItems: 'center' }}>
                <AppText variant="heading">{s.value}</AppText>
                <AppText variant="caption" muted align="center">
                  {s.label}
                </AppText>
              </View>
            ))}
          </View>
        </Card>

        <Card style={{ gap: 10 }}>
          <MenuRow icon="create-outline" label="Edit profile" onPress={() => router.push('/edit-profile')} />
          <MenuRow icon="happy-outline" label="Mood & gratitude" onPress={() => router.push('/mood')} />
        </Card>

        <Section title="Theme">
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {themeNames.map((key) => {
              const palette = themes[key]
              const active = key === themeName
              return (
                <Pressable key={key} onPress={() => setTheme(key)} style={{ flex: 1 }} accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={`${palette.label} theme`}>
                  <View style={{ borderRadius: 18, borderWidth: 2, borderColor: active ? colors.primary : colors.border, padding: 8, alignItems: 'center', gap: 6, backgroundColor: colors.surface }}>
                    <View style={{ flexDirection: 'row' }}>
                      <View style={{ width: 20, height: 28, backgroundColor: palette.bg, borderTopLeftRadius: 8, borderBottomLeftRadius: 8, borderWidth: 1, borderColor: palette.border }} />
                      <View style={{ width: 20, height: 28, backgroundColor: palette.primary }} />
                      <View style={{ width: 20, height: 28, backgroundColor: palette.primarySoft, borderTopRightRadius: 8, borderBottomRightRadius: 8 }} />
                    </View>
                    <AppText variant="caption">{palette.label}</AppText>
                  </View>
                </Pressable>
              )
            })}
          </View>
        </Section>

        <Section title="Reminders">
          <Card style={{ gap: 12 }}>
            <SwitchRow
              label="Daily journal reminder"
              description={reminder.enabled ? `Every day at ${pad(reminder.hour)}:${pad(reminder.minute)}` : 'Get a gentle nudge to write and check in.'}
              value={reminder.enabled}
              onChange={(enabled) => applyReminder({ ...reminder, enabled })}
            />
            {reminder.enabled ? (
              <TimeField
                label="Reminder time"
                value={`${pad(reminder.hour)}:${pad(reminder.minute)}`}
                onChange={(value) => {
                  const [hour, minute] = (value ?? '20:00').split(':').map(Number)
                  applyReminder({ ...reminder, hour, minute })
                }}
              />
            ) : null}
          </Card>
        </Section>

        <Section title="Account">
          <Card style={{ gap: 10 }}>
            <MenuRow icon="key-outline" label="Change password" onPress={() => setPasswordOpen(true)} />
            <MenuRow icon="trash-outline" label="Delete account" onPress={() => setDeleteOpen(true)} />
          </Card>
          <Button title="Log out" variant="ghost" icon="log-out-outline" onPress={askLogout} />
        </Section>
      </ScrollView>

      <PasswordPrompt
        visible={passwordOpen}
        title="Change password"
        message="Enter your current password and choose a new one."
        confirmLabel="Update password"
        askNewPassword
        onConfirm={async (current, next) => {
          await changePassword(current, next)
        }}
        onClose={() => setPasswordOpen(false)}
      />
      <PasswordPrompt
        visible={deleteOpen}
        title="Delete your account?"
        message="This permanently deletes your profile, journal, planner, habits and goals. Enter your password to confirm."
        confirmLabel="Delete everything"
        destructive
        onConfirm={async (password) => {
          await deleteAccount(password)
        }}
        onClose={() => setDeleteOpen(false)}
      />
    </Screen>
  )
}
