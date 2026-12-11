export type MoodKey = 'loved' | 'happy' | 'calm' | 'okay' | 'low' | 'stressed'

/** Fields every Firestore record has. */
export interface BaseDoc {
  id: string
  userId: string
  createdAt: number
  updatedAt: number
}

/** What a screen has to provide when creating a record. */
export type NewDoc<T extends BaseDoc> = Omit<T, keyof BaseDoc>

export interface JournalEntry extends BaseDoc {
  title: string
  content: string
  date: string // YYYY-MM-DD
  mood: MoodKey | null
  category: string
  photos: string[] // compressed JPEG data URIs
}

export type Priority = 'low' | 'medium' | 'high'

export interface Task extends BaseDoc {
  title: string
  notes: string
  kind: 'task' | 'event'
  dueDate: string // YYYY-MM-DD
  time: string | null // HH:MM
  priority: Priority
  completed: boolean
  reminder: boolean
  notificationId: string | null
}

export interface Habit extends BaseDoc {
  name: string
  icon: string
  note: string
}

export interface HabitLog extends BaseDoc {
  habitId: string
  date: string
}

export type GoalHorizon = 'yearly' | 'monthly' | 'bucket'
export type GoalCategory = 'Personal' | 'Educational' | 'Career'

export interface Goal extends BaseDoc {
  title: string
  notes: string
  horizon: GoalHorizon
  category: GoalCategory
  deadline: string | null
  progress: number // 0-100
  completed: boolean
}

export interface MoodEntry extends BaseDoc {
  date: string
  mood: MoodKey
  note: string
}

export interface GratitudeEntry extends BaseDoc {
  text: string
  date: string
  type: 'gratitude' | 'memory'
}

export interface UserProfile {
  uid: string
  displayName: string
  email: string
  bio: string
  photo: string | null
  createdAt: number
}
