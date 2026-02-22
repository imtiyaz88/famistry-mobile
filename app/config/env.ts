import Constants from 'expo-constants';

const ENV_VARS = {
  BASE_API_URL: Constants.expoConfig?.extra?.baseApiUrl || 'http://localhost:8080',
  GOOGLE_CLIENT_ID: Constants.expoConfig?.extra?.googleClientId || '',
  GOOGLE_SCOPES: Constants.expoConfig?.extra?.googleScopes || 'profile,email',
};

console.log('📋 Environment Variables Loaded:');
console.log('  BASE_API_URL:', ENV_VARS.BASE_API_URL);
console.log('  GOOGLE_CLIENT_ID:', ENV_VARS.GOOGLE_CLIENT_ID?.substring(0, 10) + '...');
console.log('  GOOGLE_SCOPES:', ENV_VARS.GOOGLE_SCOPES);

export default ENV_VARS;
