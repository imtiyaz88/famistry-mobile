import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { AuthNavigator } from './AuthNavigator';
import { HomeScreen } from '@/features/home/screens/HomeScreen';
import { FamilyListScreen } from '@/features/family/screens/FamilyListScreen';

const Stack = createNativeStackNavigator();

export const RootNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, checkAuthStatus } = useAuth();

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  if (isLoading) {
    return <LoadingIndicator visible={true} message="Loading..." />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: true,
          headerBackTitle: 'Back',
          headerTintColor: '#007AFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {isAuthenticated ? (
          // App Stack
          <>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{
                headerTitle: 'Famistry',
                headerStyle: {
                  backgroundColor: '#f5f5f5',
                },
              }}
            />
            <Stack.Screen
              name="Family"
              component={FamilyListScreen}
              options={{
                headerTitle: 'Family Members',
              }}
            />
          </>
        ) : (
          // Auth Stack
          <Stack.Screen
            name="Auth"
            component={AuthNavigator}
            options={{
              headerShown: false,
            }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
