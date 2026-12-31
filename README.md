# Recipe Book

A mobile application built with React Native and Expo that allows users to browse, manage, and save their favourite recipes.

## Features

### Authentication

- Mock login with predefined credentials.
- Persistent login session using AsyncStorage.
- Logout with confirmation.

### Recipe Management

- Browse pre-populated recipes.
- Search recipes by title.
- Filter recipes by category.
- Add new recipes with images, ingredients, and cooking steps.
- Edit existing recipes.
- Delete recipes.
- Save and unsave favourite recipes.

### Local Data Persistence

- Store recipe data using AsyncStorage.
- Store selected images in the app's document directory.
- Persist saved recipes and authentication sessions across app restarts.
- No backend or cloud storage required.

## Tech Stack

- React Native
- Expo
- TypeScript
- React Navigation
- Zustand
- AsyncStorage
- Expo Image Picker
- Expo File System
- NativeWind
- Jest
- React Native Testing Library

## Project Structure

```text
RecipeApp/
├── common/
│   ├── components/
│   ├── constants/
│   ├── mock_data/
│   ├── navigation/
│   ├── services/
│   ├── stores/
│   └── types/
├── modules/
│   ├── base-home/
│   ├── base-login/
│   └── feature-recipe/
├── assets/
├── App.tsx
├── app.json
└── package.json
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Expo-compatible development environment

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/nurshahirahabdrahim/RecipeApp.git
   ```

2. Navigate to the project directory:

   ```bash
   cd RecipeApp
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the application:

   ```bash
   npx expo start
   ```

Use the Expo development environment to run the application on an iOS or Android device/simulator.

## Demo Login Credentials

| Field    | Value            |
| -------- | ---------------- |
| Email    | `emma@gmail.com` |
| Password | `Abcd123$`       |

**Note:** This application uses mock authentication for demonstration purposes. It does not implement production-grade authentication.

## Testing

Run unit tests:

```bash
npm test
```

TypeScript validation:

```bash
npx tsc --noEmit
```

### Test Results

- 15 test suites passed.
- 105 tests passed.

## Data Storage

The application uses local storage:

- Recipe records: AsyncStorage.
- Saved recipe IDs: AsyncStorage.
- Authentication session: AsyncStorage.
- User-selected images: App document directory.

Sample recipe data and recipe categories are provided through local JSON files.

## Repository

[GitHub - RecipeApp](https://github.com/nurshahirahabdrahim/RecipeApp)
