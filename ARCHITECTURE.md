# Architecture Documentation

## Overview

Famistry Mobile is built on a **feature-first modular architecture** with clean separation of concerns. The stack uses Expo, React Native, TypeScript, Zustand for state management, and Axios for HTTP communication.

## Core Principles

1. **Feature-First Organization** - Code organized by feature (auth, home, family) rather than by type
2. **Separation of Concerns** - Clear boundaries between UI (screens), business logic (services), and network (API)
3. **Type Safety** - TypeScript strict mode throughout for compile-time safety
4. **Reusability** - Shared components and custom hooks for common patterns
5. **Centralized Error Handling** - Single error handler for consistent UX
6. **Secure Storage** - Encrypted token storage using expo-secure-store

## Layer Architecture

```
┌─────────────────────────────────────────┐
│          Navigation Layer               │
│  (RootNavigator, AuthNavigator)         │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────┴──────────────────────┐
│          Screen/Component Layer         │
│  (LoginScreen, HomeScreen, etc.)        │
│  (AppButton, AppInput, components)      │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────┴──────────────────────┐
│       Business Logic Layer              │
│  (Services: authService, familyService) │
│  (Store: Zustand authStore)             │
│  (Hooks: useAuth custom hook)           │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────┴──────────────────────┐
│         API/Network Layer               │
│  (Axios instance with interceptors)     │
│  (apiClient with typed endpoints)       │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────┴──────────────────────┐
│       Utility/Infrastructure Layer      │
│  (secureStorage, errorHandler, env)     │
└─────────────────────────────────────────┘
```

## Detailed Component Architecture

### 1. Navigation System

```
RootNavigator (decides auth vs app)
├── When authenticated:
│   ├── HomeScreen
│   ├── FamilyListScreen
│   └── (Future: PersonDetail, etc.)
│
└── When not authenticated:
    └── AuthNavigator
        └── LoginScreen
```

**Key Files:**
- `app/navigation/RootNavigator.tsx` - Root decision logic
- `app/navigation/AuthNavigator.tsx` - Auth stack configuration

**Decision Logic:**
```typescript
if (authStatus.isAuthenticated) {
  // Show app stack
} else {
  // Show login stack
}
```

### 2. Authentication Feature (`app/features/auth/`)

**Components:**
- `LoginScreen.tsx` - UI for Google Sign-In
- `authService.ts` - OAuth flow & backend integration
- `authStore.ts` - Zustand state management
- `useAuth.ts` - Custom hook for auth state

**Authentication Flow:**

```
LoginScreen
    ↓
User taps "Sign In with Google"
    ↓
expo-auth-session initiates OAuth
    ↓
Google returns ID token
    ↓
authService.authenticateWithGoogle(idToken)
    ↓
POST /api/auth/google (backend)
    ↓
Backend validates & returns JWT
    ↓
secureStorage.saveJWTToken(jwt)
secureStorage.saveUserEmail(email)
    ↓
authStore.setUser() & setAuthenticated(true)
    ↓
Navigation: RootNavigator detects auth → shows HomeScreen
    ↓
All subsequent API requests include JWT header
```

### 3. API Layer (`app/api/`)

**Purpose:** Centralized HTTP communication with type safety and interceptors

**Files:**
- `axiosInstance.ts` - Axios configuration with interceptors
- `apiClient.ts` - Typed API endpoints

**Request Interceptor:**
```typescript
// Automatically attaches JWT to every request
Authorization: Bearer {token}
```

**Response Interceptor:**
```typescript
// Handles 401 Unauthorized
if (status === 401) {
  clearToken()
  logout user
  redirect to LoginScreen
}
```

**API Structure:**

```typescript
export const authAPI = {
  authenticateWithGoogle(idToken) { /* ... */ }
}

export const personAPI = {
  getAllPersons() { /* ... */ },
  getPersonById(id) { /* ... */ },
  createPerson(person) { /* ... */ },
  updatePerson(id, person) { /* ... */ },
  deletePerson(id) { /* ... */ },
  getPersonGraph(id, depth) { /* ... */ },
  getPersonRelations(id, relationType) { /* ... */ }
}
```

**Feature Services use apiClient:**

```typescript
// In familyService.ts
const persons = await personAPI.getAllPersons();

// In authService.ts
const response = await authAPI.authenticateWithGoogle(idToken);
```

### 4. State Management (Zustand)

**Why Zustand?** Lightweight, performant, minimal boilerplate

**Auth Store (`app/features/auth/store/authStore.ts`):**

```typescript
StateShape {
  // State
  isAuthenticated: boolean
  isLoading: boolean
  user: User | null
  error: string | null
  token: string | null
  
  // Actions
  setUser(user: User)
  setToken(token: string)
  setLoading(loading: boolean)
  setError(error: string)
  logout()
  checkAuthStatus()
}
```

**Usage via Custom Hook (`useAuth`):**

```typescript
import { useAuth } from '@/features/auth/hooks/useAuth';

const MyComponent = () => {
  const { user, isAuthenticated, logout } = useAuth();
  
  return (
    // Component code
  );
};
```

**Advantages:**
- No Redux boilerplate
- Minimal rerenders
- DevTools support available
- Easy to test

### 5. Utilities

#### `app/utils/secureStorage.ts`
Wraps expo-secure-store for safe token persistence:

```typescript
await secureStorage.saveJWTToken(token)
const token = await secureStorage.getJWTToken()
await secureStorage.deleteJWTToken()
```

#### `app/utils/errorHandler.ts`
Centralized error parsing:

```typescript
try {
  // API call
} catch (error) {
  const appError = ErrorHandler.handle(error)
  const message = ErrorHandler.getReadableMessage(appError)
  Alert.alert('Error', message)
}
```

Supports:
- Axios errors with response codes
- Native JavaScript errors
- Unknown error types
- Server validation errors
- Network errors

#### `app/config/env.ts`
Environment variable management:

```typescript
const config = AppEnv.load()
// config.baseURL, config.googleClientId, config.googleScopes
```

### 6. Shared Components

**AppButton.tsx** - Variant-based button:
```typescript
<AppButton 
  variant="primary" 
  onPress={handlePress}
  disabled={isLoading}
>
  Sign In
</AppButton>
```

**AppInput.tsx** - Form input with validation:
```typescript
<AppInput
  label="Email"
  placeholder="name@example.com"
  value={email}
  error={emailError}
  onChangeText={setEmail}
/>
```

**LoadingIndicator.tsx** - Full-screen loading:
```typescript
<LoadingIndicator visible={isLoading} message="Loading..." />
```

## Data Flow Examples

### Example 1: List Family Members

```
FamilyListScreen (mounted)
    ↓
useEffect(() => fetchPersons())
    ↓
familyService.getAllPersons()
    ↓
personAPI.getAllPersons()
    ↓
axiosInstance.get('/api/persons')
    ↓
Request Interceptor adds JWT header
    ↓
Backend receives request → verifies JWT
    ↓
Returns persons where createdBy == current user email
    ↓
Response Interceptor (200 OK, no action)
    ↓
Data returned to component
    ↓
Component state updated → re-render with person list
```

### Example 2: Handle Token Expiration

```
Any API Request
    ↓
Response status 401 Unauthorized
    ↓
Response Interceptor catches 401
    ↓
secureStorage.deleteJWTToken()
    ↓
authStore.logout()
    ↓
RootNavigator detects !isAuthenticated
    ↓
Navigation automatically switches to AuthNavigator
    ↓
User sees LoginScreen
```

### Example 3: Form Submission

```
LoginScreen
    ↓
User taps "Sign In with Google"
    ↓
setLoading(true)
    ↓
authService.initiateGoogleSignIn()
    ↓
User completes OAuth in Google app
    ↓
authService.authenticateWithGoogle(idToken)
    ↓
apiClient.authAPI.authenticateWithGoogle()
    ↓
Backend validates & returns JWT
    ↓
secureStorage saves JWT and user email
    ↓
authStore.setUser() + setAuthenticated(true)
    ↓
setLoading(false)
    ↓
RootNavigator re-evaluates → shows HomeScreen
```

## File Organization Rationale

### By Feature (not by type)

✅ **Good - Current Approach:**
```
features/
├── auth/
│   ├── screens/
│   ├── services/
│   ├── store/
│   └── hooks/
└── family/
    ├── screens/
    └── services/
```

**Benefits:**
- Features are self-contained
- Easy to add/remove features
- Clear dependencies
- Scales well

❌ **Bad - Anti-pattern:**
```
screens/
  ├── LoginScreen
  ├── HomeScreen
  └── FamilyListScreen
services/
  ├── authService
  ├── familyService
  └── homeService
```

**Problems:**
- Hard to find related code
- Unclear dependencies
- Difficult to remove features

## Type Safety Strategy

### Interfaces for API Responses

```typescript
interface AuthResponse {
  token: string
  user: {
    id: string
    email: string
    name: string
    picture?: string
  }
}

interface Person {
  id: string
  name: string
  email?: string
  gender?: string
  birthDate?: string
  createdBy: string
}
```

### Function Parameter Types

```typescript
const updatePerson = async (id: string, updates: Partial<Person>) => {
  // ...
}
```

### React Component Props

```typescript
interface FamilyListScreenProps {
  // Usually empty for navigation screens
}

interface AppButtonProps {
  variant: 'primary' | 'secondary' | 'danger'
  onPress: () => void
  disabled?: boolean
  loading?: boolean
  children: React.ReactNode
}
```

## Error Handling Strategy

```
UI Layer (Components)
    ↓
Catch error in try-catch
    ↓
Pass to ErrorHandler.handle()
    ↓
ErrorHandler parses and normalizes error
    ↓
Call ErrorHandler.getReadableMessage()
    ↓
Show Alert to user
```

## Performance Optimizations

1. **Memoization of Components:**
   ```typescript
   export const AppButton = React.memo((props) => { ... })
   ```

2. **useMemo for expensive calculations:**
   ```typescript
   const processedData = useMemo(() => {
     return complexCalculation(data)
   }, [data])
   ```

3. **useCallback for event handlers:**
   ```typescript
   const handlePress = useCallback(() => {
     // ...
   }, [dependencies])
   ```

4. **Zustand subscription optimization:**
   - Only rerender when auth state changes (not entire store)
   ```typescript
   const user = useAuth(state => state.user)
   ```

## Testing Strategy

### Authentication Flow Testing
1. Mock axios instance
2. Verify token saved to secure storage
3. Verify auth store state updates
4. Verify navigation changes

### API Integration Testing
1. Mock backend endpoints
2. Verify correct URL and method
3. Verify JWT attached to requests
4. Verify error handling (401, 404, 500)

### Component Testing
1. Render with test data
2. Verify UI elements appear
3. Verify user interactions work
4. Verify navigation occurs

## Security Considerations

1. **JWT Storage:** Encrypted in expo-secure-store
2. **No localStorage:** Mobile apps don't have localStorage; using secure store instead
3. **HTTPOnly equivalent:** Secure store is analogous to HTTPOnly cookies
4. **Token in Memory:** Active token also in Zustand store (cleared on logout)
5. **HTTPS Only:** Production must use HTTPS endpoints
6. **Environment Variables:** Secrets in .env, never hardcoded

## Scalability Roadmap

### Phase 1 (Current)
- ✅ Authentication
- ✅ Family listing
- ✅ Basic navigation

### Phase 2 (Planned)
- [ ] Person detail screens
- [ ] Add/edit person modals
- [ ] Advanced family tree visualization
- [ ] Search and filtering

### Phase 3 (Future)
- [ ] Offline support (local database)
- [ ] Push notifications
- [ ] Image uploads
- [ ] Advanced relationship management
- [ ] Analytics
- [ ] Dark mode

## Dependency Management

### Core Dependencies
- `expo` - Platform & tooling
- `react-native` - Mobile framework
- `react-navigation/native-stack` - Navigation
- `zustand` - State management
- `axios` - HTTP client
- `expo-secure-store` - Token storage

### Optional (Ready to Install)
```bash
# For OpenAPI client generation
npm install --save-dev @openapitools/openapi-generator-cli

# For offline sync
npm install sqlite zustand-persist

# For push notifications
npx expo install expo-notifications

# For image handling
npx expo install expo-image-picker expo-image

# For dark mode
npm install @react-native-async-storage/async-storage
```

## Debugging

### Enable Redux DevTools (Zustand Integration)
```typescript
import { devtools } from 'zustand/middleware'

const authStore = create(
  devtools((set) => ({ ... }))
)
```

### Debug Network Requests
```typescript
// Add to axiosInstance.ts:
if (__DEV__) {
  instance.interceptors.request.use(config => {
    console.log('API Request:', config)
    return config
  })
}
```

### React Native Debugger
```bash
# Launch React Native Debugger from terminal
react-native-debugger
```

Then in Metro bundler menu:
1. Select "Debug remote JS"
2. Debugger connects to your app

## Deployment Pipeline

```
Development (npm start)
    ↓
Build (eas build)
    ↓
Preview on Testflight (iOS) / Internal Test (Android)
    ↓
Testing & QA
    ↓
Production Build (eas build --production)
    ↓
Release to App Store / Play Store
```

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Feature-first structure | Better scalability and team flexibility |
| Zustand over Redux | Less boilerplate, same power |
| Centralized apiClient | Single source of truth for endpoints |
| expo-secure-store | Platform supports encrypted storage |
| TypeScript strict | Catch errors at compile time |
| Request interceptors | Automatic JWT attachment |
| Response interceptors | Automatic logout on 401 |
| Custom hooks | Reusable logic, composition |
| ErrorHandler utility | Consistent error UX |
