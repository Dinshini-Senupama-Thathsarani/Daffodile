import React from 'react'
import { JournalProvider } from './JournalContext'
import { TaskProvider } from './TaskContext'
import { HabitProvider } from './HabitContext'
import { GoalProvider } from './GoalContext'
import { MoodProvider } from './MoodContext'

/** All data contexts in one place. Each one subscribes only while a user is signed in. */
export function DataProviders({ children }: { children: React.ReactNode }) {
  return (
    <JournalProvider>
      <TaskProvider>
        <HabitProvider>
          <GoalProvider>
            <MoodProvider>{children}</MoodProvider>
          </GoalProvider>
        </HabitProvider>
      </TaskProvider>
    </JournalProvider>
  )
}
