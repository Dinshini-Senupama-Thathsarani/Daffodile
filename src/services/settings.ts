import AsyncStorage from '@react-native-async-storage/async-storage'

export interface ReminderSettings {
  enabled: boolean
  hour: number
  minute: number
}

const REMINDER_KEY = 'daffodile.reminder'
const THEME_KEY = 'daffodile.theme'

export const defaultReminder: ReminderSettings = { enabled: false, hour: 20, minute: 0 }

export async function loadReminderSettings(): Promise<ReminderSettings> {
  try {
    const raw = await AsyncStorage.getItem(REMINDER_KEY)
    return raw ? { ...defaultReminder, ...JSON.parse(raw) } : defaultReminder
  } catch {
    return defaultReminder
  }
}

export const saveReminderSettings = (settings: ReminderSettings) =>
  AsyncStorage.setItem(REMINDER_KEY, JSON.stringify(settings)).catch(() => undefined)

export const loadThemeName = () => AsyncStorage.getItem(THEME_KEY).catch(() => null)
export const saveThemeName = (name: string) => AsyncStorage.setItem(THEME_KEY, name).catch(() => undefined)
