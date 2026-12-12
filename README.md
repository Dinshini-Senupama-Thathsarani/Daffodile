# Daffodile 🌼

**Your little world of memories.**

Daffodile is a digital bullet journal and personal life planner for Android and iOS. Write journal entries, plan your days, track habits, set goals and keep your memories in one dreamy, minimal app.

Built with React Native (Expo), TypeScript and Firebase as the final project for **ITS 2127 Advanced Mobile Developer**.

## Download

**[Download the Android APK (latest release)](https://github.com/Dinshini-Senupama-Thathsarani/Daffodile/releases/latest)**

Open the link on your Android phone, download `daffodile.apk` and install it. If your phone asks, allow "Install unknown apps" for your browser.

## Features

| Module | What you can do |
|---|---|
| **Authentication** | Register, log in, reset your password by email, log out, edit your profile and picture, change password, delete account |
| **Home** | Daily greeting and quote, today's tasks, habit progress, upcoming events, mood check-in, quick actions |
| **Journal** | Create, read, update and delete entries with mood, category, date and up to 3 photos. Search, filter, sort, history grouped by month |
| **Planner** | Day, week and month calendar views, tasks and events, priorities, due dates and times, optional reminders |
| **Habits** | Daily check-ins, streaks, weekly and monthly completion stats |
| **Goals** | Yearly and monthly goals, Personal / Educational / Career areas, deadlines, progress, a "27 Things in 2027" list |
| **Mood & gratitude** | Daily mood with a note, 7-day history, gratitude list, positive memories, daily affirmation |
| **Profile & settings** | Profile picture and bio, four themes (Lavender, Blush, Sage, Midnight), daily reminder, account management |

## Tech stack

| Technology | Purpose |
|---|---|
| React Native + Expo | Cross-platform app and builds |
| TypeScript | Type safety |
| Expo Router | Navigation (bottom tabs and stack screens) |
| Firebase Authentication | Email and password accounts |
| Cloud Firestore | Persistent database with security rules |
| React Context API | Global state management |
| expo-image-picker, expo-image-manipulator | Camera and gallery photos |
| expo-notifications | Local reminders |
| react-native-svg | Daffodil illustration |

## Getting started

### Requirements
- Node.js 22 or newer
- The **Expo Go** app on your phone, or an Android emulator
- A free Firebase account

### 1. Install
```bash
npm install
```

### 2. Set up Firebase
1. Create a project in the [Firebase console](https://console.firebase.google.com).
2. Add a **Web app** (`</>`) and copy its config values.
3. Go to **Authentication > Sign-in method** and enable **Email/Password**.
4. Go to **Firestore Database** and create a database.
5. Open the **Rules** tab, paste the contents of [`firestore.rules`](./firestore.rules) and publish.
6. Copy `.env.example` to `.env` and fill in your values:

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

### 3. Run
```bash
npx expo start -c
```
Scan the QR code with Expo Go, or press `a` to open an Android emulator.

## Build the Android APK

```bash
npm install -g eas-cli
eas login
eas init
eas build --platform android --profile preview
```

Add the six `EXPO_PUBLIC_FIREBASE_*` values as environment variables for the **preview** environment in your Expo dashboard first, because `.env` is not uploaded. When the build finishes, EAS gives you a link to download the `.apk`.

## Project structure

```
src/
├── app/            Screens (Expo Router)
│   ├── (auth)/     Login, register, forgot password
│   └── (tabs)/     Home, journal, planner, habits, goals, profile
├── components/     Reusable UI components
├── contexts/       Global state (auth, theme, journal, tasks, habits, goals, mood)
├── services/       Firebase, Firestore CRUD, authentication, notifications
├── hooks/          Custom hooks
├── utils/          Dates, streaks, image compression, error messages
├── constants/      Themes, fonts, content
└── types/          TypeScript models
```

## Database

Cloud Firestore collections: `users`, `journalEntries`, `tasks`, `habits`, `habitLogs`, `goals`, `moodEntries`, `gratitudeEntries`.

Every record stores the owner's `userId`, and the security rules in `firestore.rules` only allow a signed-in user to read and write their own data. Photos are resized and compressed before being saved with the entry.

## Troubleshooting

- **"Firebase is not set up yet"**: `.env` is missing or empty. Fill it in and restart with `npx expo start -c`.
- **"Missing or insufficient permissions"**: publish `firestore.rules` in the Firebase console.
- **Reminders in Expo Go**: notification support is limited in Expo Go on Android. Test reminders in the installed APK.

## Author

Dinshini Senupama Thathsarani