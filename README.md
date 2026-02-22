# Famistry Mobile

Production-grade React Native mobile application for family tree management using Expo, TypeScript, and Zustand state management.

## Technology Stack

- **Expo** - Universal React & React Native platform
- **React Native** - Cross-platform mobile development
- **TypeScript** - Type-safe JavaScript
- **React Navigation** - Native stack navigation
- **Zustand** - Lightweight state management
- **Axios** - HTTP client with request/response interceptors
- **expo-secure-store** - Secure JWT token storage
- **expo-auth-session** - Google OAuth authentication

## Project Structure

```
famistry-mobile/
├── app/
│   ├── navigation/              # Navigation stack & config
│   │   ├── RootNavigator.tsx
│   │   └── AuthNavigator.tsx
│   │
│   ├── features/                # Feature-first modular architecture
│   │   ├── auth/
│   │   │   ├── screens/         # LoginScreen
│   │   │   ├── services/        # authService
│   │   │   ├── store/           # Zustand auth store
│   │   │   └── hooks/           # useAuth hook
│   │   │
│   │   ├── home/
│   │   │   ├── screens/         # HomeScreen (dashboard)
│   │   │   └── services/        # homeService
│   │   │
│   │   └── family/
│   │       ├── screens/         # FamilyListScreen
│   │       └── services/        # familyService (API calls)
│   │
│   ├── api/                     # Centralized API layer
│   │   ├── axiosInstance.ts     # Axios with interceptors
│   │   ├── apiClient.ts         # API endpoints & types
│   │   └── generated/           # Reserved for OpenAPI generated code
│   │
│   ├── components/              # Reusable UI components
│   │   ├── AppButton.tsx
│   │   ├── AppInput.tsx
│   │   └── LoadingIndicator.tsx
│   │
│   ├── utils/                   # Utilities
│   │   ├── secureStorage.ts     # JWT token management
│   │   └── errorHandler.ts      # Error handling
│   │
│   ├── config/                  # Configuration
│   │   └── env.ts               # Environment variables
│   │
│   └── App.tsx                  # Entry point
│
├── .env                         # Environment configuration
├── app.json                     # Expo configuration
├── tsconfig.json                # TypeScript configuration
├── package.json                 # Dependencies
└── README.md                    # This file
```

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ and npm
- Expo CLI: `npm install -g expo-cli`
- Xcode (for iOS development) or Android Studio (for Android)
- Google OAuth credentials

### 2. Installation

```bash
# Navigate to project directory
cd famistry-mobile

# Install dependencies
npm install

# Install Expo CLI globally (if not already installed)
npm install -g expo-cli
```

### 3. Environment Configuration

Create or update `.env` file with your configuration:

```env
BASE_API_URL=http://localhost:8080
GOOGLE_CLIENT_ID=your-google-client-id-here.apps.googleusercontent.com
GOOGLE_SCOPES=profile,email
```

> **Note**: Replace `GOOGLE_CLIENT_ID` with your actual credentials from Google Cloud Console.

### 4. Running the App

#### Using Expo Go (Quickest for Development)

```bash
# Start the Expo development server
npm start

# Follow the terminal prompts:
# - Press 'i' for iOS simulator
# - Press 'a' for Android emulator
# - Press 'w' for web browser
# - Scan QR code with Expo Go app on physical device
```

#### For iOS

```bash
npm run ios
```

Requires Xcode and macOS.

#### For Android

```bash
npm run android
```

Requires Android Studio and Android SDK.

#### For Web (Development Only)

```bash
npm run web
```

## Architecture Overview

### State Management (Zustand)

Authentication state is centrally managed in `authStore.ts`:

```typescript
import { useAuth } from '@/features/auth/hooks/useAuth';

const { user, isAuthenticated, logout } = useAuth();
```

### API Layer

All API calls go through `apiClient.ts`:

```typescript
import { personAPI } from '@/api/apiClient';

const persons = await personAPI.getAllPersons();
```

### Secure Storage

JWT tokens are stored securely using `expo-secure-store`:

```typescript
import { secureStorage } from '@/utils/secureStorage';

const token = await secureStorage.getJWTToken();
```

### Error Handling

Centralized error handler for consistent error management:

```typescript
import { ErrorHandler } from '@/utils/errorHandler';

const message = ErrorHandler.getReadableMessage(error);
```

## Authentication Flow

1. User taps "Sign In with Google" on LoginScreen
2. Expo Auth Session initiates Google OAuth flow
3. Google returns ID token
4. App sends ID token to backend: `POST /api/auth/google`
5. Backend validates token and returns JWT
6. JWT is stored securely in device secure storage
7. Zustand auth store updates: `isAuthenticated = true`
8. App automatically navigates to HomeScreen
9. All subsequent API requests include JWT in Authorization header

## Key Features

### ✅ Authentication
- Google OAuth 2.0 integration
- Secure JWT token storage
- Automatic token attachment to API requests
- Token refresh & expiry handling
- Persistent auto-login

### ✅ Navigation
- Native stack navigation
- Conditional rendering (Auth vs App)
- Type-safe route parameters
- Deep linking ready

### ✅ API Integration
- Centralized axios instance
- Request/response interceptors
- Global error handling
- Type-safe API client
- Prepared for OpenAPI code generation

### ✅ State Management
- Zustand for global auth state
- Lightweight & performant
- Devtools integration available
- Persistent state support

### ✅ UI Components
- Reusable, composable components
- Consistent styling
- Loading states
- Error displays

## Building for Production

### iOS Build

```bash
eas build --platform ios
```

Requires EAS account setup and Apple Developer credentials.

### Android Build

```bash
eas build --platform android
```

Requires Google Play Console account.

### Web Build

```bash
expo export
```

## TypeScript Configuration

The project uses strict TypeScript for better type safety:

```bash
npm run type-check
```

## Linting

```bash
npm run lint
```

## Troubleshooting

### "Cannot connect to API"
- Check `BASE_API_URL` in `.env`
- Ensure backend is running on specified port
- Check network connectivity

### "Google Sign-In fails"
- Verify `GOOGLE_CLIENT_ID` in `.env`
- Ensure Google OAuth credentials are valid
- Check Google Cloud Console configuration

### "Token not persisting"
- Verify `expo-secure-store` is properly configured
- Check device has sufficient storage
- Clear app data and retry

### "Navigation not working"
- Ensure all screens are properly registered in navigators
- Check route names match between navigation and component imports

## Future Enhancements

- [ ] Offline support with local database
- [ ] Push notifications
- [ ] Image upload for persons
- [ ] Advanced family tree visualization
- [ ] Relationship management UI
- [ ] Search and filtering
- [ ] Dark mode support
- [ ] Internationalization (i18n)
- [ ] Biometric authentication
- [ ] Analytics integration

## OpenAPI Integration

The `/api/generated` folder is reserved for OpenAPI client code generation:

```bash
# Generate API client from OpenAPI spec
npx openapi-generator-cli generate -i /path/to/openapi.json -g typescript-axios -o ./app/api/generated
```

## Contributing

1. Follow feature-first folder structure
2. Use TypeScript for all code
3. Create custom hooks for reusable logic
4. Maintain type safety throughout
5. Add proper error handling

## License

MIT

## Support

For issues and questions:
- Check backend API documentation at `http://localhost:8080/swagger-ui.html`
- Review Expo documentation: https://docs.expo.dev
- React Navigation docs: https://reactnavigation.org
