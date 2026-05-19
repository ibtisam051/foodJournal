# Food Journal Tracker

A React Native mobile app built with Expo that lets users register, log in, capture or select food photos, add descriptions, filter journal entries by meal category, edit entries, and delete entries.

## Features

- User registration and login
- SQLite database persistence using `expo-sqlite`
- Capture photos via device camera
- Pick images from the gallery
- Add descriptions and meal categories to journal entries
- Browse journal entries with swipe-to-delete/edit gestures
- Filter entries by category
- Logout support

## Setup

1. Clone the repository:
   ```bash
   git clone <repo-url> .
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo development server:
   ```bash
   npm run start
   ```
4. Open the app in Expo Go or a simulator.

## Key Fixes

- Repaired `expo-sqlite` usage in `components/database/database.js` by switching to `prepareAsync`/`executeAsync` and properly handling query parameters and result rows.
- Added SQLite PRAGMA flags for WAL journaling and foreign-key support.
- Corrected `HomeScreen` state separation so form entry category and list filter category are managed independently.
- Added logout button and navigation logic from `HomeScreen` back to `AuthScreen`.
- Installed missing required peer dependency `react-native-gesture-handler`.
- Updated Expo SDK dependency versions to compatible SDK 52 releases.

## Notes

- Expo diagnostics reported one metadata validation check failure due to a React Native Directory server response, not a local code error.
- The app logic now supports adding, editing, deleting, filtering, and persisting journal entries for authenticated users.
