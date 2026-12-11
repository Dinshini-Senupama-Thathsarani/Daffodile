# Daffodile: viva notes (40% of the marks)

Read this the night before. Be able to explain every item in your own words.

## 1. The 30-second pitch
Daffodile is a digital bullet journal. One account holds a journal, a planner, habits, goals and mood notes. It is built with React Native (Expo) and TypeScript, uses Firebase Auth for login and Cloud Firestore for persistent data, and Context API for global state.

## 2. Architecture (draw this)
```
Screen (src/app)  ->  Context hook (useJournal, useTasks...)  ->  crud service  ->  Firestore
        ^                              |
        └──────── real-time snapshot ──┘
```
- **Screens** only show data and call functions such as `add`, `update`, `remove`.
- **Contexts** hold the data, `loading` and `error` state for one feature.
- **Services** are the only files that talk to Firebase (`services/crud.ts`, `authService.ts`). UI never imports Firestore directly.
- **Real-time:** `onSnapshot` pushes changes into state, so every screen updates by itself after a create, edit or delete.

## 3. Authentication flow
1. `AuthProvider` listens to `onAuthStateChanged`.
2. While Firebase is checking, `initializing` is true and the splash screen stays visible.
3. `Stack.Protected` in `_layout.tsx` shows the `(auth)` screens when there is no user and the `(tabs)` screens when there is one. Logging in or out switches automatically; no manual redirects.
4. The session survives restarts because Firebase Auth uses AsyncStorage persistence (`services/firebase.ts`).
5. Register creates the Auth user, sets the display name and writes a `users/{uid}` profile document.
6. Change password and delete account first **re-authenticate** with the current password (Firebase requires a recent login).

## 4. State management
- Separate contexts: Auth, Theme, Journal, Task, Habit, Goal, Mood.
- `createCrudContext` is a factory that builds a Provider and hook for one collection, so Journal, Task and Goal share the same tested logic.
- Habit and Mood contexts combine two collections each (habits + habitLogs, moods + gratitude).
- Every context exposes `loading` and `error`; screens show a spinner, an error banner or an empty state.
- **Preventing needless re-renders:** context values are wrapped in `useMemo`, functions in `useCallback`, list rows in `React.memo`, lists use `FlatList`/`SectionList` with `keyExtractor`.
- `useUserCollection` stores the uid with each snapshot, so data from a previous user never leaks after logout.

## 5. CRUD map
| Model | Create | Read | Update | Delete |
|---|---|---|---|---|
| Journal entry | journal-form | Journal tab, journal-view | journal-form | form / view |
| Task / event | task-form | Planner, Home | form, tick on Planner/Home | form |
| Habit | habit-form | Habits tab | form, daily check-in | form (also deletes its logs) |
| Goal | goal-form | Goals tab | form, bucket-list tick | form |
| Mood | Home / Mood screen | Mood screen | pick again same day | trash icon |
| Gratitude / memory | Mood screen | Mood screen | tap to edit | trash icon |

## 6. Security
- Every document has `userId`; queries use `where('userId', '==', uid)`.
- `firestore.rules`: users can create only documents with their own `userId`, and read/update/delete only their own.
- Firebase keys live in `.env` (not committed). Web API keys identify the project; the **rules** are what protect the data.

## 7. Interesting design decisions (good to mention)
- **Deterministic ids:** a habit check-in has the id `habitId_date` and a mood has `uid_date`. Checking twice can never create a duplicate and toggling is one write or delete.
- **Dates as strings** (`YYYY-MM-DD`), so time zones never move an entry to another day.
- **Photos as compressed base64** in Firestore: free plan, no extra service, resized to 720 px so a document stays far below the 1 MB limit. For a production app I would move them to Firebase Storage.
- **Streaks** are calculated from the check-in dates (`utils/habits.ts`), not stored, so they cannot get out of sync.
- **Notifications** are local (scheduled on the device), a daily reminder plus optional per-task reminders.

## 8. Likely questions
1. *Why Firebase?* Auth + database without writing a server; free tier; real-time updates.
2. *Why Context and not Redux?* The state is per-feature and simple; Context needs no extra library. Splitting contexts and memoising values avoids wasted renders.
3. *How does a new journal entry reach the screen?* `add()` writes to Firestore, the `onSnapshot` listener fires, the context updates state, the list re-renders.
4. *What if the user is offline?* Firestore queues writes locally and syncs later; errors are mapped to friendly messages.
5. *How do you stop users reading each other's data?* Security rules + `userId` filter.
6. *How is navigation organised?* Expo Router: tabs for main areas, stack screens for forms and details, a protected stack for auth.
7. *How did you handle loading and errors?* Each context returns `loading` and `error`; the UI has `LoadingView`, `ErrorBanner`, `EmptyState`.
8. *What native features did you use?* Camera, photo library, local notifications.
9. *How do you build the APK?* EAS Build, `preview` profile with `buildType: apk`.
10. *What would you improve?* Firebase Storage for photos, offline cache tuning, charts for mood trends, tests.

## 9. Be ready to show live
Register a new user, add a journal entry with a photo, tick a habit and show the streak, create a task and view it in the month calendar, switch the theme, then show the Firestore console with the documents and the rules.
