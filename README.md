# Daffodile 🌼

**Your little world of memories.**
A digital bullet journal and personal life planner for Android and iOS, built with React Native (Expo), TypeScript and Firebase.

> Module: ITS 2127 Advanced Mobile Developer, final examination project.

## What it does

| Module | Features |
|---|---|
| **Authentication** | Register, login, forgot password (email reset), logout, edit profile and picture, change password, delete account |
| **Home** | Greeting, date, daily quote, today's tasks (tick them off), habit progress, upcoming events, mood check-in, quick actions |
| **My journal** | Create / read / update / delete entries, mood, category, date, up to 3 photos (camera or gallery), search, category filter, sort, history grouped by month |
| **Planner & calendar** | Day, week and month views, tasks and events, priority, due date and time, completed state, optional reminders (local notifications) |
| **Habit tracker** | Create / edit / delete habits, daily check-ins (and the last 7 days), streaks, weekly and monthly completion |
| **Goals & bucket list** | Yearly and monthly goals, Personal / Educational / Career areas, deadlines, progress, **27 Things in 2027** list |
| **Mood & gratitude** | One mood per day with a note, 7-day history, gratitude list, positive memories, daily affirmation |
| **Profile & settings** | Profile picture and bio, four themes (Lavender, Blush, Sage, Midnight), daily reminder time, account management |

## Tech stack

| Technology | Used for |
|---|---|
| React Native + Expo SDK 58 | Cross-platform app and builds |
| TypeScript | Typed code |
| Expo Router | File-based navigation: Stack for auth and forms, Bottom Tabs for the 6 main areas |
| Firebase Authentication | Email/password accounts (session kept with AsyncStorage) |
| Cloud Firestore | Persistent database with security rules |
| React Context API | Global state (Auth, Theme, Journal, Task, Habit, Goal, Mood contexts) |
| expo-image-picker, expo-image-manipulator | Camera / gallery photos, resized and compressed |
| expo-notifications | Daily reminder and task reminders |
| react-native-svg | The daffodil illustration |

## Getting started

### 1. Requirements
- Node.js 20 or newer
- The **Expo Go** app on your phone (or an Android emulator)
- A free Firebase account

### 2. Install
```bash
npm install
```

### 3. Set up Firebase
1. Go to the [Firebase console](https://console.firebase.google.com) and create a project.
2. **Add app > Web (`</>`)**. Copy the config values it shows.
3. **Build > Authentication > Get started > Sign-in method > Email/Password > Enable.**
4. **Build > Firestore Database > Create database** (start in production mode, choose a nearby region).
5. In Firestore open the **Rules** tab, paste the contents of [`firestore.rules`](./firestore.rules) and **Publish**.
6. Copy `.env.example` to `.env` and paste your values:
   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=...
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   EXPO_PUBLIC_FIREBASE_APP_ID=...
   ```
   `.env` is in `.gitignore`, so your keys are not pushed to GitHub.

### 4. Run
```bash
npx expo start -c
```
Scan the QR code with Expo Go (Android) or the Camera app (iOS). Press `a` for an Android emulator.

### 5. Build the Android APK
```bash
npm install -g eas-cli        # or use: npx eas-cli@latest <command>
eas login
eas init                      # links the project to your Expo account
```
Add your six `EXPO_PUBLIC_FIREBASE_*` values as environment variables for the **preview** environment (Expo dashboard > your project > Environment variables), because `.env` is not uploaded. Then:
```bash
eas build --platform android --profile preview
```
When the build finishes, EAS gives you a link to download the `.apk`. Install it on a phone, test it, and share the link (or upload the APK to the repo) with your submission.

> Before building, change `android.package` and `ios.bundleIdentifier` in `app.json` if you want your own id (currently `com.dinshini.daffodile`).

## Project structure
```
src/
├── app/                  Screens (Expo Router: every file is a route)
│   ├── (auth)/           login, register, forgot-password
│   ├── (tabs)/           index (Home), journal, planner, habits, goals, profile
│   ├── journal-form.tsx, journal-view.tsx, task-form.tsx, habit-form.tsx,
│   │   goal-form.tsx, mood.tsx, edit-profile.tsx
│   └── _layout.tsx       Providers + auth guard (Stack.Protected)
├── components/           Reusable UI (ui/ = text, layout, controls, calendar, date fields)
├── contexts/             Global state: Auth, Theme, Journal, Task, Habit, Goal, Mood
├── services/             Firebase, generic Firestore CRUD, auth, notifications, settings
├── hooks/                useUserCollection (live Firestore subscription)
├── utils/                dates, streak maths, errors, image compression, alerts
├── constants/            themes, fonts, quotes, moods
└── types/                TypeScript models
```

## Database (Firestore)
Collections: `users`, `journalEntries`, `tasks`, `habits`, `habitLogs`, `goals`, `moodEntries`, `gratitudeEntries`.
Every record has a `userId`. The security rules (`firestore.rules`) only let a signed-in user read, create, update or delete records whose `userId` is their own uid.
Photos are resized (max 720 px) and compressed, then stored inside the Firestore document as a data URI, so the app works on the free Firebase plan without Cloud Storage.

## Assignment checklist
- [x] React Native Expo cross-platform app
- [x] Authentication (Firebase Auth)
- [x] Full CRUD on journal entries, tasks, habits, goals, mood and gratitude entries (Firestore, persistent)
- [x] Global state management (Context API with loading and error states)
- [x] Stack + Tab navigation
- [x] Responsive, themed UI
- [x] Native device APIs: camera, photo library, notifications
- [ ] Android APK build (run the EAS command above)
- [ ] Public GitHub repository with commit history
- [ ] Viva preparation (see `VIVA_NOTES.md`)

## Suggested commit history
Commit after each step so the history tells the story:
1. `chore: create Expo project and folder structure`
2. `feat: add theme, fonts and reusable UI components`
3. `feat: connect Firebase and add authentication screens`
4. `feat: add tab navigation and home dashboard`
5. `feat: journal CRUD with photos, search and filters`
6. `feat: planner with day, week and month views`
7. `feat: habit tracker with streaks and statistics`
8. `feat: goals and 27 things in 2027`
9. `feat: mood and gratitude journal`
10. `feat: profile, themes and reminders`
11. `docs: add README and Firestore rules`
12. `build: configure EAS and produce Android APK`

## Troubleshooting
- **"Firebase is not set up yet" screen**: `.env` is missing or empty. Fill it in and restart with `npx expo start -c`.
- **"Missing or insufficient permissions"**: publish `firestore.rules` in the Firebase console.
- **`Component auth has not been registered yet`**: add a `metro.config.js` with `config.resolver.unstable_enablePackageExports = false` (a known Firebase + Metro issue on some SDK versions), then restart with `-c`.
- **Notifications in Expo Go**: Android Expo Go has limited notification support. Test reminders in the installed APK.
