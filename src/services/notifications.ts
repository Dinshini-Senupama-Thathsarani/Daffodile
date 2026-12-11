import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { fromKey } from '@/utils/date'

const CHANNEL_ID = 'daffodile'
const DAILY_ID_KEY = 'daffodile.dailyReminderId'

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  })
} catch {
  // Notifications are optional; the app must keep working without them.
}

export async function ensureNotificationPermission(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Daffodile reminders',
        // eslint-disable-next-line import/namespace
        importance: Notifications.AndroidImportance.DEFAULT,
      })
    }
    const current = await Notifications.getPermissionsAsync()
    if (current.granted) return true
    const requested = await Notifications.requestPermissionsAsync()
    return requested.granted
  } catch {
    return false
  }
}

export async function cancelNotification(id?: string | null) {
  if (!id) return
  try {
    await Notifications.cancelScheduledNotificationAsync(id)
  } catch {
    // already gone
  }
}

/** One repeating notification every day at the chosen time. */
export async function scheduleDailyReminder(hour: number, minute: number): Promise<boolean> {
  try {
    if (!(await ensureNotificationPermission())) return false
    await cancelNotification(await AsyncStorage.getItem(DAILY_ID_KEY))
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Your little world of memories 🌼',
        body: 'Take a minute to journal, tick off your habits and note your mood.',
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL_ID },
    })
    await AsyncStorage.setItem(DAILY_ID_KEY, id)
    return true
  } catch {
    return false
  }
}

export async function cancelDailyReminder() {
  await cancelNotification(await AsyncStorage.getItem(DAILY_ID_KEY).catch(() => null))
  await AsyncStorage.removeItem(DAILY_ID_KEY).catch(() => undefined)
}

/** One-off reminder for a task or event. Uses the task time, or 9:00 AM when no time is set. Returns the id to store. */
export async function scheduleTaskReminder(title: string, dateKey: string, time: string | null): Promise<string | null> {
  try {
    const when = fromKey(dateKey)
    const [h, m] = (time ?? '09:00').split(':').map(Number)
    when.setHours(h, m, 0, 0)
    if (when.getTime() <= Date.now()) return null
    if (!(await ensureNotificationPermission())) return null
    return await Notifications.scheduleNotificationAsync({
      content: { title: 'Reminder 🌼', body: title },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL_ID },
    })
  } catch {
    return null
  }
}
