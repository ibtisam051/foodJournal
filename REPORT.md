# Food Journal Tracker Report

## Objective

Review, repair, and enhance an Expo-based React Native food journal app that uses `expo-sqlite` for persistent storage.

## Issues Identified

1. Incorrect `expo-sqlite` usage:
   - The original implementation attempted to call `execAsync` with SQL parameters on the database object.
   - `expo-sqlite` requires prepared statements via `prepareAsync()` and parameter bindings via `executeAsync()`.

2. Category state collision in `HomeScreen`:
   - The screen used the same state variable for both the journal entry category and the category filter.
   - This caused the filter selection and new-entry category selection to interfere with one another.

3. Missing navigation dependency:
   - `expo-doctor` identified a missing peer dependency: `react-native-gesture-handler`.

4. Expo dependency compatibility:
   - `expo@52.0.46`, `@react-native-picker/picker@2.11.0`, `react-native-safe-area-context@5.4.0`, and `react-native-screens@4.10.0` were not aligned to expected Expo SDK 52 versions.

## Fixes Applied

- Updated `components/database/database.js` to use `SQLite.openDatabaseAsync`, `prepareAsync`, and `executeAsync`.
- Added helper logic to convert async statement results into a normalized `rows._array` response.
- Enabled SQLite `PRAGMA foreign_keys = ON` and `PRAGMA journal_mode = WAL` for better database integrity and performance.
- Refactored `screens/homeScreen.js` to separate `entryCategory` and `filterCategory` state.
- Implemented proper edit workflow by populating the form with selected journal entry data.
- Added logout support using `navigation.replace('Auth')`.
- Added `react-native-gesture-handler` with `npx expo install react-native-gesture-handler`.
- Updated package dependencies to Expo SDK 52 compatible versions.

## Enhancements

- Improved entry creation UX with separate camera and gallery selection buttons.
- Added swipe actions for edit and delete on journal list items.
- Added meaningful validation alerts for empty fields and authentication failures.
- Split filter and entry category selection for consistent UI behavior.
- Added a clear logout action in the journal screen.

## Validation

- Installed dependencies successfully with `npm install`.
- Confirmed installed versions:
  - `expo@52.0.49`
  - `@react-native-picker/picker@2.9.0`
  - `react-native-safe-area-context@4.12.0`
  - `react-native-screens@4.4.0`
  - `react-native-gesture-handler@2.20.2`
- Ran `npx expo-doctor`; only the React Native Directory metadata check failed due to an unexpected server response.

## Conclusion

The app is now repaired for persistent storage and user journal workflows, with additional UI improvements and dependency fixes. The repository includes updated documentation and a technical report summarizing all changes.
