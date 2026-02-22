# Development Guide

Guide for developing new features and maintaining the Famistry Mobile codebase.

## Getting Started

### Development Environment Setup

```bash
# Install dependencies
npm install

# Start development server
npm start

# Choose your platform
# i - iOS simulator
# a - Android emulator  
# w - Web browser
# j - Expo debugger
```

### Type Checking

```bash
npm run type-check
```

Run this before committing to catch TypeScript errors.

## Adding a New Screen

### 1. Create Feature Directory

```
app/features/myFeature/
├── screens/
│   └── MyScreen.tsx
├── services/
│   └── myService.ts
└── hooks/
    └── useMyFeature.ts (optional)
```

### 2. Create the Screen Component

```typescript
// app/features/myFeature/screens/MyScreen.tsx
import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, StyleSheet } from 'react-native'
import { AppButton } from '@/components/AppButton'
import { LoadingIndicator } from '@/components/LoadingIndicator'
import { myService } from '../services/myService'

export const MyScreen = ({ navigation }) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await myService.fetchData()
      setData(result)
    } catch (err) {
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
        <AppButton variant="primary" onPress={fetchData}>
          Retry
        </AppButton>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container}>
      <LoadingIndicator visible={loading} />
      {/* Screen content here */}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  error: {
    color: '#d32f2f',
    marginBottom: 16,
  },
})
```

### 3. Create Service

```typescript
// app/features/myFeature/services/myService.ts
import { personAPI } from '@/api/apiClient'
import { ErrorHandler } from '@/utils/errorHandler'

export const myService = {
  async fetchData() {
    try {
      const response = await personAPI.getAllPersons()
      return response
    } catch (error) {
      const appError = ErrorHandler.handle(error)
      const message = ErrorHandler.getReadableMessage(appError)
      throw new Error(message)
    }
  },
}
```

### 4. Register in Navigation

```typescript
// app/navigation/RootNavigator.tsx
import { MyScreen } from '@/features/myFeature/screens/MyScreen'

export const RootNavigator = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="MyFeature" component={MyScreen} />
    </Stack.Navigator>
  )
}
```

### 5. Navigate to Screen

```typescript
// From any screen:
navigation.navigate('MyFeature')

// With parameters:
navigation.navigate('MyFeature', { id: '123' })

// Receive in MyScreen:
const MyScreen = ({ route }) => {
  const { id } = route.params // { id: '123' }
}
```

## Adding a New API Endpoint

### 1. Add Interface to `apiClient.ts`

```typescript
// app/api/apiClient.ts

interface MyEntity {
  id: string
  name: string
  description: string
}

// OR extend existing:
interface PersonWithExtras extends Person {
  familySize: number
}
```

### 2. Add Method to API Client

```typescript
export const myEntityAPI = {
  async getAll(): Promise<MyEntity[]> {
    const response = await instance.get('/api/my-entities')
    return response.data
  },

  async getById(id: string): Promise<MyEntity> {
    const response = await instance.get(`/api/my-entities/${id}`)
    return response.data
  },

  async create(entity: Omit<MyEntity, 'id'>): Promise<MyEntity> {
    const response = await instance.post('/api/my-entities', entity)
    return response.data
  },

  async update(id: string, updates: Partial<MyEntity>): Promise<MyEntity> {
    const response = await instance.put(`/api/my-entities/${id}`, updates)
    return response.data
  },

  async delete(id: string): Promise<void> {
    await instance.delete(`/api/my-entities/${id}`)
  },
}
```

### 3. Use in Service

```typescript
import { myEntityAPI } from '@/api/apiClient'

export const myService = {
  async getAll() {
    return await myEntityAPI.getAll()
  },
}
```

## Managing Authentication State

### 1. Read Auth State

```typescript
import { useAuth } from '@/features/auth/hooks/useAuth'

export const MyComponent = () => {
  const { user, isAuthenticated, token } = useAuth()

  if (!isAuthenticated) {
    return <Text>Please log in</Text>
  }

  return <Text>Welcome, {user?.name}</Text>
}
```

### 2. Manually Update Auth State

```typescript
import { useAuth } from '@/features/auth/hooks/useAuth'

export const MyComponent = () => {
  const { logout } = useAuth()

  return (
    <AppButton onPress={logout}>
      Sign Out
    </AppButton>
  )
}
```

### 3. Direct Store Access (Advanced)

```typescript
import { authStore } from '@/features/auth/store/authStore'

// In non-React code:
const token = authStore.getState().token
authStore.getState().logout()

// In React code (prefer useAuth hook instead):
const unsubscribe = authStore.subscribe(
  (state) => state.user,
  (user) => console.log('User changed:', user)
)
```

## Error Handling Patterns

### Pattern 1: Try-Catch in Service

```typescript
export const myService = {
  async getData() {
    try {
      return await myAPI.get()
    } catch (error) {
      const appError = ErrorHandler.handle(error)
      const message = ErrorHandler.getReadableMessage(appError)
      throw new Error(message)
    }
  },
}
```

### Pattern 2: Try-Catch in Screen

```typescript
const MyScreen = () => {
  const handleFetch = async () => {
    try {
      const data = await myService.getData()
      setData(data)
    } catch (error) {
      Alert.alert('Error', error.message)
    }
  }

  return <AppButton onPress={handleFetch}>Fetch</AppButton>
}
```

### Pattern 3: Global Error Boundary (Future)

```typescript
// Could be added for better error recovery
export const ErrorBoundary = ({ children }) => {
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      setError(event.error)
    }
    // Set up global error handler
  }, [])

  if (error) {
    return <ErrorScreen error={error} />
  }

  return children
}
```

## Working with Secure Storage

### Saving Data

```typescript
import { secureStorage } from '@/utils/secureStorage'

// Save token after login
await secureStorage.saveJWTToken(jwt)
await secureStorage.saveUserEmail(email)
await secureStorage.saveUserId(userId)
```

### Reading Data

```typescript
const token = await secureStorage.getJWTToken()
const email = await secureStorage.getUserEmail()
const userId = await secureStorage.getUserId()
```

### Clearing Data (Logout)

```typescript
await secureStorage.clearAllData()
```

## Component Patterns

### 1. Reusable Form Input Pattern

```typescript
// Component
import { AppInput } from '@/components/AppInput'

export const MyForm = () => {
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState('')

  const handleSubmit = () => {
    if (!name.trim()) {
      setNameError('Name is required')
      return
    }
    // Submit logic
  }

  return (
    <>
      <AppInput
        label="Name"
        value={name}
        onChangeText={(text) => {
          setName(text)
          setNameError('')  // Clear error on user input
        }}
        error={nameError}
        placeholder="Enter name"
      />
      <AppButton onPress={handleSubmit}>
        Submit
      </AppButton>
    </>
  )
}
```

### 2. Reusable List Pattern

```typescript
import { FlatList, Text, View, StyleSheet } from 'react-native'

export const MyList = ({ items, onRefresh, refreshing, onItemPress }) => {
  if (items.length === 0) {
    return <Text style={styles.empty}>No items found</Text>
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      onRefresh={onRefresh}
      refreshing={refreshing}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.item}
          onPress={() => onItemPress(item)}
        >
          <Text>{item.name}</Text>
        </TouchableOpacity>
      )}
    />
  )
}
```

### 3. Loading State Pattern

```typescript
export const MyLoadingAware = ({ loading, data, error, onRetry }) => {
  if (loading) {
    return <LoadingIndicator />
  }

  if (error) {
    return (
      <View>
        <Text style={styles.error}>{error}</Text>
        <AppButton onPress={onRetry}>Retry</AppButton>
      </View>
    )
  }

  if (!data) {
    return <Text>No data</Text>
  }

  return <Text>{data}</Text>
}
```

## Testing Guidelines

### Unit Test Example

```typescript
// myService.test.ts
import { myService } from './myService'

jest.mock('@/api/apiClient')

test('should fetch data successfully', async () => {
  const mockData = [{ id: '1', name: 'Test' }]
  jest.spyOn(myAPI, 'getAll').mockResolvedValue(mockData)

  const result = await myService.getAll()

  expect(result).toEqual(mockData)
})

test('should handle errors', async () => {
  jest.spyOn(myAPI, 'getAll').mockRejectedValue(new Error('API Error'))

  await expect(myService.getAll()).rejects.toThrow()
})
```

### Component Test Example

```typescript
// MyScreen.test.tsx
import { render, fireEvent } from '@testing-library/react-native'
import { MyScreen } from './MyScreen'

test('renders loading indicator', () => {
  const { getByTestId } = render(<MyScreen />)
  expect(getByTestId('loading')).toBeTruthy()
})

test('renders data after fetch', async () => {
  const { getByText } = render(<MyScreen />)
  await waitFor(() => {
    expect(getByText('Test Data')).toBeTruthy()
  })
})
```

## Debugging Tips

### 1. Console Logging

```typescript
console.log('Data:', data)
console.warn('Warning:', warning)
console.error('Error:', error)
```

View in:
- Metro bundler terminal
- React Native Debugger console
- Device log: `adb logcat` (Android)

### 2. React Context DevTools

```typescript
// In authStore:
import { devtools } from 'zustand/middleware'

const useAuthStore = create(
  devtools((set) => ({
    // ...
  }))
)
```

### 3. Network Debugging

Add to `axiosInstance.ts`:

```typescript
if (__DEV__) {
  instance.interceptors.request.use((config) => {
    console.log('Request:', config.method?.toUpperCase(), config.url)
    return config
  })

  instance.interceptors.response.use(
    (response) => {
      console.log('Response:', response.status, response.config.url)
      return response
    },
    (error) => {
      console.error('Error:', error.response?.status, error.config?.url)
      return Promise.reject(error)
    }
  )
}
```

### 4. Conditional Logging

```typescript
const DEBUG = __DEV__

export const log = {
  debug: (tag: string, ...args: any[]) => {
    if (DEBUG) console.log(`[${tag}]`, ...args)
  },
  error: (tag: string, ...args: any[]) => {
    console.error(`[${tag}]`, ...args)
  },
}

// Usage
log.debug('MyScreen', 'Data loaded:', data)
```

## Code Style and Conventions

### Naming Conventions

```typescript
// Components: PascalCase
export const MyComponent = () => {}

// Functions/Variables: camelCase
const myVariable = 'value'
const myFunction = () => {}

// Constants: UPPER_SNAKE_CASE
const MAX_RETRIES = 3
const API_TIMEOUT = 5000

// Types: PascalCase
interface MyType {}
type MyType = {}

// API endpoints: lowercase kebab-case
GET /api/my-entities
POST /api/my-entities
PUT /api/my-entities/:id
DELETE /api/my-entities/:id
```

### File Organization

```
Feature folder:
├── screens/
│   └── MyScreen.tsx (just the component)
├── services/
│   └── myService.ts (exported object with methods)
├── store/
│   └── myStore.ts (Zustand store, if needed)
├── hooks/
│   └── useMyFeature.ts (custom hooks, if needed)
└── types.ts (TypeScript interfaces, if many)
```

### Import Organization

```typescript
// 1. React & React Native
import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, StyleSheet } from 'react-native'

// 2. Third-party libraries (alphabetical)
import { useNavigation } from '@react-navigation/native'

// 3. Project imports (alphabetical)
import { AppButton } from '@/components/AppButton'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { myService } from './services/myService'

// Blank line between groups
```

## Performance Tips

### 1. Avoid Unnecessary Rerenders

```typescript
// ❌ Bad: Will rerender on every auth state change
const { user, isAuthenticated, token, loadingState } = useAuth()

// ✅ Good: Only rerender when user changes
const user = useAuth((state) => state.user)
```

### 2. Use useCallback for Event Handlers

```typescript
// ❌ Bad: New function on every render
const handlePress = () => { /* ... */ }

// ✅ Good: Only created when dependencies change
const handlePress = useCallback(() => { /* ... */ }, [dependency])
```

### 3. Memoize Components

```typescript
// ✅ Good: Prevents rerenders when props don't change
export const MyItem = React.memo(({ item, onPress }) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <Text>{item.name}</Text>
    </TouchableOpacity>
  )
})
```

### 4. Use Image Cache

```typescript
import { Image } from 'react-native'

// Add cache strategy
<Image
  source={{ uri: imageUrl, cache: 'force-cache' }}
  style={styles.image}
/>
```

## Common Issues and Solutions

### Issue: "Cannot find module '@/...'"

**Solution:** Check `tsconfig.json` paths are correct

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["app/*"]
    }
  }
}
```

### Issue: "Token not attaching to requests"

**Solution:** Ensure secureStorage.getJWTToken() works:

```typescript
// In axiosInstance.ts
const token = await secureStorage.getJWTToken()
console.log('Token:', token) // Debug
if (token) {
  config.headers.Authorization = `Bearer ${token}`
}
```

### Issue: "Navigation not working"

**Solution:** Verify screen is registered in navigator:

```typescript
// RootNavigator.tsx
<Stack.Navigator>
  <Stack.Screen name="MyFeature" component={MyScreen} /> {/* ✅ Present */}
</Stack.Navigator>

// Navigation call
navigation.navigate('MyFeature') // ✅ Name matches
```

### Issue: "TypeScript errors on build"

```bash
npm run type-check
```

Fix all errors before committing.

## Useful Commands

```bash
# Type check
npm run type-check

# Lint code
npm run lint

# Clear cache and reload
npm start -- --clear

# Build production APK (Android)
eas build --platform android

# Build production IPA (iOS)
eas build --platform ios

# Preview build (local)
eas build --platform android --local
```

## Best Practices Checklist

- [ ] Always use TypeScript types
- [ ] Handle errors with ErrorHandler utility
- [ ] Store sensitive data in secureStorage
- [ ] Use meaningful variable names
- [ ] Keep components small and focused
- [ ] Extract logic to services/hooks
- [ ] Write comments for complex logic
- [ ] Use consistent code style
- [ ] Test critical flows
- [ ] Check TypeScript before committing

## Resources

- [Expo Documentation](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [React Navigation Guide](https://reactnavigation.org)
- [Zustand Repository](https://github.com/pmndrs/zustand)
- [Axios Documentation](https://axios-http.com)
- [TypeScript Handbook](https://www.typescriptlang.org)
