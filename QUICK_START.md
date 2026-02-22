# Quick Start Guide

Get the Famistry mobile app running in 5 minutes.

## 1. Install Dependencies

```bash
cd famistry-mobile
npm install
```

## 2. Configure Google OAuth

Update `.env` with your Google Client ID:

```env
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

Get your credentials from [Google Cloud Console](https://console.cloud.google.com)

## 3. Start Development Server

```bash
npm start
```

## 4. Run the App

Choose one:

### iOS Simulator
```bash
npm run ios
```

### Android Emulator
```bash
npm run android
```

### Web Browser
```bash
npm run web
```

### Physical Device (Expo Go)
- Press `i` for iOS or `a` for Android when running `npm start`
- Install Expo Go app on physical device
- Scan QR code displayed in terminal

## 5. Test Login

- Tap "Sign In with Google"
- Authenticate with your Google account
- See your family members on HomeScreen

## Common Issues

### "Cannot connect to API"
```bash
# Check backend is running on port 8080
# Verify BASE_API_URL in .env matches your backend
```

### "Google Sign-In returns error"
```bash
# Verify GOOGLE_CLIENT_ID is correct in .env
# Check Google OAuth app is configured for Expo
```

### "App stuck on splash screen"
```bash
# Clear cache and reload
npm start -- --clear
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `BASE_API_URL` | Yes | `http://localhost:8080` | Backend API URL |
| `GOOGLE_CLIENT_ID` | Yes | - | Google OAuth 2.0 Client ID |
| `GOOGLE_SCOPES` | No | `profile,email` | Google OAuth scopes |

## Next Steps

- [ ] Review [ARCHITECTURE.md](./ARCHITECTURE.md)
- [ ] Read [Development Guide](./DEVELOPMENT.md)
- [ ] Check [Backend API](http://localhost:8080/swagger-ui.html)

## Project Structure Quick Tour

```
app/
  ├── features/         👈 Feature modules (auth, home, family)
  ├── api/              👈 HTTP client & API endpoints
  ├── components/       👈 Reusable UI components
  ├── utils/            👈 Helper utilities
  ├── navigation/       👈 App navigation stack
  ├── config/           👈 Environment configuration
  └── App.tsx           👈 Entry point
```

## Useful Commands

```bash
# Start with Metro debugger
npm start

# Reset cache and modules
npm start -- --clear

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Type check
npm run type-check

# Lint code
npm run lint
```

## For More Help

- 📱 [Expo Documentation](https://docs.expo.dev)
- 🚀 [React Navigation](https://reactnavigation.org)
- 🔐 [Google Auth Docs](https://developers.google.com/identity)
- 🗄️ [Zustand Docs](https://github.com/pmndrs/zustand)
