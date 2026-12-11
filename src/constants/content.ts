import type { GoalCategory, MoodKey } from '@/types'

export const quotes = [
  'Small steps still move you forward.',
  'Write it down, let it go, and begin again.',
  'Today is a blank page. Be gentle with the pen.',
  'You are allowed to grow slowly.',
  'Little habits make a big, quiet life.',
  'Plan what matters, then give yourself room to breathe.',
  'A tidy page can clear a crowded mind.',
  'Bloom where you are planted, and water yourself too.',
  'Progress is prettier than perfection.',
  'Notice one good thing before the day ends.',
  'Your story is worth keeping.',
  'Rest is part of the plan.',
  'One honest sentence is a whole journal entry.',
  'Choose the next kind thing, for yourself or someone else.',
  'Dreams need dates. Give yours a Tuesday.',
  'Soft days build strong years.',
  'What you water will grow.',
  'Ordinary days are the pages you will reread most.',
  'Start where the light is good.',
  'Be proud of the quiet wins.',
]

export const affirmations = [
  'I am doing enough, and I am enough.',
  'I can take today one gentle step at a time.',
  'My feelings are welcome here.',
  'I am becoming someone I am proud of.',
  'I choose progress over pressure.',
  'I deserve rest and joy.',
  'Good things are growing in my life.',
  'I trust myself to figure it out.',
  'I celebrate my small wins.',
  'I am allowed to start again today.',
]

export interface MoodMeta {
  key: MoodKey
  emoji: string
  label: string
  score: number
}

export const moods: MoodMeta[] = [
  { key: 'loved', emoji: '🥰', label: 'Loved', score: 5 },
  { key: 'happy', emoji: '😊', label: 'Happy', score: 4 },
  { key: 'calm', emoji: '😌', label: 'Calm', score: 4 },
  { key: 'okay', emoji: '😐', label: 'Okay', score: 3 },
  { key: 'low', emoji: '😔', label: 'Low', score: 2 },
  { key: 'stressed', emoji: '😣', label: 'Stressed', score: 1 },
]

export const moodMeta = (key: MoodKey | null | undefined): MoodMeta | undefined =>
  moods.find((m) => m.key === key)

export const journalCategories = ['Daily', 'Gratitude', 'Study', 'Travel', 'Dreams', 'Reflection']

export const goalCategories: GoalCategory[] = ['Personal', 'Educational', 'Career']

export const habitIcons = ['💧', '📚', '🧘', '🏃', '🥗', '😴', '✍️', '🎨', '🌿', '🎧', '🧹', '💜']

export const BUCKET_TARGET = 27
