import * as SecureStore from 'expo-secure-store';

const SECURE_KEYS = {
  JWT_TOKEN: 'jwtToken',
  USER_EMAIL: 'userEmail',
  USER_ID: 'userId',
} as const;

export const secureStorage = {
  async saveJWTToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(SECURE_KEYS.JWT_TOKEN, token);
    } catch (error) {
      console.error('Error saving JWT token:', error);
      throw error;
    }
  },

  async getJWTToken(): Promise<string | null> {
    try {
      const token = await SecureStore.getItemAsync(SECURE_KEYS.JWT_TOKEN);
      return token;
    } catch (error) {
      console.error('Error retrieving JWT token:', error);
      return null;
    }
  },

  async deleteJWTToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(SECURE_KEYS.JWT_TOKEN);
    } catch (error) {
      console.error('Error deleting JWT token:', error);
      throw error;
    }
  },

  async saveUserEmail(email: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(SECURE_KEYS.USER_EMAIL, email);
    } catch (error) {
      console.error('Error saving user email:', error);
      throw error;
    }
  },

  async getUserEmail(): Promise<string | null> {
    try {
      const email = await SecureStore.getItemAsync(SECURE_KEYS.USER_EMAIL);
      return email;
    } catch (error) {
      console.error('Error retrieving user email:', error);
      return null;
    }
  },

  async saveUserId(userId: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(SECURE_KEYS.USER_ID, userId);
    } catch (error) {
      console.error('Error saving user ID:', error);
      throw error;
    }
  },

  async getUserId(): Promise<string | null> {
    try {
      const userId = await SecureStore.getItemAsync(SECURE_KEYS.USER_ID);
      return userId;
    } catch (error) {
      console.error('Error retrieving user ID:', error);
      return null;
    }
  },

  async clearAllData(): Promise<void> {
    try {
      await Promise.all([
        SecureStore.deleteItemAsync(SECURE_KEYS.JWT_TOKEN),
        SecureStore.deleteItemAsync(SECURE_KEYS.USER_EMAIL),
        SecureStore.deleteItemAsync(SECURE_KEYS.USER_ID),
      ]);
    } catch (error) {
      console.error('Error clearing secure storage:', error);
      throw error;
    }
  },
};
