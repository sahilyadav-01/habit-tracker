# Habit Tracker Pro — Personal & Family Mobile App

**By Sahil Yadav**  
[![GitHub](https://img.shields.io/badge/GitHub-SahilYadav--01-181717?logo=github)](https://github.com/Sahilyadav-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Capacitor](https://img.shields.io/badge/Capacitor-6-119EFF.svg)](https://capacitorjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-blue.svg)](https://tailwindcss.com/)

Habit Tracker Pro is an **Android, iOS, and installable PWA mobile app** packaged with **Capacitor** and backed by an offline-first local storage engine (with optional MongoDB/API server sync).

---

## Features

- **Native Mobile App Shell (Android & iOS)**: Packaged via Capacitor (`android/` and `ios/`), safe-area inset support, standalone display, splash screen config, and mobile bottom tab navigation (`Personal`, `Family`, `Profile`).
- **Offline-First Storage + Optional Backend**: Works standalone on-device using `lib/localEngine.js` (`localStorage` persistence with seeded habits, streaks, and 7-day history), or connects to a backend API via `NEXT_PUBLIC_API_URL` / MongoDB.
- **Auth & Demo Mode**: Instant Demo Mode, Email/Password sign-in & registration, and 6-digit Email OTP flow.
- **Personal & Family Dashboards**: Daily streak tracking, consistency percentages, 7-day completion dots, category filtering, search, sorting, smart habit suggestions, and reminder popups.
- **Profile Management**: Editable profile details (name, DOB with auto-calculated age, height, weight, profile photo upload) and dark/light theme toggle.
- **Installable PWA**: Includes `public/manifest.json`, app icons (`public/icons/`), service worker (`public/sw.js`), and one-tap install button when supported.

---

## Run & Build the Mobile App

### 1. Install Dependencies
```bash
npm install
```

### 2. Build Static App Bundle & Sync to Android / iOS
```bash
npm run cap:sync
```
This exports the static mobile bundle to `out/` and copies it into `android/` and `ios/`.

### 3. Open in Android Studio / Xcode
```bash
# Open Android project in Android Studio (build APK / run on emulator or phone)
npm run cap:android

# Open iOS project in Xcode (macOS)
npm run cap:ios
```

### 4. Local App Preview / Backend Mode (Optional)
```bash
# Run local dev server (uses /api/* routes + MongoDB if configured)
npm run dev

# Production server build + start
npm run build
npm start
```

---

## Project Structure

```text
habit-tracker/
├── android/                  # Native Android Capacitor project
├── ios/                      # Native iOS Capacitor project
├── capacitor.config.json     # Capacitor appId, appName, webDir ("out")
├── scripts/
│   └── build-mobile.js       # Static export build + Capacitor sync helper
├── pages/
│   ├── index.js              # Login / Register / OTP / Demo entry
│   ├── dashboard.js          # Personal habits dashboard
│   ├── family.js             # Family habits dashboard
│   ├── profile.js            # User profile & stats
│   ├── personal.js           # Standalone personal habits view
│   └── api/                  # Optional Next.js API routes (server mode)
├── components/
│   ├── Navbar.js             # Top app bar + mobile bottom tab bar
│   ├── HabitCard.js          # Habit card with streaks, 7-day dots & edit
│   ├── HabitSuggestion.js    # Autocomplete habit suggestions
│   ├── ReminderPopup.js      # In-app habit reminder card
│   └── ToastContext.js       # Toast notifications
├── lib/
│   ├── api.js                # Unified client (localEngine vs API server)
│   ├── localEngine.js        # Offline-first on-device storage engine
│   ├── utils.js              # Streak, consistency, and date helpers
│   └── validation.js         # Zod schemas & habit categories
└── public/
    ├── manifest.json         # PWA manifest
    ├── sw.js                 # Offline service worker
    └── icons/                # App icons (180, 192, 512)
```

---

## Environment Variables (Optional Backend Mode)

Create `.env.local` only if connecting to MongoDB or a remote API server:

```env
MONGODB_URI=mongodb://localhost:27017/habittracker
# Optional remote API base URL for mobile builds:
# NEXT_PUBLIC_API_URL=https://your-api.example.com
```

---

## License

MIT
