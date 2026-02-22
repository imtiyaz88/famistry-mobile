import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useAuth } from '../hooks/useAuth';
import { authService, googleAuthConfig } from '../services/authService';
import { ErrorHandler } from '@/utils/errorHandler';

WebBrowser.maybeCompleteAuthSession();

export const LoginScreen: React.FC<{ onSuccess?: () => void }> = ({ onSuccess }) => {
  const { setLoading, setError, setUser, setToken, setAuthenticated } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  const [request, response, promptAsync] = Google.useAuthRequest(
    {
      clientId: googleAuthConfig.clientId,
      scopes: ['profile', 'email'],
      // Use Expo's managed OAuth redirect
      redirectUri: 'https://auth.expo.io/@imtiyaz88/famistry-mobile',
    }
  );

  useEffect(() => {
    if (request) {
      console.log('✅ Google Auth Request Ready');
      console.log('📱 Request:', JSON.stringify(request, null, 2));
      console.log('🔑 Client ID:', googleAuthConfig.clientId);
    }
  }, [request]);

  useEffect(() => {
    console.log('📡 Response received:', response?.type);
    if (response?.type === 'success') {
      console.log('✅ OAuth Success! Auth token received');
      handleGoogleSignInResponse(response);
    } else if (response?.type === 'error') {
      const errorMsg = response.error || 'Unknown error';
      const errorParams = response.params || {};
      console.error('❌ OAuth Error:', {
        error: errorMsg,
        errorDescription: errorParams.error_description,
        response: JSON.stringify(response, null, 2),
      });
      Alert.alert(
        'Sign In Error',
        `${errorMsg}: ${errorParams.error_description || 'Unknown'}`
      );
    } else if (response) {
      console.log('⏳ Response pending or in progress:', response);
    }
  }, [response]);

  const handleGoogleSignInResponse = async (response: any) => {
    setIsProcessing(true);
    setLoading(true);
    setError(null);

    try {
      const { authentication } = response;

      if (!authentication?.idToken) {
        throw new Error('No ID token received from Google');
      }

      console.log('🔐 Authenticating with backend...');

      const result = await authService.authenticateWithGoogle(
        authentication.idToken
      );

      if (result.success && result.jwtToken) {
        // Parse the JWT to get user info (basic decoding)
        const userInfo = decodeJWT(result.jwtToken);

        console.log('✅ Authentication successful');

        setToken(result.jwtToken);
        setUser({
          id: userInfo.sub || 'unknown',
          email: userInfo.email || 'unknown',
          name: userInfo.name || 'User',
          picture: '', // Could be added to JWT if needed
        });
        setAuthenticated(true);

        if (onSuccess) {
          onSuccess();
        }
      } else {
        throw new Error(result.error || 'Authentication failed');
      }
    } catch (error) {
      const appError = ErrorHandler.handle(error);
      const message = ErrorHandler.getReadableMessage(appError);

      console.error('❌ Authentication error:', message);
      setError(message);
      Alert.alert('Login Failed', message);
    } finally {
      setIsProcessing(false);
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    if (!request) {
      Alert.alert(
        'Sign In Error',
        'Google Sign-In is not configured properly.'
      );
      return;
    }

    setIsProcessing(true);
    try {
      const result = await promptAsync();
      if (result?.type !== 'success') {
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('Sign-in error:', error);
      setIsProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Famistry</Text>
        <Text style={styles.subtitle}>Family Tree Management</Text>

        <TouchableOpacity
          style={[styles.button, isProcessing && styles.buttonDisabled]}
          onPress={handleSignIn}
          disabled={isProcessing || !request}
        >
          {isProcessing ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>Sign In with Google</Text>
          )}
        </TouchableOpacity>

        {isProcessing && (
          <View style={styles.processingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.processingText}>Logging in...</Text>
          </View>
        )}
      </View>
    </View>
  );
};

function decodeJWT(token: string): any {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return {};

    const decoded = JSON.parse(atob(parts[1]));
    return decoded;
  } catch (error) {
    console.error('JWT decode error:', error);
    return {};
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    width: '100%',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#000',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#4285F4',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  processingContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  processingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 14,
  },
});
