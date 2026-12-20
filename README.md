# Habit Tracker Pro — Android & iOS Mobile App

**By Sahil Yadav**  
[![GitHub](https://img.shields.io/badge/GitHub-SahilYadav--01-181717?logo=github)](https://github.com/Sahilyadav-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Capacitor](https://img.shields.io/badge/Capacitor-6-119EFF.svg)](https://capacitorjs.com/)
[![Android](https://img.shields.io/badge/Android-SDK%2034-3DDC84.svg?logo=android)](https://developer.android.com/)
[![iOS](https://img.shields.io/badge/iOS-Xcode-000000.svg?logo=apple)](https://developer.apple.com/xcode/)

A mobile habit tracking app for **Android** and **iOS** (`com.sahilyadav.habittracker`) built with Capacitor, React, and an offline-first on-device storage engine.

## Screenshots

| Login | Personal Dashboard | Family Dashboard | Profile |
| :---: | :---: | :---: | :---: |
| ![Login](app%20data/login.png) | ![Personal Dashboard](app%20data/dashboard.png) | ![Family Dashboard](app%20data/family.png) | ![Profile](app%20data/profile.png) |

## Features

- **Progress Hero & 7-Day Streak Strip**: Circular daily progress ring, streak & consistency summary, and interactive 7-day completion strip (`M–S`) on every habit card.
- **Personal & Family Dashboards**: Quick-add bar with expandable category, reminder time, and family member options, plus search, category, and status filters.
- **Offline-First On-Device Storage**: Habits, check-ins, and profile settings persist locally (`lib/localEngine.js`), with optional remote backend sync via `NEXT_PUBLIC_API_URL`.
- **Native Mobile UX**: Bottom tab navigation (`Personal`, `Family`, `Profile`), safe-area insets, custom SVG icon set (`components/AppIcons.js`), dark/light appearance toggle, demo data reset, and custom Android launcher icons & splash screens.
- **Quick Auth**: Segmented Sign In / Create Account switcher, Instant Demo Mode, Email/Password sign-in, and 6-digit OTP verification.

## Build & Install

### Prerequisites
- Node.js 18+
- **Android**: Android Studio & Android SDK (`minSdk 22`, `targetSdk 34`)
- **iOS**: macOS with Xcode & CocoaPods

### 1. Install & Sync Native Projects
```bash
npm install
npm run cap:sync
```

### 2. Android APK (Build & Install)
Open in Android Studio (`npm run cap:android`) or build a debug APK from the terminal:

```powershell
# Windows
cd android
.\gradlew.bat assembleDebug
```

```bash
# macOS / Linux
cd android
./gradlew assembleDebug
```

Install the generated APK (`android/app/build/outputs/apk/debug/app-debug.apk`) onto a connected phone or emulator:
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

### 3. iOS App (macOS)
```bash
cd ios/App
pod install
cd ../..
npm run cap:ios
```
Select your simulator or iPhone target in Xcode and press **Run**.

## Project Structure

```text
habit-tracker/
├── android/               # Native Android Capacitor project
├── ios/                   # Native iOS Capacitor project
├── capacitor.config.json  # App ID, name, and bundle config
├── scripts/
│   └── build-mobile.js    # Builds mobile bundle & syncs Capacitor
├── pages/                 # App screens (index, dashboard, family, profile)
├── components/            # AppIcons, Navbar, HabitCard, HabitSuggestion, ReminderPopup, ToastContext
├── lib/                   # localEngine.js, api.js, utils.js, validation.js
└── app data/              # Mobile app screenshots
```

## License

MIT
