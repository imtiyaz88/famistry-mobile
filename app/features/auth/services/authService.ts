import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import ENV_VARS from '@/config/env';
import { authAPI } from '@/api/apiClient';
import { secureStorage } from '@/utils/secureStorage';
import { ErrorHandler } from '@/utils/errorHandler';

WebBrowser.maybeCompleteAuthSession();

export const authService = {
  async initiateGoogleSignIn(
    request: ReturnType<typeof Google.useAuthRequest> | null,
    promptAsync: (options?: any) => Promise<any>
  ): Promise<{ success: boolean; error?: string }> {
    if (!request) {
      return { success: false, error: 'Auth request not initialized' };
    }

    try {
      const result = await promptAsync();

      if (result?.type === 'success') {
        const { authentication } = result;
        if (authentication?.idToken) {
          return { success: true };
        }
        return { success: false, error: 'No ID token received' };
      }

      return { success: false, error: 'Sign-in was cancelled' };
    } catch (error) {
      const appError = ErrorHandler.handle(error);
      return { success: false, error: appError.message };
    }
  },

  async authenticateWithGoogle(googleIdToken: string): Promise<{
    success: boolean;
    jwtToken?: string;
    error?: string;
  }> {
    try {
      const response = await authAPI.authenticateWithGoogle(googleIdToken);

      // Save JWT token securely
      await secureStorage.saveJWTToken(response.jwtToken);
      await secureStorage.saveUserEmail(response.user.email);
      await secureStorage.saveUserId(response.user.id);

      return { success: true, jwtToken: response.jwtToken };
    } catch (error) {
      const appError = ErrorHandler.handle(error);
      return { success: false, error: appError.message };
    }
  },

  async logout(): Promise<void> {
    try {
      await secureStorage.clearAllData();
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  },
};

export const googleAuthConfig = {
  clientId: ENV_VARS.GOOGLE_CLIENT_ID,
  scopes: ENV_VARS.GOOGLE_SCOPES.split(','),
};
