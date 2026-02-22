# OAuth Setup Guide for Mobile App

Complete guide to set up Google OAuth 2.0 for Famistry Mobile.

## Overview

Google OAuth authentication allows users to sign in using their Google accounts. The app uses `expo-auth-session` to handle the OAuth flow securely.

## Step 1: Create Google Cloud Project

### 1.1 Go to Google Cloud Console

1. Visit https://console.cloud.google.com
2. Click "Create Project"
3. Enter project name: `Famistry Mobile` (or your preferred name)
4. Click "Create"

### 1.2 Wait for Project Creation

This may take a few minutes. Once ready, you'll see the project in the top menu.

## Step 2: Enable Google Sign-In API

### 2.1 Enable the API

1. In Google Cloud Console, go to "APIs & Services" → "Library"
2. Search for "Google+ API"
3. Click the result
4. Click "ENABLE"

(Alternative: Search for "Identity and Access Management (IAM) API" and enable it)

## Step 3: Create OAuth Credentials

### 3.1 Create OAuth Consent Screen

1. Go to "APIs & Services" → "OAuth consent screen"
2. Select "External" for User Type
3. Click "CREATE"

### 3.2 Fill OAuth Consent Screen

**On the "OAuth consent screen" form:**

- **App name:** Famistry Mobile
- **User support email:** your-email@gmail.com
- **Developer contact info:** your-email@gmail.com
- **Scopes:** Add these:
  - `profile` (View basic profile information)
  - `email` (View email address)

Then click "Save and Continue"

### 3.3 Add Test Users (Development Only)

1. Go to "Test users" section
2. Click "Add Users"
3. Add your test email addresses
4. Save

## Step 4: Create OAuth 2.0 Client ID

### 4.1 Create Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials"
3. Select "OAuth 2.0 Client IDs"
4. Select application type: **"Web application"**

### 4.2 Configure Web Application

**Add Authorized redirect URIs:**

For development with Expo:

```
https://auth.expo.io/@<your-expo-username>/<project-slug>
https://auth.expo.io
http://localhost:19006
```

Example (replace with your values):
```
https://auth.expo.io/@imtiyaz/famistry-mobile
https://auth.expo.io
http://localhost:19006
```

To find your Expo username:
```bash
npx expo whoami
```

To find project slug: Check `app.json` under `expo.slug`

Then click "Create"

### 4.3 Copy Client ID

1. You'll see your credentials displayed
2. Copy the **Client ID** (looks like: `...apps.googleusercontent.com`)
3. Save it somewhere safe

## Step 5: Create Native iOS/Android Credentials (Optional but Recommended)

For building production apps, you'll also need native iOS/Android credentials.

### 5.1 For iOS

1. In Credentials section, create new credential
2. Select "OAuth 2.0 Client IDs"
3. Select "iOS"
4. Enter:
   - **Bundle ID:** `com.imtiyazmd.famistry` (from app.json)
   - Keep other fields empty
5. Create

### 5.2 For Android

1. In Credentials section, create new credential
2. Select "OAuth 2.0 Client IDs"
3. Select "Android"
4. You need your app's signing certificate SHA-1 thumbprint

Get SHA-1:
```bash
# Generate a debug key signature
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

Look for "SHA1" in the output.

Then create the credential with Bundle ID and SHA-1.

## Step 6: Configure Famistry Mobile

### 6.1 Update `.env` File

```env
GOOGLE_CLIENT_ID=<your-client-id>.apps.googleusercontent.com
GOOGLE_SCOPES=profile,email
BASE_API_URL=http://localhost:8080
```

Replace `<your-client-id>` with the Client ID you copied.

### 6.2 Verify `app.json` Configuration

```json
{
  "expo": {
    "plugins": [
      [
        "expo-auth-session/expo-redirect-handler",
        {
          "projectId": "<your-project-id>"
        }
      ]
    ]
  }
}
```

Get your Project ID:
```bash
npx expo config --json | grep -i projectId
```

## Step 7: Test OAuth Flow

### 7.1 Start Development Server

```bash
npm start
```

### 7.2 Launch App

Choose your platform:
- `i` for iOS simulator
- `a` for Android emulator
- `w` for web browser

### 7.3 Test Sign In

1. Tap "Sign In with Google"
2. Select a test account (if on device) or sign in with Google
3. Verify you're redirected back to the app
4. Check you see HomeScreen

## Common Issues and Solutions

### Issue: "Invalid client" Error

**Causes:**
- Wrong Client ID in `.env`
- Client ID not activated for mobile
- Redirect URI doesn't match credentials

**Solutions:**
1. Verify Client ID: `echo $GOOGLE_CLIENT_ID`
2. Check Client ID in Google Cloud Console
3. Ensure redirect URIs match exactly
4. Regenerate credential if needed

### Issue: "Redirect URI Mismatch"

**Example Error:**
```
redirect_uri_mismatch: The redirect URI in the request does not match the ones registered in the Console.
```

**Causes:**
- Typo in `.env` Client ID
- Redirect URI not in authorized list
- Expo username changed

**Solutions:**
```bash
# Verify Expo username
npx expo whoami

# Verify project slug in app.json
cat app.json | grep slug

# Update authorized redirect URIs in Google Console:
# https://auth.expo.io/@<your-username>/<your-slug>
```

### Issue: "The error is: invalid_scope"

**Cause:**
- Scopes not added to OAuth consent screen
- Wrong scope names

**Solution:**
1. Go to OAuth consent screen in Google Cloud Console
2. Add required scopes:
   - `profile`
   - `email`
3. Save

### Issue: "Cannot Access Google OAuth"

**While on Physical Device:**

Ensure physical device is connected to internet, not behind corporate firewall.

**While in Emulator:**

```bash
# Check internet connectivity
adb shell ping google.com
```

### Issue: "Sign In Appears but Doesn't Complete"

**Causes:**
- Backend not running on `BASE_API_URL`
- Backend authentication endpoint error
- JWT creation failed

**Solutions:**
1. Verify backend running: `curl http://localhost:8080/swagger-ui.html`
2. Check backend logs for errors
3. Enable backend request logging
4. Verify `POST /api/auth/google` endpoint exists

## Production Setup

### Before Building for Production

1. **Remove test users:** Go to OAuth consent screen, remove all test users
2. **Change consent to "Public":** Set application to handle production users
3. **Update redirect URIs:** Change development URIs to production ones

Production redirect URIs format:
```
https://<your-app-domain>
(Or EAS Hosted link once you build)
```

### EAS Build with OAuth

When using `eas build`:

```bash
# Build for production
eas build --platform ios
eas build --platform android

# EAS will provide hosted URL for redirect
# Add this URL to authorized redirect URIs in Google Console
```

### Submit Apps to Stores

After production build:

1. **iOS:** Submit to Apple App Store
2. **Android:** Submit to Google Play Store

Note: Once your app is in production, remove test-only configurations and use production Google OAuth credentials.

## Testing Checklist

- [ ] Expo project created and configured
- [ ] Google Cloud project created
- [ ] Google+ API enabled
- [ ] OAuth consent screen configured
- [ ] OAuth 2.0 credentials created
- [ ] Redirect URIs configured correctly
- [ ] `.env` file updated with Client ID
- [ ] `app.json` configured with projectId
- [ ] Test sign-in on iOS simulator
- [ ] Test sign-in on Android emulator
- [ ] Test sign-in on physical device
- [ ] Verify JWT token saved to secure storage
- [ ] Verify HomeScreen appears after login
- [ ] Test logout functionality
- [ ] Test token expiration handling

## Security Best Practices

1. **Never commit `.env` files** - Use `.gitignore`
2. **Don't hardcode Client ID** - Always use `.env`
3. **Use HTTPS in production** - Not HTTP
4. **Rotate credentials regularly** - Delete old ones
5. **Restrict redirect URIs** - Only list necessary URLs
6. **Keep scopes minimal** - Only request what you need
7. **Don't share Client ID** - Treat like a password
8. **Test with test accounts first** - Before production

## Troubleshooting Network Issues

If testing on physical device:

```bash
# Check network status
adb shell ifconfig

# Check connectivity
adb shell ping google.com

# Check proxy settings
adb shell settings get global http_proxy
```

For iOS:
1. Settings → WiFi → Select network
2. Tap "i" icon
3. Verify no proxy configured
4. Try switching networks

## Getting Help

- Google OAuth Documentation: https://developers.google.com/identity
- Expo Auth Session: https://docs.expo.dev/guides/authentication/
- React Native Firebase: https://rnfirebase.io (alternative)
- Backend OAuth Docs: http://localhost:8080/swagger-ui.html

## Credentials File for Reference

Save this information somewhere safe (not in git):

```
Project Name: Famistry Mobile
Project ID: [from Google Cloud Console]
Client ID: [your-client-id].apps.googleusercontent.com
Expo Username: [from `npx expo whoami`]
iOS Bundle ID: com.imtiyazmd.famistry
Android Package: com.imtiyazmd.famistry
```

## Next Steps

1. Verify `.env` is in `.gitignore`
2. Run `npm start` to test
3. Follow [QUICK_START.md](./QUICK_START.md) to launch app
4. Read [DEVELOPMENT.md](./DEVELOPMENT.md) for feature development
